import nodemailer from 'nodemailer';

// Store Owner / Admin Email (defaults to user's specified email)
export const DEFAULT_ADMIN_EMAIL = process.env.ADMIN_NOTIFICATION_EMAIL || 'rk7222122@gmail.com';

let cachedTransporter = null;

/**
 * Creates or retrieves the nodemailer transporter based on environment configuration.
 */
export function getMailTransporter() {
  if (cachedTransporter) return cachedTransporter;

  const host = process.env.SMTP_HOST || (process.env.SMTP_USER?.includes('@gmail.com') ? 'smtp.gmail.com' : null);
  const port = parseInt(process.env.SMTP_PORT || '587', 10);
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;

  if (user && pass && host) {
    cachedTransporter = nodemailer.createTransport({
      host,
      port,
      secure: port === 465,
      auth: { user, pass }
    });
    console.log(`[EmailService] Configured SMTP transporter with ${host}:${port} (${user})`);
  } else {
    // If SMTP credentials are not yet set in environment, use JSON transport / simulated logging
    // This prevents errors while allowing full email HTML generation & logging
    cachedTransporter = nodemailer.createTransport({
      jsonTransport: true
    });
    console.log(`[EmailService] SMTP credentials not fully configured in env; running in preview/logging mode.`);
  }

  return cachedTransporter;
}

/**
 * Generate formatted HTML template for Store Owner notification.
 */
export function generateAdminOrderEmailHtml(order) {
  const itemsRows = (order.items || []).map(item => `
    <tr>
      <td style="padding: 12px; border-bottom: 1px solid #e2e8f0;">
        <strong style="color: #1b4332; font-size: 15px;">${item.title}</strong>
        <div style="font-size: 13px; color: #64748b;">Qty: ${item.quantity} × ₹${item.price} ${item.unit || ''}</div>
      </td>
      <td style="padding: 12px; border-bottom: 1px solid #e2e8f0; text-align: right; font-weight: 600; color: #1b4332;">
        ₹${(item.price * item.quantity).toLocaleString('en-IN')}
      </td>
    </tr>
  `).join('');

  return `
  <!DOCTYPE html>
  <html>
  <head>
    <meta charset="utf-8">
    <title>New Order - Gauranga Organic Farm</title>
  </head>
  <body style="margin: 0; padding: 0; font-family: 'Segoe UI', Arial, sans-serif; background-color: #f4f6f3; color: #2d3748;">
    <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #f4f6f3; padding: 25px 0;">
      <tr>
        <td align="center">
          <table width="600" cellpadding="0" cellspacing="0" style="background-color: #ffffff; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 15px rgba(0,0,0,0.06); border: 1px solid #e2e8f0;">
            
            <!-- Header -->
            <tr>
              <td style="background: linear-gradient(135deg, #1b4332 0%, #2d6a4f 100%); padding: 30px; text-align: center; color: #ffffff;">
                <div style="font-size: 28px; margin-bottom: 6px;">🌿 Gauranga Organic Farm</div>
                <h1 style="margin: 0; font-size: 22px; font-weight: 700; color: #ffd8a8;">New Customer Order Placed!</h1>
                <p style="margin: 8px 0 0; font-size: 14px; opacity: 0.9;">Order ID: <strong>${order.orderNumber}</strong></p>
              </td>
            </tr>

            <!-- Order Alert Banner -->
            <tr>
              <td style="background-color: #eef8f1; padding: 15px 30px; border-bottom: 1px solid #ccebd7;">
                <table width="100%" cellpadding="0" cellspacing="0">
                  <tr>
                    <td style="color: #1b4332; font-weight: 600; font-size: 14px;">
                      ⚡ Action Required: Pack items for scheduled morning dispatch.
                    </td>
                    <td align="right" style="color: #2d6a4f; font-size: 13px;">
                      Payment: <strong>${order.paymentMethod?.toUpperCase()} (${order.paymentStatus})</strong>
                    </td>
                  </tr>
                </table>
              </td>
            </tr>

            <!-- Customer Details -->
            <tr>
              <td style="padding: 25px 30px;">
                <h3 style="margin: 0 0 15px; color: #1b4332; font-size: 16px; border-bottom: 2px solid #e2e8f0; padding-bottom: 8px;">
                  👤 Customer Information
                </h3>
                <table width="100%" cellpadding="4" cellspacing="0" style="font-size: 14px;">
                  <tr>
                    <td width="30%" style="color: #64748b;">Customer Name:</td>
                    <td style="font-weight: 600; color: #1e293b;">${order.customer?.name || 'Valued Customer'}</td>
                  </tr>
                  <tr>
                    <td style="color: #64748b;">Phone Number:</td>
                    <td style="font-weight: 600; color: #1e293b;"><a href="tel:${order.customer?.phone}" style="color: #2d6a4f; text-decoration: none;">${order.customer?.phone || 'N/A'}</a></td>
                  </tr>
                  <tr>
                    <td style="color: #64748b;">Email:</td>
                    <td style="color: #1e293b;">${order.customer?.email ? `<a href="mailto:${order.customer.email}" style="color: #2d6a4f;">${order.customer.email}</a>` : 'Not provided'}</td>
                  </tr>
                  <tr>
                    <td style="color: #64748b; vertical-align: top;">Delivery Address:</td>
                    <td style="color: #1e293b; line-height: 1.4;">
                      ${order.customer?.address || ''}<br>
                      ${order.customer?.city || ''} - ${order.customer?.pincode || ''}
                    </td>
                  </tr>
                  ${order.customer?.notes ? `
                  <tr>
                    <td style="color: #64748b; vertical-align: top;">Special Notes:</td>
                    <td style="color: #d97706; font-style: italic;">${order.customer.notes}</td>
                  </tr>` : ''}
                </table>
              </td>
            </tr>

            <!-- Items Table -->
            <tr>
              <td style="padding: 0 30px 20px;">
                <h3 style="margin: 0 0 12px; color: #1b4332; font-size: 16px; border-bottom: 2px solid #e2e8f0; padding-bottom: 8px;">
                  📦 Ordered Items (${(order.items || []).length})
                </h3>
                <table width="100%" cellpadding="0" cellspacing="0" style="font-size: 14px;">
                  <thead>
                    <tr style="background-color: #f8fafc; color: #64748b; font-size: 12px; text-transform: uppercase;">
                      <th align="left" style="padding: 8px 12px;">Item</th>
                      <th align="right" style="padding: 8px 12px;">Amount</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${itemsRows}
                  </tbody>
                </table>
              </td>
            </tr>

            <!-- Price Breakdown -->
            <tr>
              <td style="padding: 0 30px 25px;">
                <table width="100%" cellpadding="6" cellspacing="0" style="font-size: 14px; background-color: #f8fafc; border-radius: 8px; padding: 12px;">
                  <tr>
                    <td style="color: #64748b;">Subtotal:</td>
                    <td align="right" style="font-weight: 600;">₹${(order.subtotal || 0).toLocaleString('en-IN')}</td>
                  </tr>
                  ${order.discount ? `
                  <tr>
                    <td style="color: #16a34a;">Discount (${order.couponCode || 'Coupon'}):</td>
                    <td align="right" style="color: #16a34a; font-weight: 600;">-₹${order.discount.toLocaleString('en-IN')}</td>
                  </tr>` : ''}
                  <tr>
                    <td style="color: #64748b;">Delivery Charge:</td>
                    <td align="right" style="font-weight: 600;">${order.deliveryFee === 0 ? '<span style="color: #16a34a;">FREE</span>' : `₹${order.deliveryFee}`}</td>
                  </tr>
                  <tr style="border-top: 2px solid #cbd5e1;">
                    <td style="font-size: 16px; font-weight: 700; color: #1b4332; padding-top: 10px;">Grand Total:</td>
                    <td align="right" style="font-size: 18px; font-weight: 700; color: #1b4332; padding-top: 10px;">₹${(order.totalAmount || 0).toLocaleString('en-IN')}</td>
                  </tr>
                </table>
              </td>
            </tr>

            <!-- Footer -->
            <tr>
              <td style="background-color: #1b4332; color: #cbd5e1; padding: 20px 30px; text-align: center; font-size: 12px;">
                <p style="margin: 0 0 5px;">Gauranga Organic Farm Management System</p>
                <p style="margin: 0; color: #ffd8a8;">Vedic Organic Farming | Vrindavan, India</p>
              </td>
            </tr>

          </table>
        </td>
      </tr>
    </table>
  </body>
  </html>
  `;
}

/**
 * Generate formatted HTML template for Customer confirmation email.
 */
export function generateCustomerConfirmationEmailHtml(order) {
  const itemsList = (order.items || []).map(item => `
    <tr>
      <td style="padding: 10px 0; border-bottom: 1px solid #edf2f7;">
        <div style="font-weight: 600; color: #1b4332;">${item.title}</div>
        <div style="font-size: 12px; color: #718096;">Qty: ${item.quantity} × ₹${item.price}</div>
      </td>
      <td style="padding: 10px 0; border-bottom: 1px solid #edf2f7; text-align: right; font-weight: 600; color: #2d3748;">
        ₹${(item.price * item.quantity).toLocaleString('en-IN')}
      </td>
    </tr>
  `).join('');

  return `
  <!DOCTYPE html>
  <html>
  <head>
    <meta charset="utf-8">
    <title>Your Order is Confirmed - Gauranga Organic Farm</title>
  </head>
  <body style="margin: 0; padding: 0; font-family: 'Segoe UI', Arial, sans-serif; background-color: #f7fafc; color: #2d3748;">
    <table width="100%" cellpadding="0" cellspacing="0" style="padding: 25px 0;">
      <tr>
        <td align="center">
          <table width="600" cellpadding="0" cellspacing="0" style="background-color: #ffffff; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 15px rgba(0,0,0,0.06); border: 1px solid #e2e8f0;">
            
            <!-- Header -->
            <tr>
              <td style="background: linear-gradient(135deg, #2d6a4f 0%, #1b4332 100%); padding: 35px 30px; text-align: center; color: #ffffff;">
                <div style="font-size: 26px; margin-bottom: 8px;">🌿 Gauranga Organic Farm</div>
                <h1 style="margin: 0; font-size: 24px; font-weight: 700; color: #ffd8a8;">Your Order is Confirmed!</h1>
                <p style="margin: 8px 0 0; font-size: 14px; opacity: 0.95;">
                  Thank you for supporting pure, chemical-free organic farming.
                </p>
              </td>
            </tr>

            <!-- Order Confirmation Badge -->
            <tr>
              <td style="padding: 25px 30px 10px;">
                <div style="background-color: #f0fdf4; border: 1px solid #bbf7d0; border-radius: 8px; padding: 15px 20px; text-align: center;">
                  <span style="color: #166534; font-weight: 700; font-size: 15px;">
                    Order Number: <span style="font-family: monospace; font-size: 17px;">${order.orderNumber}</span>
                  </span>
                  <div style="font-size: 13px; color: #15803d; margin-top: 4px;">
                    Status: <strong>${order.orderStatus || 'Confirmed'}</strong> | Payment: <strong>${order.paymentMethod?.toUpperCase()} (${order.paymentStatus})</strong>
                  </div>
                </div>
              </td>
            </tr>

            <!-- Greeting -->
            <tr>
              <td style="padding: 15px 30px;">
                <p style="margin: 0; font-size: 15px; line-height: 1.6;">
                  Namaste <strong>${order.customer?.name || 'Friend'}</strong>,<br>
                  We have received your order! Our farm team will freshly harvest and pack your organic items with cold insulation for dispatch.
                </p>
              </td>
            </tr>

            <!-- Items -->
            <tr>
              <td style="padding: 10px 30px 20px;">
                <h3 style="margin: 0 0 10px; color: #1b4332; font-size: 16px; border-bottom: 2px solid #e2e8f0; padding-bottom: 6px;">
                  Order Summary
                </h3>
                <table width="100%" cellpadding="0" cellspacing="0" style="font-size: 14px;">
                  ${itemsList}
                  <tr>
                    <td style="padding-top: 12px; font-size: 16px; font-weight: 700; color: #1b4332;">Total Amount Paid / Due:</td>
                    <td style="padding-top: 12px; font-size: 18px; font-weight: 700; color: #1b4332; text-align: right;">₹${(order.totalAmount || 0).toLocaleString('en-IN')}</td>
                  </tr>
                </table>
              </td>
            </tr>

            <!-- Delivery Address -->
            <tr>
              <td style="padding: 0 30px 25px;">
                <div style="background-color: #f8fafc; border-radius: 8px; padding: 15px; font-size: 14px;">
                  <strong style="color: #1b4332;">🚚 Delivery Address:</strong><br>
                  <span style="color: #475569;">
                    ${order.customer?.address || ''}, ${order.customer?.city || ''} - ${order.customer?.pincode || ''}<br>
                    Contact: ${order.customer?.phone || ''}
                  </span>
                </div>
              </td>
            </tr>

            <!-- Footer -->
            <tr>
              <td style="background-color: #1b4332; color: #cbd5e1; padding: 25px 30px; text-align: center; font-size: 12px;">
                <p style="margin: 0 0 6px; font-weight: 600; color: #ffd8a8;">Need help with your order?</p>
                <p style="margin: 0 0 10px;">WhatsApp us: +91 6200057077 | Email: support@gauranga.farm</p>
                <p style="margin: 0; opacity: 0.7;">© ${new Date().getFullYear()} Gauranga Organic Farm. All rights reserved.</p>
              </td>
            </tr>

          </table>
        </td>
      </tr>
    </table>
  </body>
  </html>
  `;
}

/**
 * Send order confirmation emails:
 * 1. To the store owner (rk7222122@gmail.com / ADMIN_NOTIFICATION_EMAIL)
 * 2. To the customer (if customer email is provided)
 */
export async function sendOrderEmails(order, dbInstance) {
  const transporter = getMailTransporter();
  const results = {
    adminEmailSent: false,
    customerEmailSent: false,
    errors: []
  };

  const adminEmail = process.env.ADMIN_NOTIFICATION_EMAIL || DEFAULT_ADMIN_EMAIL;
  const fromAddress = process.env.SMTP_FROM || `"Gauranga Organic Farm" <orders@gauranga.farm>`;

  // 1. Send Admin / Store Owner Email
  try {
    const adminMailOptions = {
      from: fromAddress,
      to: adminEmail,
      subject: `🌿 New Order Placed: ${order.orderNumber} (₹${order.totalAmount}) - Gauranga Organic Farm`,
      html: generateAdminOrderEmailHtml(order)
    };

    const adminInfo = await transporter.sendMail(adminMailOptions);
    results.adminEmailSent = true;
    console.log(`[EmailService] Admin order notification sent successfully to ${adminEmail} for ${order.orderNumber}`);

    // Log to DB
    if (dbInstance && typeof dbInstance.logEmail === 'function') {
      dbInstance.logEmail({
        orderNumber: order.orderNumber,
        recipient: adminEmail,
        type: 'admin_order_notification',
        subject: adminMailOptions.subject,
        status: 'Sent',
        messageId: adminInfo.messageId || 'local-json'
      });
    }
  } catch (err) {
    console.error(`[EmailService] Failed to send admin email to ${adminEmail}:`, err.message);
    results.errors.push({ to: adminEmail, error: err.message });
    if (dbInstance && typeof dbInstance.logEmail === 'function') {
      dbInstance.logEmail({
        orderNumber: order.orderNumber,
        recipient: adminEmail,
        type: 'admin_order_notification',
        subject: `New Order: ${order.orderNumber}`,
        status: 'Failed',
        error: err.message
      });
    }
  }

  // 2. Send Customer Confirmation Email (if email present)
  const custEmail = order.customer?.email?.trim();
  if (custEmail && custEmail.includes('@')) {
    try {
      const customerMailOptions = {
        from: fromAddress,
        to: custEmail,
        subject: `✅ Your Gauranga Organic Farm Order is Confirmed! (${order.orderNumber})`,
        html: generateCustomerConfirmationEmailHtml(order)
      };

      const custInfo = await transporter.sendMail(customerMailOptions);
      results.customerEmailSent = true;
      console.log(`[EmailService] Customer confirmation email sent to ${custEmail} for ${order.orderNumber}`);

      // Log to DB
      if (dbInstance && typeof dbInstance.logEmail === 'function') {
        dbInstance.logEmail({
          orderNumber: order.orderNumber,
          recipient: custEmail,
          type: 'customer_order_confirmation',
          subject: customerMailOptions.subject,
          status: 'Sent',
          messageId: custInfo.messageId || 'local-json'
        });
      }
    } catch (err) {
      console.error(`[EmailService] Failed to send customer email to ${custEmail}:`, err.message);
      results.errors.push({ to: custEmail, error: err.message });
      if (dbInstance && typeof dbInstance.logEmail === 'function') {
        dbInstance.logEmail({
          orderNumber: order.orderNumber,
          recipient: custEmail,
          type: 'customer_order_confirmation',
          subject: `Order Confirmed: ${order.orderNumber}`,
          status: 'Failed',
          error: err.message
        });
      }
    }
  }

  return results;
}

/**
 * Send a test email to verify SMTP configuration directly to user's email.
 */
export async function sendTestEmail(targetEmail) {
  const transporter = getMailTransporter();
  const to = targetEmail || DEFAULT_ADMIN_EMAIL;
  const from = process.env.SMTP_FROM || `"Gauranga Organic Farm" <orders@gauranga.farm>`;

  const mailOptions = {
    from,
    to,
    subject: `🌱 Test Email from Gauranga Organic Farm System`,
    html: `
      <div style="font-family: Arial, sans-serif; padding: 25px; border: 1px solid #1b4332; border-radius: 8px; max-width: 500px;">
        <h2 style="color: #1b4332; margin-top: 0;">🌿 Email System Active!</h2>
        <p>This is a test notification confirming that the Gauranga Organic Farm mailer service is operational.</p>
        <p>Whenever a customer places an order, you will receive real-time notifications directly at: <strong>${to}</strong>.</p>
        <hr style="border: 0; border-top: 1px solid #e2e8f0; margin: 15px 0;">
        <small style="color: #64748b;">Timestamp: ${new Date().toLocaleString('en-IN')}</small>
      </div>
    `
  };

  const info = await transporter.sendMail(mailOptions);
  return { success: true, messageId: info.messageId, recipient: to };
}
