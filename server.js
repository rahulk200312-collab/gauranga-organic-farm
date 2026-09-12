import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import cors from 'cors';
import jwt from 'jsonwebtoken';
import db from './db.js';
import { sendOrderEmails, sendTestEmail, DEFAULT_ADMIN_EMAIL } from './emailService.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;
const HOST = '0.0.0.0';
const JWT_SECRET = process.env.JWT_SECRET || 'gauranga-secret-key-2026-organic';

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Auth Token Helper
function generateToken(user) {
  return jwt.sign(
    { id: user.id, email: user.email, role: user.role, name: user.name },
    JWT_SECRET,
    { expiresIn: '7d' }
  );
}

// Authentication Middleware
function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    req.user = null;
    return next();
  }

  jwt.verify(token, JWT_SECRET, (err, decoded) => {
    if (err) {
      req.user = null;
    } else {
      req.user = decoded;
    }
    next();
  });
}

function requireAuth(req, res, next) {
  if (!req.user) {
    return res.status(401).json({ error: 'Unauthorized. Please login.' });
  }
  next();
}

function requireAdmin(req, res, next) {
  if (!req.user || req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Forbidden. Admin access required.' });
  }
  next();
}

app.use(authenticateToken);

// ─────────────────────────────────────────────
// AUTHENTICATION ROUTES
// ─────────────────────────────────────────────

// Register
app.post('/api/auth/register', (req, res) => {
  try {
    const { name, email, phone, password, address } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ error: 'Name, email, and password are required.' });
    }

    const existing = db.findUserByEmail(email);
    if (existing) {
      return res.status(400).json({ error: 'An account with this email already exists.' });
    }

    const user = db.createUser({ name, email, phone, password, address, role: 'customer' });
    const token = generateToken(user);

    return res.status(201).json({
      message: 'Account created successfully!',
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        address: user.address
      }
    });
  } catch (err) {
    console.error('Register error:', err);
    res.status(500).json({ error: 'Internal server error during registration.' });
  }
});

// Login
app.post('/api/auth/login', (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required.' });
    }

    const user = db.findUserByEmail(email);
    if (!user || !db.verifyPassword(user, password)) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const token = generateToken(user);
    return res.json({
      message: 'Login successful!',
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        address: user.address
      }
    });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ error: 'Internal server error during login.' });
  }
});

// Quick Demo Login (Customer or Admin)
app.post('/api/auth/demo-login', (req, res) => {
  const { role } = req.body;
  const targetEmail = role === 'admin' ? 'admin@gauranga.farm' : 'rahul@example.com';
  const user = db.findUserByEmail(targetEmail);
  if (!user) {
    return res.status(404).json({ error: 'Demo user not found.' });
  }

  const token = generateToken(user);
  return res.json({
    message: `Logged in as ${user.name} (${user.role})`,
    token,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      role: user.role,
      address: user.address
    }
  });
});

// Get Current User Profile & Orders
app.get('/api/auth/me', requireAuth, (req, res) => {
  const user = db.findUserById(req.user.id);
  if (!user) {
    return res.status(404).json({ error: 'User not found.' });
  }

  const orders = db.getOrders({ userId: user.id });

  return res.json({
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      role: user.role,
      address: user.address
    },
    orders
  });
});

// ─────────────────────────────────────────────
// PRODUCT ROUTES
// ─────────────────────────────────────────────

// Get all products (with filtering & search)
app.get('/api/products', (req, res) => {
  try {
    const { category, search, inStock, limit } = req.query;
    const products = db.getProducts({
      category,
      search,
      inStock: inStock === 'true',
      limit
    });
    res.json({ success: true, count: products.length, products });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch products.' });
  }
});

// Get single product
app.get('/api/products/:id', (req, res) => {
  const product = db.getProductById(req.params.id);
  if (!product) {
    return res.status(404).json({ error: 'Product not found.' });
  }
  res.json({ success: true, product });
});

// Add product (Admin only)
app.post('/api/products', requireAdmin, (req, res) => {
  try {
    const newProduct = db.addProduct(req.body);
    res.status(201).json({ success: true, product: newProduct });
  } catch (err) {
    res.status(400).json({ error: 'Failed to add product.' });
  }
});

// Update product
app.put('/api/products/:id', requireAdmin, (req, res) => {
  const updated = db.updateProduct(req.params.id, req.body);
  if (!updated) {
    return res.status(404).json({ error: 'Product not found.' });
  }
  res.json({ success: true, product: updated });
});

// Delete product
app.delete('/api/products/:id', requireAdmin, (req, res) => {
  const success = db.deleteProduct(req.params.id);
  if (!success) {
    return res.status(404).json({ error: 'Product not found.' });
  }
  res.json({ success: true, message: 'Product removed.' });
});

// ─────────────────────────────────────────────
// ORDER ROUTES
// ─────────────────────────────────────────────

// Place New Order
app.post('/api/orders', (req, res) => {
  try {
    const { customer, items, subtotal, discount, couponCode, deliveryFee, totalAmount, paymentMethod } = req.body;

    if (!customer || !items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ error: 'Missing customer details or cart items.' });
    }

    if (!customer.name || !customer.phone || !customer.address) {
      return res.status(400).json({ error: 'Name, phone number, and delivery address are required.' });
    }

    const userId = req.user ? req.user.id : null;

    const order = db.createOrder({
      userId,
      customer,
      items,
      subtotal,
      discount,
      couponCode,
      deliveryFee,
      totalAmount,
      paymentMethod
    });

    // Send confirmation emails (to Store Owner rk7222122@gmail.com and Customer)
    sendOrderEmails(order, db).then(results => {
      console.log(`[Order Email] Dispatched for ${order.orderNumber}: AdminSent=${results.adminEmailSent}, CustomerSent=${results.customerEmailSent}`);
    }).catch(err => {
      console.error(`[Order Email Error]:`, err.message);
    });

    res.status(201).json({
      success: true,
      message: 'Order placed successfully!',
      order,
      notificationSentTo: DEFAULT_ADMIN_EMAIL
    });
  } catch (err) {
    console.error('Order creation error:', err);
    res.status(500).json({ error: 'Failed to place order.' });
  }
});

// Get orders list (Customer gets own, Admin gets all)
app.get('/api/orders', (req, res) => {
  try {
    const { status } = req.query;
    if (req.user && req.user.role === 'admin') {
      const orders = db.getOrders({ status });
      return res.json({ success: true, count: orders.length, orders });
    } else if (req.user) {
      const orders = db.getOrders({ userId: req.user.id, status });
      return res.json({ success: true, count: orders.length, orders });
    } else {
      return res.status(401).json({ error: 'Authentication required to view orders.' });
    }
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch orders.' });
  }
});

// Public Order Tracking by orderNumber or phone
app.get('/api/orders/track/:identifier', (req, res) => {
  const order = db.getOrderByNumberOrId(req.params.identifier);
  if (!order) {
    return res.status(404).json({ error: 'Order not found. Please verify your order number (e.g., GOF-2026-1001) or phone number.' });
  }
  res.json({ success: true, order });
});

// Update order status (Admin)
app.patch('/api/orders/:identifier/status', requireAdmin, (req, res) => {
  const { status, note } = req.body;
  if (!status) {
    return res.status(400).json({ error: 'Status is required.' });
  }
  const updated = db.updateOrderStatus(req.params.identifier, status, note);
  if (!updated) {
    return res.status(404).json({ error: 'Order not found.' });
  }
  res.json({ success: true, message: `Order status updated to ${status}`, order: updated });
});

// ─────────────────────────────────────────────
// COUPON VALIDATION
// ─────────────────────────────────────────────

app.post('/api/coupons/validate', (req, res) => {
  const { code, subtotal } = req.body;
  const result = db.validateCoupon(code, Number(subtotal) || 0);
  if (!result.valid) {
    return res.status(400).json(result);
  }
  res.json(result);
});

// ─────────────────────────────────────────────
// INQUIRIES & CONTACT FORM
// ─────────────────────────────────────────────

app.post('/api/inquiries', (req, res) => {
  try {
    const { name, email, phone, subject, message, type } = req.body;
    if (!name || !message) {
      return res.status(400).json({ error: 'Name and message are required.' });
    }
    const inquiry = db.addInquiry({ name, email, phone, subject, message, type });
    res.status(201).json({
      success: true,
      message: 'Thank you for reaching out! Our farm team will contact you shortly.',
      inquiry
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to submit inquiry.' });
  }
});

app.get('/api/inquiries', requireAdmin, (req, res) => {
  const inquiries = db.getInquiries();
  res.json({ success: true, count: inquiries.length, inquiries });
});

// ─────────────────────────────────────────────
// REVIEWS
// ─────────────────────────────────────────────

app.get('/api/reviews', (req, res) => {
  const reviews = db.getReviews();
  res.json({ success: true, reviews });
});

app.post('/api/reviews', (req, res) => {
  const { author, city, rating, product, comment } = req.body;
  if (!author || !comment) {
    return res.status(400).json({ error: 'Author and review comments are required.' });
  }
  const rev = db.addReview({ author, city, rating, product, comment });
  res.status(201).json({ success: true, review: rev });
});

// ─────────────────────────────────────────────
// ADMIN DASHBOARD STATS, DATABASE & EMAIL LOGS
// ─────────────────────────────────────────────

app.get('/api/admin/stats', requireAdmin, (req, res) => {
  const stats = db.getStats();
  res.json({ success: true, stats });
});

// SQLite Database Info & Diagnostics
app.get('/api/admin/database-info', requireAdmin, (req, res) => {
  try {
    const info = db.getDatabaseInfo();
    res.json({ success: true, database: info });
  } catch (err) {
    res.status(500).json({ error: 'Failed to retrieve database statistics.' });
  }
});

// Email Logs from SQLite
app.get('/api/admin/email-logs', requireAdmin, (req, res) => {
  try {
    const limit = parseInt(req.query.limit || '50', 10);
    const logs = db.getEmailLogs(limit);
    res.json({
      success: true,
      targetAdminEmail: DEFAULT_ADMIN_EMAIL,
      count: logs.length,
      logs
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch email logs.' });
  }
});

// Trigger Test Email
app.post('/api/admin/send-test-email', requireAdmin, async (req, res) => {
  try {
    const target = req.body.email || DEFAULT_ADMIN_EMAIL;
    const result = await sendTestEmail(target);
    db.logEmail({
      orderNumber: 'TEST-PING',
      recipient: target,
      type: 'test_ping',
      subject: 'Test Email from Gauranga Farm',
      status: 'Sent',
      messageId: result.messageId
    });
    res.json({
      success: true,
      message: `Test email dispatched to ${target}!`,
      result
    });
  } catch (err) {
    console.error('Send test email error:', err);
    res.status(500).json({ error: `Failed to send test email: ${err.message}` });
  }
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    environment: 'full-stack',
    timestamp: new Date().toISOString()
  });
});

// ─────────────────────────────────────────────
// STATIC FILE SERVING & PAGE ROUTES
// ─────────────────────────────────────────────

app.use(express.static(__dirname, { extensions: ['html'] }));

// Page routing shortcuts
app.get('/checkout', (req, res) => {
  res.sendFile(path.join(__dirname, 'checkout.html'));
});

app.get('/signup', (req, res) => {
  res.sendFile(path.join(__dirname, 'signup.html'));
});

app.get('/login', (req, res) => {
  res.sendFile(path.join(__dirname, 'login.html'));
});

app.get('/track', (req, res) => {
  res.sendFile(path.join(__dirname, 'track.html'));
});

app.get('/admin', (req, res) => {
  res.sendFile(path.join(__dirname, 'admin.html'));
});

// Fallback
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

app.listen(PORT, HOST, () => {
  console.log(`Gauranga Organic Farm Full-Stack Server running at http://${HOST}:${PORT}`);
});
