const nodemailer = require("nodemailer");

const createTransporter = () =>
  nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });

const sendResetEmail = async (toEmail, toName, resetUrl) => {
  const transporter = createTransporter();
  await transporter.sendMail({
    from: `"Noor-E-Bazaar" <${process.env.EMAIL_USER}>`,
    to: toEmail,
    subject: "Password Reset Request — Noor-E-Bazaar",
    html: `
      <div style="font-family:Arial,sans-serif;max-width:500px;margin:auto;border:1px solid #e0e0e0;border-radius:8px;overflow:hidden;">
        <div style="background:#1a6b3c;padding:20px;text-align:center;">
          <h2 style="color:#ffffff;margin:0;">Noor-E-Bazaar</h2>
          <p style="color:#d1e8da;margin:5px 0 0;">Password Reset Request</p>
        </div>
        <div style="padding:24px;">
          <p style="color:#333;">Hi <strong>${toName}</strong>,</p>
          <p style="color:#555;">We received a request to reset your password. Click the button below to set a new password. This link will expire in <strong>1 hour</strong>.</p>
          <div style="text-align:center;margin:28px 0;">
            <a href="${resetUrl}" style="background:#1a6b3c;color:#ffffff;padding:12px 28px;border-radius:6px;text-decoration:none;font-weight:bold;display:inline-block;">Reset My Password</a>
          </div>
          <p style="color:#888;font-size:13px;">If you did not request a password reset, you can safely ignore this email.</p>
        </div>
        <div style="background:#f0faf4;padding:12px;text-align:center;">
          <p style="color:#888;font-size:12px;margin:0;">© 2025 Noor-E-Bazaar — Gilgit Baltistan</p>
        </div>
      </div>
    `,
  });
};

const sendOrderConfirmationEmail = async (toEmail, customerName, order) => {
  const { _id, products, price, shippingInfo, date } = order;

  const productRows = products
    .map((p) => {
      const discountedPrice = p.discount
        ? (p.price - Math.floor((p.price * p.discount) / 100)).toFixed(2)
        : Number(p.price).toFixed(2);
      const subtotal = (discountedPrice * (p.quantity || 1)).toFixed(2);
      return `
        <tr>
          <td style="padding:8px 12px;border-bottom:1px solid #e0e0e0;color:#333;">${p.name || "Product"}</td>
          <td style="padding:8px 12px;border-bottom:1px solid #e0e0e0;color:#555;text-align:center;">${p.quantity || 1}</td>
          <td style="padding:8px 12px;border-bottom:1px solid #e0e0e0;color:#555;text-align:right;">$${discountedPrice}</td>
          <td style="padding:8px 12px;border-bottom:1px solid #e0e0e0;color:#1a6b3c;font-weight:bold;text-align:right;">$${subtotal}</td>
        </tr>
      `;
    })
    .join("");

  const transporter = createTransporter();
  await transporter.sendMail({
    from: `"Noor-E-Bazaar" <${process.env.EMAIL_USER}>`,
    to: toEmail,
    subject: `Order Confirmed — Noor-E-Bazaar (#${_id.toString().slice(-8).toUpperCase()})`,
    html: `
      <div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;border:1px solid #e0e0e0;border-radius:8px;overflow:hidden;">

        <div style="background:#1a6b3c;padding:20px;text-align:center;">
          <h2 style="color:#ffffff;margin:0;">Noor-E-Bazaar</h2>
          <p style="color:#d1e8da;margin:6px 0 0;font-size:14px;">Order Confirmed & Payment Received</p>
        </div>

        <div style="padding:24px;">
          <p style="color:#333;font-size:15px;">Hi <strong>${customerName}</strong>, thank you for your order!</p>
          <p style="color:#555;font-size:13px;">Your payment has been received and your order is now being processed.</p>

          <div style="background:#f0faf4;border-left:4px solid #1a6b3c;padding:12px 16px;border-radius:4px;margin:16px 0;">
            <p style="margin:0;color:#333;font-size:13px;"><strong>Order ID:</strong> #${_id.toString().slice(-8).toUpperCase()}</p>
            <p style="margin:4px 0 0;color:#333;font-size:13px;"><strong>Order Date:</strong> ${date}</p>
            <p style="margin:4px 0 0;color:#333;font-size:13px;"><strong>Payment Status:</strong> <span style="color:#1a6b3c;font-weight:bold;">Paid</span></p>
            <p style="margin:4px 0 0;color:#333;font-size:13px;"><strong>Delivery Status:</strong> Pending</p>
          </div>

          <h3 style="color:#1a6b3c;border-bottom:2px solid #e0e0e0;padding-bottom:8px;font-size:15px;">Order Items</h3>
          <table style="width:100%;border-collapse:collapse;font-size:13px;">
            <thead>
              <tr style="background:#f0faf4;">
                <th style="padding:8px 12px;text-align:left;color:#555;font-weight:600;">Product</th>
                <th style="padding:8px 12px;text-align:center;color:#555;font-weight:600;">Qty</th>
                <th style="padding:8px 12px;text-align:right;color:#555;font-weight:600;">Price</th>
                <th style="padding:8px 12px;text-align:right;color:#555;font-weight:600;">Subtotal</th>
              </tr>
            </thead>
            <tbody>
              ${productRows}
            </tbody>
            <tfoot>
              <tr>
                <td colspan="3" style="padding:10px 12px;text-align:right;font-weight:bold;color:#333;font-size:14px;">Total Amount</td>
                <td style="padding:10px 12px;text-align:right;font-weight:bold;color:#1a6b3c;font-size:15px;">$${Number(price).toFixed(2)}</td>
              </tr>
            </tfoot>
          </table>

          <h3 style="color:#1a6b3c;border-bottom:2px solid #e0e0e0;padding-bottom:8px;font-size:15px;margin-top:20px;">Shipping Address</h3>
          <div style="background:#fafafa;padding:12px 16px;border-radius:4px;font-size:13px;color:#555;line-height:1.7;">
            <p style="margin:0;"><strong>${shippingInfo.name || ""}</strong></p>
            <p style="margin:0;">${shippingInfo.address || ""}</p>
            <p style="margin:0;">${[shippingInfo.area, shippingInfo.city, shippingInfo.province].filter(Boolean).join(", ")}</p>
            <p style="margin:0;">Post: ${shippingInfo.post || ""}</p>
            <p style="margin:0;">Phone: ${shippingInfo.phone || ""}</p>
          </div>

          <div style="margin-top:24px;text-align:center;">
            <a href="http://localhost:3000/dashboard/my-orders" style="background:#1a6b3c;color:#ffffff;padding:11px 28px;border-radius:6px;text-decoration:none;font-weight:bold;display:inline-block;font-size:14px;">View My Orders</a>
          </div>
        </div>

        <div style="background:#f0faf4;padding:12px;text-align:center;">
          <p style="color:#888;font-size:12px;margin:0;">© 2025 Noor-E-Bazaar — Gilgit Baltistan &nbsp;|&nbsp; Questions? Contact our support team.</p>
        </div>
      </div>
    `,
  });
};

const sendRefundEmail = async (
  toEmail,
  customerName,
  { returnId, orderId, refundAmount, shippingFeeDeducted = 0, stripeFeeDeducted = 0 },
) => {
  const returnRef = returnId.toString().slice(-8).toUpperCase();
  const orderRef = orderId.toString().slice(-8).toUpperCase();
  const frontendUrl = process.env.FRONTEND_URL || "http://localhost:3000";

  const transporter = createTransporter();
  await transporter.sendMail({
    from: `"Noor-E-Bazaar" <${process.env.EMAIL_USER}>`,
    to: toEmail,
    subject: `Refund Processed — $${Number(refundAmount).toFixed(2)} (#${returnRef})`,
    html: `
      <div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;border:1px solid #e0e0e0;border-radius:8px;overflow:hidden;">
        <div style="background:#1a6b3c;padding:20px;text-align:center;">
          <h2 style="color:#ffffff;margin:0;">Noor-E-Bazaar</h2>
          <p style="color:#d1e8da;margin:6px 0 0;font-size:14px;">Your Refund Has Been Processed</p>
        </div>
        <div style="padding:24px;">
          <p style="color:#333;font-size:15px;">Hi <strong>${customerName}</strong>,</p>
          <p style="color:#555;font-size:14px;">
            We have processed your refund. The amount below will be returned to your original payment method via Stripe.
          </p>
          <div style="background:#f0faf4;border-left:4px solid #1a6b3c;padding:16px;border-radius:4px;margin:20px 0;text-align:center;">
            <p style="margin:0;color:#555;font-size:13px;">Refund Amount</p>
            <p style="margin:6px 0 0;color:#1a6b3c;font-size:28px;font-weight:bold;">$${Number(refundAmount).toFixed(2)}</p>
          </div>
          <div style="background:#fafafa;padding:12px 16px;border-radius:4px;font-size:13px;color:#555;line-height:1.8;margin-bottom:16px;">
            <p style="margin:0;"><strong>Return ID:</strong> #${returnRef}</p>
            <p style="margin:0;"><strong>Order ID:</strong> #${orderRef}</p>
            ${shippingFeeDeducted > 0 ? `<p style="margin:0;"><strong>Delivery charges (not refunded):</strong> $${Number(shippingFeeDeducted).toFixed(2)}</p>` : ""}
            ${stripeFeeDeducted > 0 ? `<p style="margin:0;"><strong>Stripe processing fee (not refunded):</strong> $${Number(stripeFeeDeducted).toFixed(2)}</p>` : ""}
          </div>
          <p style="color:#555;font-size:13px;">
            <strong>When will I receive the money?</strong><br/>
            Refunds usually appear on your card or bank statement within <strong>5–10 business days</strong>, depending on your bank.
          </p>
          <div style="margin-top:24px;text-align:center;">
            <a href="${frontendUrl}/dashboard/my-returns" style="background:#1a6b3c;color:#ffffff;padding:11px 28px;border-radius:6px;text-decoration:none;font-weight:bold;display:inline-block;font-size:14px;">View My Returns</a>
          </div>
        </div>
        <div style="background:#f0faf4;padding:12px;text-align:center;">
          <p style="color:#888;font-size:12px;margin:0;">© 2025 Noor-E-Bazaar — Gilgit Baltistan</p>
        </div>
      </div>
    `,
  });
};

module.exports = { sendResetEmail, sendOrderConfirmationEmail, sendRefundEmail };
