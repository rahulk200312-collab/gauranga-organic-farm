import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import bcrypt from 'bcryptjs';
import { DatabaseSync } from 'node:sqlite';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_DIR = path.join(__dirname, 'data');
const DB_FILE = path.join(DATA_DIR, 'store.json');
const SQLITE_FILE = path.join(DATA_DIR, 'gauranga_farm.sqlite');

// Ensure data directory exists
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

// Initial seed products
const initialProducts = [
  {
    id: 1,
    title: "A2 Cultured Golden Ghee",
    category: "dairy",
    price: 1800,
    originalPrice: 2000,
    unit: "/ kg",
    stock: 45,
    inStock: true,
    rating: 4.9,
    reviewsCount: 128,
    image: "images/ghee.jpg",
    badge: "Bestseller",
    organic: true,
    description: "Hand-churned traditional Bilona method ghee from grass-fed Gir cows' cultured curd. Packed with natural vitamins and golden solar energy.",
    isFeatured: true
  },
  {
    id: 2,
    title: "Pure A2 Gir Cow Raw Milk",
    category: "dairy",
    price: 90,
    originalPrice: 100,
    unit: "/ liter",
    stock: 120,
    inStock: true,
    rating: 4.9,
    reviewsCount: 215,
    image: "https://images.unsplash.com/photo-1550583724-b2692b85b150?w=1200&auto=format&fit=crop&q=100",
    badge: "Fresh Daily",
    organic: true,
    description: "100% natural, unadulterated raw whole A2 milk directly from Indian Gir cows. Naturally rich in A2 beta-casein proteins and easily digestible.",
    isFeatured: true
  },
  {
    id: 3,
    title: "Fresh White Butter (Makhan)",
    category: "dairy",
    price: 600,
    originalPrice: 680,
    unit: "/ kg",
    stock: 35,
    inStock: true,
    rating: 4.8,
    reviewsCount: 84,
    image: "images/butter.jpg",
    badge: "Hand Churned",
    organic: true,
    description: "Freshly churned white butter (Makhan) made with zero preservatives and no added salt. Melt-in-mouth traditional aroma and taste.",
    isFeatured: true
  },
  {
    id: 4,
    title: "Raw Forest Blossom Honey",
    category: "pantry",
    price: 450,
    originalPrice: 520,
    unit: "/ 500g",
    stock: 50,
    inStock: true,
    rating: 4.9,
    reviewsCount: 92,
    image: "images/honey.jpg",
    badge: "100% Pure",
    organic: true,
    description: "Raw, unpasteurized honey harvested harmoniously from wildflower hives around our organic farm.",
    isFeatured: true
  },
  {
    id: 5,
    title: "Traditional Farm Curd (Dahi)",
    category: "dairy",
    price: 120,
    originalPrice: 140,
    unit: "/ kg",
    stock: 60,
    inStock: true,
    rating: 4.8,
    reviewsCount: 65,
    image: "https://images.unsplash.com/photo-1588195538326-c5b1e9f80a1b?w=1200&auto=format&fit=crop&q=100",
    badge: "Probiotic",
    organic: true,
    description: "Naturally set thick clay-pot curd prepared from pure Gir cow milk, loaded with active gut-friendly probiotics.",
    isFeatured: false
  },
  {
    id: 6,
    title: "A2 Paneer (Cottage Cheese)",
    category: "dairy",
    price: 450,
    originalPrice: 500,
    unit: "/ kg",
    stock: 40,
    inStock: true,
    rating: 4.9,
    reviewsCount: 110,
    image: "https://images.unsplash.com/photo-1631452180519-c014fe946bc7?w=1200&auto=format&fit=crop&q=100",
    badge: "Soft & Fresh",
    organic: true,
    description: "Ultra-soft, velvety cottage cheese curdled naturally with lemon from fresh morning Gir cow milk.",
    isFeatured: false
  },
  {
    id: 7,
    title: "Fresh Desi Tomatoes",
    category: "vegetables",
    price: 60,
    originalPrice: 75,
    unit: "/ kg",
    stock: 80,
    inStock: true,
    rating: 4.7,
    reviewsCount: 76,
    image: "https://images.unsplash.com/photo-1592924357228-91a4daadcfea?w=1200&auto=format&fit=crop&q=100",
    badge: "Farm Picked",
    organic: true,
    description: "Juicy, heirloom desi tomatoes harvested at peak ripeness. Zero chemical ripening agents.",
    isFeatured: true
  },
  {
    id: 8,
    title: "Organic Green Peas",
    category: "vegetables",
    price: 90,
    originalPrice: 110,
    unit: "/ kg",
    stock: 55,
    inStock: true,
    rating: 4.8,
    reviewsCount: 52,
    image: "images/organic_green_peas.png",
    badge: "Sweet & Tender",
    organic: true,
    description: "Crisp, sweet, organic green peas freshly plucked from our sustainable vegetable beds.",
    isFeatured: true
  },
  {
    id: 9,
    title: "Organic Red Onions",
    category: "vegetables",
    price: 35,
    originalPrice: 45,
    unit: "/ kg",
    stock: 150,
    inStock: true,
    rating: 4.6,
    reviewsCount: 43,
    image: "https://images.unsplash.com/photo-1618512496248-a07fe83aa8cb?w=1200&auto=format&fit=crop&q=100",
    badge: "Pungent & Crisp",
    organic: true,
    description: "Organically grown high-flavor red onions cured naturally in farm sheds.",
    isFeatured: false
  },
  {
    id: 10,
    title: "Farm Fresh Carrots",
    category: "vegetables",
    price: 55,
    originalPrice: 70,
    unit: "/ kg",
    stock: 70,
    inStock: true,
    rating: 4.7,
    reviewsCount: 39,
    image: "https://images.unsplash.com/photo-1598170845058-32b9d6a5da37?w=1200&auto=format&fit=crop&q=100",
    badge: "Crunchy",
    organic: true,
    description: "Sweet winter red carrots grown in nutrient-dense compost without synthetic fertilizers.",
    isFeatured: false
  },
  {
    id: 11,
    title: "Organic Spinach (Palak)",
    category: "vegetables",
    price: 40,
    originalPrice: 50,
    unit: "/ bunch",
    stock: 65,
    inStock: true,
    rating: 4.8,
    reviewsCount: 58,
    image: "https://images.unsplash.com/photo-1576045057995-568f588f82fb?w=1200&auto=format&fit=crop&q=100",
    badge: "Iron Rich",
    organic: true,
    description: "Tender, vibrant green spinach leaves washed with clean farm water and harvested daily.",
    isFeatured: false
  },
  {
    id: 12,
    title: "Farm Fresh Mangoes (Alphonso)",
    category: "fruits",
    price: 250,
    originalPrice: 300,
    unit: "/ dozen",
    stock: 25,
    inStock: true,
    rating: 4.9,
    reviewsCount: 140,
    image: "https://images.unsplash.com/photo-1553279768-865429fa0078?w=1200&auto=format&fit=crop&q=100",
    badge: "Seasonal Pride",
    organic: true,
    description: "Naturally ripened, heavenly fragrant Alphonso mangoes with succulent golden pulp.",
    isFeatured: true
  },
  {
    id: 13,
    title: "Ripe Bananas (Organic)",
    category: "fruits",
    price: 60,
    originalPrice: 70,
    unit: "/ dozen",
    stock: 90,
    inStock: true,
    rating: 4.7,
    reviewsCount: 68,
    image: "images/ripe_bananas.png",
    badge: "Naturally Ripened",
    organic: true,
    description: "Ethylene-free, carbide-free bananas packed with potassium and natural sweetness.",
    isFeatured: false
  },
  {
    id: 14,
    title: "Sweet Mountain Apples",
    category: "fruits",
    price: 180,
    originalPrice: 210,
    unit: "/ kg",
    stock: 40,
    inStock: true,
    rating: 4.8,
    reviewsCount: 77,
    image: "https://images.unsplash.com/photo-1619546813926-a78fa6372cd2?w=1200&auto=format&fit=crop&q=100",
    badge: "Crisp & Juicy",
    organic: true,
    description: "Hand-picked crunchy apples grown in organic Himalayan orchards with natural wax.",
    isFeatured: false
  },
  {
    id: 15,
    title: "Fresh Watermelon",
    category: "fruits",
    price: 40,
    originalPrice: 50,
    unit: "/ kg",
    stock: 30,
    inStock: true,
    rating: 4.6,
    reviewsCount: 31,
    image: "https://images.unsplash.com/photo-1587049352846-4a222e784d38?w=1200&auto=format&fit=crop&q=100",
    badge: "Hydrating",
    organic: true,
    description: "Sweet, juicy deep red watermelon with delicate crisp texture.",
    isFeatured: false
  },
  {
    id: 16,
    title: "Cold-Pressed Mustard Oil (Kachi Ghani)",
    category: "pantry",
    price: 260,
    originalPrice: 290,
    unit: "/ liter",
    stock: 50,
    inStock: true,
    rating: 4.9,
    reviewsCount: 88,
    image: "https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?w=1200&auto=format&fit=crop&q=100",
    badge: "Wood Pressed",
    organic: true,
    description: "Traditional Kolhu/wood-pressed pure mustard oil extracted below 45°C to preserve pungent pungency and all natural antioxidants.",
    isFeatured: false
  }
];

// Initial coupons
const initialCoupons = [
  {
    code: "GAURANGA10",
    discountPercent: 10,
    minOrder: 499,
    maxDiscount: 200,
    description: "10% OFF on orders above ₹499",
    isActive: true
  },
  {
    code: "DESI50",
    discountAmount: 50,
    minOrder: 399,
    description: "Flat ₹50 OFF on orders above ₹399",
    isActive: true
  },
  {
    code: "FREESHIP",
    freeShipping: true,
    minOrder: 0,
    description: "Free Delivery on any order",
    isActive: true
  }
];

// Initial seed reviews
const initialReviews = [
  {
    id: "rev-1",
    author: "Ananya Sharma",
    city: "Mumbai",
    rating: 5,
    product: "A2 Cultured Golden Ghee",
    comment: "The aroma takes me right back to my grandmother's village. Pure granular texture and incredible taste with warm rotis!",
    verified: true,
    date: "2026-03-05"
  },
  {
    id: "rev-2",
    author: "Vikram Malhotra",
    city: "Pune",
    rating: 5,
    product: "Pure A2 Gir Cow Raw Milk",
    comment: "My kids have been drinking this milk for 3 months now. Digestibility is unmatched compared to store cartons.",
    verified: true,
    date: "2026-03-08"
  },
  {
    id: "rev-3",
    author: "Meera Joshi",
    city: "Surat",
    rating: 5,
    product: "Fresh White Butter (Makhan)",
    comment: "So soft and fragrant! It melts immediately and has that authentic buttermilk hint. Five stars for fast delivery.",
    verified: true,
    date: "2026-03-10"
  }
];

// Initial seed orders
const initialOrders = [
  {
    id: "ord-1001",
    orderNumber: "GOF-2026-1001",
    userId: "usr-cust-1",
    customer: {
      name: "Rahul Kumar",
      email: "rahul@example.com",
      phone: "9876543210",
      address: "Flat 402, Vrindavan Heights, Sector 14",
      city: "Mumbai",
      pincode: "400001",
      notes: "Please call before delivery"
    },
    items: [
      {
        id: 1,
        title: "A2 Cultured Golden Ghee",
        price: 1800,
        unit: "/ kg",
        quantity: 1,
        image: "images/ghee.jpg"
      },
      {
        id: 3,
        title: "Fresh White Butter (Makhan)",
        price: 600,
        unit: "/ kg",
        quantity: 2,
        image: "images/butter.jpg"
      }
    ],
    subtotal: 3000,
    discount: 0,
    deliveryFee: 0,
    totalAmount: 3000,
    paymentMethod: "upi",
    paymentStatus: "Paid",
    orderStatus: "Out for Delivery",
    timeline: [
      { status: "Order Placed", description: "Order received and confirmed by customer.", timestamp: "2026-09-11 09:30 AM" },
      { status: "Packed at Farm", description: "Items freshly packed with cold insulation.", timestamp: "2026-09-11 02:15 PM" },
      { status: "Dispatched", description: "Handed over to farm delivery partner.", timestamp: "2026-09-12 07:00 AM" },
      { status: "Out for Delivery", description: "Delivery executive is on the way to your address.", timestamp: "2026-09-12 08:30 AM" }
    ],
    createdAt: "2026-09-11T09:30:00Z"
  }
];

// Initial inquiries
const initialInquiries = [
  {
    id: "inq-1",
    name: "Sunita Patel",
    email: "sunita@example.com",
    phone: "9820011223",
    subject: "Weekend Farm Visit with Kids",
    message: "Hello, we would love to bring our children to feed Gir cows and see how Bilona butter is made. Are visits open this Sunday?",
    status: "new",
    createdAt: "2026-09-11T14:20:00Z"
  }
];

class Database {
  constructor() {
    this.data = {
      products: [],
      users: [],
      orders: [],
      coupons: [],
      reviews: [],
      inquiries: []
    };
    this.sqlite = null;
    this.init();
    this.initSqlite();
  }

  init() {
    if (fs.existsSync(DB_FILE)) {
      try {
        const raw = fs.readFileSync(DB_FILE, 'utf-8');
        this.data = JSON.parse(raw);
        console.log("Existing database loaded successfully.");
        return;
      } catch (err) {
        console.error("Error reading database file, recreating fresh:", err);
      }
    }

    // Initialize with seed data
    const salt = bcrypt.genSaltSync(10);
    const adminPasswordHash = bcrypt.hashSync("admin123", salt);
    const customerPasswordHash = bcrypt.hashSync("customer123", salt);

    this.data = {
      products: initialProducts,
      users: [
        {
          id: "usr-admin",
          name: "Gauranga Farm Admin",
          email: "admin@gauranga.farm",
          phone: "9988776655",
          passwordHash: adminPasswordHash,
          role: "admin",
          createdAt: new Date().toISOString()
        },
        {
          id: "usr-cust-1",
          name: "Rahul Kumar",
          email: "rahul@example.com",
          phone: "9876543210",
          passwordHash: customerPasswordHash,
          role: "customer",
          address: "Flat 402, Vrindavan Heights, Sector 14, Mumbai",
          createdAt: new Date().toISOString()
        }
      ],
      orders: initialOrders,
      coupons: initialCoupons,
      reviews: initialReviews,
      inquiries: initialInquiries
    };

    this.save();
    console.log("Database seeded with products, admin, and initial data.");
  }

  initSqlite() {
    try {
      this.sqlite = new DatabaseSync(SQLITE_FILE);
      
      // 1. Create Tables
      this.sqlite.exec(`
        CREATE TABLE IF NOT EXISTS products (
          id INTEGER PRIMARY KEY,
          title TEXT NOT NULL,
          category TEXT NOT NULL,
          price REAL NOT NULL,
          original_price REAL,
          unit TEXT,
          stock INTEGER DEFAULT 50,
          in_stock INTEGER DEFAULT 1,
          rating REAL DEFAULT 4.8,
          reviews_count INTEGER DEFAULT 1,
          image TEXT,
          badge TEXT,
          organic INTEGER DEFAULT 1,
          description TEXT,
          is_featured INTEGER DEFAULT 0
        );

        CREATE TABLE IF NOT EXISTS users (
          id TEXT PRIMARY KEY,
          name TEXT NOT NULL,
          email TEXT UNIQUE NOT NULL,
          phone TEXT,
          password_hash TEXT NOT NULL,
          role TEXT DEFAULT 'customer',
          address TEXT,
          created_at TEXT DEFAULT CURRENT_TIMESTAMP
        );

        CREATE TABLE IF NOT EXISTS orders (
          id TEXT PRIMARY KEY,
          order_number TEXT UNIQUE NOT NULL,
          user_id TEXT,
          customer_name TEXT NOT NULL,
          customer_email TEXT,
          customer_phone TEXT NOT NULL,
          customer_address TEXT NOT NULL,
          customer_city TEXT,
          customer_pincode TEXT,
          customer_notes TEXT,
          items_json TEXT NOT NULL,
          subtotal REAL NOT NULL,
          discount REAL DEFAULT 0,
          coupon_code TEXT,
          delivery_fee REAL DEFAULT 0,
          total_amount REAL NOT NULL,
          payment_method TEXT DEFAULT 'cod',
          payment_status TEXT DEFAULT 'Pending',
          order_status TEXT DEFAULT 'Confirmed',
          timeline_json TEXT NOT NULL,
          created_at TEXT DEFAULT CURRENT_TIMESTAMP
        );

        CREATE TABLE IF NOT EXISTS coupons (
          code TEXT PRIMARY KEY,
          discount_percent REAL DEFAULT 0,
          discount_amount REAL DEFAULT 0,
          min_order REAL DEFAULT 0,
          max_discount REAL DEFAULT 0,
          free_shipping INTEGER DEFAULT 0,
          description TEXT,
          is_active INTEGER DEFAULT 1
        );

        CREATE TABLE IF NOT EXISTS reviews (
          id TEXT PRIMARY KEY,
          author TEXT,
          city TEXT,
          rating REAL,
          product TEXT,
          comment TEXT,
          verified INTEGER DEFAULT 1,
          date TEXT
        );

        CREATE TABLE IF NOT EXISTS inquiries (
          id TEXT PRIMARY KEY,
          name TEXT,
          email TEXT,
          phone TEXT,
          subject TEXT,
          message TEXT,
          status TEXT DEFAULT 'new',
          created_at TEXT DEFAULT CURRENT_TIMESTAMP
        );

        CREATE TABLE IF NOT EXISTS email_logs (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          order_number TEXT,
          recipient TEXT NOT NULL,
          type TEXT NOT NULL,
          subject TEXT NOT NULL,
          status TEXT NOT NULL,
          error_message TEXT,
          message_id TEXT,
          created_at TEXT DEFAULT CURRENT_TIMESTAMP
        );
      `);

      // 2. Sync products to SQLite
      const prodCount = this.sqlite.prepare('SELECT COUNT(*) as c FROM products').get().c;
      if (prodCount === 0 && this.data.products?.length > 0) {
        const insertProd = this.sqlite.prepare(`
          INSERT INTO products (id, title, category, price, original_price, unit, stock, in_stock, rating, reviews_count, image, badge, organic, description, is_featured)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `);
        for (const p of this.data.products) {
          insertProd.run(
            p.id, p.title, p.category, p.price, p.originalPrice || p.price, p.unit,
            p.stock, p.inStock ? 1 : 0, p.rating, p.reviewsCount, p.image,
            p.badge, p.organic ? 1 : 0, p.description, p.isFeatured ? 1 : 0
          );
        }
      }

      // 3. Sync users to SQLite
      const userCount = this.sqlite.prepare('SELECT COUNT(*) as c FROM users').get().c;
      if (userCount === 0 && this.data.users?.length > 0) {
        const insertUser = this.sqlite.prepare(`
          INSERT OR REPLACE INTO users (id, name, email, phone, password_hash, role, address, created_at)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        `);
        for (const u of this.data.users) {
          insertUser.run(u.id, u.name, u.email, u.phone || '', u.passwordHash, u.role || 'customer', u.address || '', u.createdAt || new Date().toISOString());
        }
      }

      // 4. Sync orders to SQLite
      const orderCount = this.sqlite.prepare('SELECT COUNT(*) as c FROM orders').get().c;
      if (orderCount === 0 && this.data.orders?.length > 0) {
        const insertOrd = this.sqlite.prepare(`
          INSERT OR REPLACE INTO orders (
            id, order_number, user_id, customer_name, customer_email, customer_phone,
            customer_address, customer_city, customer_pincode, customer_notes,
            items_json, subtotal, discount, coupon_code, delivery_fee, total_amount,
            payment_method, payment_status, order_status, timeline_json, created_at
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `);
        for (const o of this.data.orders) {
          insertOrd.run(
            o.id, o.orderNumber, o.userId || null, o.customer?.name || '', o.customer?.email || '',
            o.customer?.phone || '', o.customer?.address || '', o.customer?.city || '',
            o.customer?.pincode || '', o.customer?.notes || '', JSON.stringify(o.items || []),
            o.subtotal || 0, o.discount || 0, o.couponCode || '', o.deliveryFee || 0,
            o.totalAmount || 0, o.paymentMethod || 'cod', o.paymentStatus || 'Pending',
            o.orderStatus || 'Confirmed', JSON.stringify(o.timeline || []), o.createdAt || new Date().toISOString()
          );
        }
      }

      console.log(`[SQLite Database] Successfully initialized at ${SQLITE_FILE}`);
    } catch (err) {
      console.error("[SQLite Database] Initialization error:", err.message);
    }
  }

  save() {
    try {
      const tempPath = `${DB_FILE}.tmp`;
      fs.writeFileSync(tempPath, JSON.stringify(this.data, null, 2), 'utf-8');
      fs.renameSync(tempPath, DB_FILE);
    } catch (err) {
      console.error("Failed to write to database file:", err);
    }
  }

  // --- PRODUCTS ---
  getProducts({ category, search, inStock, limit } = {}) {
    let list = [...this.data.products];
    if (category && category !== 'all') {
      list = list.filter(p => p.category.toLowerCase() === category.toLowerCase());
    }
    if (search) {
      const q = search.toLowerCase();
      list = list.filter(p => 
        p.title.toLowerCase().includes(q) || 
        p.category.toLowerCase().includes(q) || 
        (p.description && p.description.toLowerCase().includes(q))
      );
    }
    if (inStock === true) {
      list = list.filter(p => p.inStock);
    }
    if (limit) {
      list = list.slice(0, parseInt(limit, 10));
    }
    return list;
  }

  getProductById(id) {
    return this.data.products.find(p => p.id === Number(id));
  }

  addProduct(productData) {
    const nextId = this.data.products.length > 0 
      ? Math.max(...this.data.products.map(p => p.id)) + 1 
      : 1;
    const newProduct = {
      id: nextId,
      title: productData.title,
      category: productData.category || "vegetables",
      price: Number(productData.price),
      originalPrice: productData.originalPrice ? Number(productData.originalPrice) : Number(productData.price) * 1.15,
      unit: productData.unit || "/ kg",
      stock: Number(productData.stock) || 50,
      inStock: (Number(productData.stock) || 50) > 0,
      rating: 4.8,
      reviewsCount: 1,
      image: productData.image || "images/organic_green_peas.png",
      badge: productData.badge || "Farm Fresh",
      organic: true,
      description: productData.description || "100% natural, farm-fresh produce with zero synthetic chemicals.",
      isFeatured: Boolean(productData.isFeatured)
    };
    this.data.products.unshift(newProduct);
    this.save();
    return newProduct;
  }

  updateProduct(id, updates) {
    const idx = this.data.products.findIndex(p => p.id === Number(id));
    if (idx === -1) return null;
    this.data.products[idx] = {
      ...this.data.products[idx],
      ...updates,
      price: updates.price ? Number(updates.price) : this.data.products[idx].price,
      stock: updates.stock !== undefined ? Number(updates.stock) : this.data.products[idx].stock,
      inStock: updates.stock !== undefined ? Number(updates.stock) > 0 : this.data.products[idx].inStock
    };
    this.save();
    return this.data.products[idx];
  }

  deleteProduct(id) {
    const initialLen = this.data.products.length;
    this.data.products = this.data.products.filter(p => p.id !== Number(id));
    if (this.data.products.length !== initialLen) {
      this.save();
      return true;
    }
    return false;
  }

  // --- USERS ---
  findUserByEmail(email) {
    return this.data.users.find(u => u.email.toLowerCase() === email.toLowerCase());
  }

  findUserById(id) {
    return this.data.users.find(u => u.id === id);
  }

  createUser({ name, email, phone, password, role = "customer", address = "" }) {
    const salt = bcrypt.genSaltSync(10);
    const passwordHash = bcrypt.hashSync(password, salt);
    const newUser = {
      id: `usr-${Date.now()}-${Math.floor(Math.random()*1000)}`,
      name,
      email: email.toLowerCase(),
      phone,
      passwordHash,
      role,
      address,
      createdAt: new Date().toISOString()
    };
    this.data.users.push(newUser);
    this.save();
    return newUser;
  }

  verifyPassword(user, password) {
    return bcrypt.compareSync(password, user.passwordHash);
  }

  // --- ORDERS ---
  createOrder(orderData) {
    const randomSuffix = Math.floor(1000 + Math.random() * 9000);
    const orderNumber = `GOF-${new Date().getFullYear()}-${randomSuffix}`;
    const id = `ord-${Date.now()}`;

    // Adjust product inventory
    if (Array.isArray(orderData.items)) {
      orderData.items.forEach(item => {
        const prod = this.getProductById(item.id);
        if (prod && prod.stock >= item.quantity) {
          prod.stock -= item.quantity;
          if (prod.stock <= 0) prod.inStock = false;
        }
      });
    }

    const nowStr = new Date().toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' });

    const newOrder = {
      id,
      orderNumber,
      userId: orderData.userId || null,
      customer: orderData.customer,
      items: orderData.items,
      subtotal: Number(orderData.subtotal),
      discount: Number(orderData.discount || 0),
      couponCode: orderData.couponCode || null,
      deliveryFee: Number(orderData.deliveryFee || 0),
      totalAmount: Number(orderData.totalAmount),
      paymentMethod: orderData.paymentMethod || "cod",
      paymentStatus: orderData.paymentMethod === 'cod' ? 'Pending' : 'Paid',
      orderStatus: "Confirmed",
      timeline: [
        {
          status: "Order Placed",
          description: "Order received and payment recorded.",
          timestamp: nowStr
        },
        {
          status: "Confirmed",
          description: "Farm packaging department confirmed the items.",
          timestamp: nowStr
        }
      ],
      createdAt: new Date().toISOString()
    };

    this.data.orders.unshift(newOrder);
    this.save();

    // Persist new order into SQLite
    try {
      if (this.sqlite) {
        const insertOrd = this.sqlite.prepare(`
          INSERT OR REPLACE INTO orders (
            id, order_number, user_id, customer_name, customer_email, customer_phone,
            customer_address, customer_city, customer_pincode, customer_notes,
            items_json, subtotal, discount, coupon_code, delivery_fee, total_amount,
            payment_method, payment_status, order_status, timeline_json, created_at
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `);
        insertOrd.run(
          newOrder.id, newOrder.orderNumber, newOrder.userId || null,
          newOrder.customer?.name || '', newOrder.customer?.email || '',
          newOrder.customer?.phone || '', newOrder.customer?.address || '',
          newOrder.customer?.city || '', newOrder.customer?.pincode || '',
          newOrder.customer?.notes || '', JSON.stringify(newOrder.items || []),
          newOrder.subtotal || 0, newOrder.discount || 0, newOrder.couponCode || '',
          newOrder.deliveryFee || 0, newOrder.totalAmount || 0,
          newOrder.paymentMethod || 'cod', newOrder.paymentStatus || 'Pending',
          newOrder.orderStatus || 'Confirmed', JSON.stringify(newOrder.timeline || []),
          newOrder.createdAt
        );
      }
    } catch (err) {
      console.error("[SQLite Database] Order insert error:", err.message);
    }

    return newOrder;
  }

  getOrders({ userId, status } = {}) {
    let list = [...this.data.orders];
    if (userId) {
      list = list.filter(o => o.userId === userId);
    }
    if (status && status !== 'all') {
      list = list.filter(o => o.orderStatus.toLowerCase() === status.toLowerCase());
    }
    return list;
  }

  getOrderByNumberOrId(identifier) {
    if (!identifier) return null;
    const clean = identifier.trim().toLowerCase();
    return this.data.orders.find(o => 
      o.orderNumber.toLowerCase() === clean || 
      o.id.toLowerCase() === clean ||
      (o.customer && o.customer.phone && o.customer.phone.includes(clean))
    );
  }

  updateOrderStatus(orderNumberOrId, newStatus, note = "") {
    const order = this.getOrderByNumberOrId(orderNumberOrId);
    if (!order) return null;

    order.orderStatus = newStatus;
    const nowStr = new Date().toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' });
    
    order.timeline.push({
      status: newStatus,
      description: note || `Status changed to ${newStatus}`,
      timestamp: nowStr
    });

    if (newStatus === 'Delivered') {
      order.paymentStatus = 'Paid';
    }

    this.save();
    return order;
  }

  // --- COUPONS ---
  validateCoupon(code, subtotal) {
    if (!code) return { valid: false, message: "Please enter a coupon code." };
    const coupon = this.data.coupons.find(c => c.code.toUpperCase() === code.trim().toUpperCase() && c.isActive);
    if (!coupon) {
      return { valid: false, message: "Invalid or expired coupon code." };
    }

    if (subtotal < coupon.minOrder) {
      return { valid: false, message: `Coupon applicable on minimum order of ₹${coupon.minOrder}.` };
    }

    let discount = 0;
    if (coupon.discountPercent) {
      discount = Math.round((subtotal * coupon.discountPercent) / 100);
      if (coupon.maxDiscount && discount > coupon.maxDiscount) {
        discount = coupon.maxDiscount;
      }
    } else if (coupon.discountAmount) {
      discount = coupon.discountAmount;
    }

    return {
      valid: true,
      code: coupon.code,
      discount,
      freeShipping: Boolean(coupon.freeShipping),
      message: `${coupon.code} applied! You saved ₹${discount}.`
    };
  }

  // --- INQUIRIES ---
  addInquiry(data) {
    const newInquiry = {
      id: `inq-${Date.now()}`,
      name: data.name,
      email: data.email,
      phone: data.phone,
      subject: data.subject || "Farm Inquiry",
      message: data.message,
      type: data.type || "general",
      status: "new",
      createdAt: new Date().toISOString()
    };
    this.data.inquiries.unshift(newInquiry);
    this.save();
    return newInquiry;
  }

  getInquiries() {
    return [...this.data.inquiries];
  }

  // --- REVIEWS ---
  getReviews() {
    return [...this.data.reviews];
  }

  addReview(data) {
    const newRev = {
      id: `rev-${Date.now()}`,
      author: data.author || "Valued Customer",
      city: data.city || "India",
      rating: Number(data.rating) || 5,
      product: data.product || "A2 Dairy & Organic Farm Produce",
      comment: data.comment,
      verified: true,
      date: new Date().toISOString().split('T')[0]
    };
    this.data.reviews.unshift(newRev);
    this.save();
    return newRev;
  }

  // --- STATS ---
  getStats() {
    const totalOrders = this.data.orders.length;
    const totalRevenue = this.data.orders
      .filter(o => o.orderStatus !== 'Cancelled')
      .reduce((sum, o) => sum + (o.totalAmount || 0), 0);
    const deliveredOrders = this.data.orders.filter(o => o.orderStatus === 'Delivered').length;
    const pendingOrders = this.data.orders.filter(o => o.orderStatus === 'Pending' || o.orderStatus === 'Confirmed').length;
    const productsCount = this.data.products.length;
    const lowStockCount = this.data.products.filter(p => p.stock <= 20).length;
    const customersCount = this.data.users.filter(u => u.role === 'customer').length;

    return {
      totalRevenue,
      totalOrders,
      deliveredOrders,
      pendingOrders,
      productsCount,
      lowStockCount,
      customersCount,
      recentOrders: this.data.orders.slice(0, 5)
    };
  }

  // --- EMAIL LOGS & NOTIFICATIONS ---
  logEmail(logData) {
    try {
      if (this.sqlite) {
        const stmt = this.sqlite.prepare(`
          INSERT INTO email_logs (order_number, recipient, type, subject, status, error_message, message_id)
          VALUES (?, ?, ?, ?, ?, ?, ?)
        `);
        stmt.run(
          logData.orderNumber || null,
          logData.recipient || '',
          logData.type || 'general',
          logData.subject || '',
          logData.status || 'Pending',
          logData.error || null,
          logData.messageId || null
        );
      }
    } catch (err) {
      console.error('[SQLite Database] Failed to log email:', err.message);
    }
  }

  getEmailLogs(limit = 50) {
    try {
      if (this.sqlite) {
        const rows = this.sqlite.prepare(`
          SELECT * FROM email_logs ORDER BY id DESC LIMIT ?
        `).all(limit);
        return rows;
      }
    } catch (err) {
      console.error('[SQLite Database] Error fetching email logs:', err.message);
    }
    return [];
  }

  // --- DATABASE DIAGNOSTICS & STATUS ---
  getDatabaseInfo() {
    let sqliteStats = {
      path: SQLITE_FILE,
      engine: 'SQLite 3 (node:sqlite DatabaseSync)',
      exists: fs.existsSync(SQLITE_FILE),
      sizeBytes: fs.existsSync(SQLITE_FILE) ? fs.statSync(SQLITE_FILE).size : 0,
      tables: {}
    };

    if (this.sqlite) {
      try {
        const tables = ['products', 'users', 'orders', 'coupons', 'reviews', 'inquiries', 'email_logs'];
        for (const t of tables) {
          const row = this.sqlite.prepare(`SELECT COUNT(*) as count FROM ${t}`).get();
          sqliteStats.tables[t] = row ? row.count : 0;
        }
      } catch (err) {
        sqliteStats.error = err.message;
      }
    }

    return {
      activeDatabase: "SQLite 3 Engine",
      sqlite: sqliteStats,
      jsonBackup: {
        path: DB_FILE,
        exists: fs.existsSync(DB_FILE),
        sizeBytes: fs.existsSync(DB_FILE) ? fs.statSync(DB_FILE).size : 0,
        lastUpdated: fs.existsSync(DB_FILE) ? fs.statSync(DB_FILE).mtime : null
      }
    };
  }
}

export const db = new Database();
export default db;
