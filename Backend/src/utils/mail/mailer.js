import nodemailer from "nodemailer";
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";

const MAIL_LOGO_CID = "buyytech-brand-logo";
const DEFAULT_MAIL_LOGO_PATH = fileURLToPath(
  new URL("../../../../Frontend/src/assets/Images/BuyyTech_logo_removebg.png", import.meta.url)
);

const getMailLogoPath = () => process.env.MAIL_LOGO_PATH || DEFAULT_MAIL_LOGO_PATH;

const getMailAttachments = () => {
  const logoPath = getMailLogoPath();

  return existsSync(logoPath)
    ? [{
        filename: "buyytech-logo.png",
        path: logoPath,
        cid: MAIL_LOGO_CID,
      }]
    : [];
};

const renderMailLogo = () => {
  if (existsSync(getMailLogoPath())) {
    return `<img src="cid:${MAIL_LOGO_CID}" width="150" height="52" alt="BuyyTech" style="display:block;width:150px;max-width:100%;height:52px;border:0;object-fit:contain;object-position:left center">`;
  }

  const logoUrl = String(process.env.MAIL_LOGO_URL || "").trim();
  if (logoUrl) {
    return `<img src="${escapeMailHtml(logoUrl)}" width="150" height="52" alt="BuyyTech" style="display:block;width:150px;max-width:100%;height:52px;border:0;object-fit:contain;object-position:left center">`;
  }

  return '<div style="width:150px;height:52px;color:#0787cf;font-size:24px;line-height:52px;font-weight:900">BuyyTech</div>';
};

const getTransporter = () => {
  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, SMTP_SECURE } = process.env;

  if (!SMTP_HOST || !SMTP_USER || !SMTP_PASS) {
    throw new Error("Email service is not configured. Please add SMTP settings in backend/.env.");
  }

  return nodemailer.createTransport({
    host: SMTP_HOST,
    port: Number(SMTP_PORT || 587),
    secure: SMTP_SECURE === "true",
    auth: {
      user: SMTP_USER,
      pass: SMTP_PASS.replace(/\s/g, ""),
    },
  });
};

export const verifyEmailConfig = async () => {
  const transporter = getTransporter();
  await transporter.verify();
  return true;
};

export const sendMail = async ({ to, subject, text, html }) => {
  const transporter = getTransporter();
  const from = process.env.MAIL_FROM || process.env.SMTP_USER || "BuyyTech <no-reply@svfs.local>";
  const brandedHtml = html?.includes('data-svfs-mail-shell="true"')
    ? html
    : renderMailShell({
        title: escapeMailHtml(subject || "BuyyTech"),
        subtitle: "A personal update from our electronics store",
        body: html || `<p style="margin:0;color:#475569;line-height:1.7">${escapeMailHtml(text || "")}</p>`,
      });
  const info = await transporter.sendMail({
    from,
    to,
    subject,
    text,
    html: brandedHtml,
    attachments: getMailAttachments(),
  });

  if (Array.isArray(info.rejected) && info.rejected.length > 0) {
    throw new Error(`Email was rejected for ${info.rejected.join(", ")}`);
  }

  return info;
};

export const sendOtpMail = ({ to, name = "Customer", otp, purpose }) => {
  const title = purpose === "register"
    ? "Verify your account"
    : purpose === "login"
      ? "Confirm your sign in"
    : purpose === "account-password-change"
      ? "Confirm your password change"
      : "Reset your password";
  const text = `Hi ${name}, your BuyyTech OTP is ${otp}. It expires in 10 minutes.`;

  return sendMail({
    to,
    subject: `${title} | BuyyTech`,
    text,
    html: renderMailShell({
      title,
      subtitle: "Secure account verification",
      badge: "Valid for 10 minutes",
      body: `
        <p style="margin:0 0 12px;color:#475569;line-height:1.65">Hi <strong style="color:#071f33">${escapeMailHtml(name)}</strong>,</p>
        <p style="margin:0 0 16px;color:#475569;line-height:1.65">Use the verification code below to continue securely.</p>
        <div style="margin:0 auto 16px;max-width:300px;border:1px solid #bfdbfe;border-radius:16px;background:#eff6ff;padding:18px;text-align:center">
          <span style="display:block;color:#1d4ed8;font-size:11px;font-weight:800;letter-spacing:.12em;text-transform:uppercase">Your OTP</span>
          <strong style="display:block;margin-top:7px;color:#0787cf;font-size:30px;letter-spacing:7px">${escapeMailHtml(otp)}</strong>
        </div>
        <p style="margin:0;color:#64748b;font-size:12px;line-height:1.65">This OTP expires in 10 minutes. Never share this code with anyone.</p>
      `,
    }),
  });
};

export const sendDeliveryOtpMail = ({ to, name = "Customer", otp, orderCode }) =>
  sendMail({
    to,
    subject: `Delivery verification OTP for ${orderCode}`,
    text: `Hi ${name}, share OTP ${otp} with the BUYYTECH TEAM only after receiving your order. It expires in 10 minutes.`,
    html: renderMailShell({
      title: "Confirm Your Order Delivery",
      subtitle: "Secure delivery verification",
      badge: "Delivery OTP",
      body: `
        <p style="margin:0 0 12px;color:#475569;line-height:1.65">Hi <strong style="color:#071f33">${escapeMailHtml(name)}</strong>,</p>
        <p style="margin:0 0 16px;color:#475569;line-height:1.65">After receiving order <strong style="color:#071f33">${escapeMailHtml(orderCode)}</strong>, share this code with the BUYYTECH TEAM.</p>
        <div style="margin:0 auto 16px;max-width:300px;border:1px solid #bae6fd;border-radius:16px;background:#f0f9ff;padding:18px;text-align:center">
          <span style="display:block;color:#087fbd;font-size:11px;font-weight:800;letter-spacing:.12em;text-transform:uppercase">Delivery OTP</span>
          <strong style="display:block;margin-top:7px;color:#0787cf;font-size:30px;letter-spacing:7px">${escapeMailHtml(otp)}</strong>
        </div>
        <p style="margin:0;color:#64748b;font-size:12px;line-height:1.65">Valid for 10 minutes. Do not share it before the package reaches you.</p>
      `,
    }),
  });
export const sendWelcomeMail = ({ to, name }) =>
  sendMail({
    to,
    subject: "Welcome to BuyyTech",
    text: `Hi ${name}, welcome to BuyyTech. Your account has been created successfully.`,
    html: renderMailShell({
      title: `Welcome, ${escapeMailHtml(name)}!`,
      subtitle: "Your BuyyTech account is ready",
      badge: "Account Created",
      body: `
        <p style="margin:0 0 12px;color:#475569;line-height:1.7">Your account has been created successfully.</p>
        <div style="border:1px solid #bae6fd;border-radius:16px;background:#f0f9ff;padding:15px;color:#087fbd;line-height:1.65">
          Thank you for joining our electronics store. We look forward to serving you with a warm and personal tech shopping experience.
        </div>
      `,
    }),
  });

const formatMoney = (value) => `Rs. ${Number(value || 0).toLocaleString("en-IN")}`;

const escapeMailHtml = (value = "") =>
  String(value || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

const reviewNotificationRecipient = () =>
  process.env.REVIEW_NOTIFICATION_EMAIL || "support@buyytech.com";

const getOrderItems = (order) => {
  const amount = Number(order.amount || 0);
  const items = Array.isArray(order.items) && order.items.length
    ? order.items
    : [{ name: order.product, quantity: 1, price: amount, total: amount }];

  return items.map((item) => {
    const quantity = Number(item.quantity || 1);
    const price = Number(item.price || item.amount || item.total || amount);

    return {
      name: item.name || item.product || order.product || "Product",
      quantity,
      price,
      total: Number(item.total || price * quantity),
    };
  });
};

const renderBillRows = (order) =>
  getOrderItems(order)
    .map(
      (item, index) => `
        <tr>
          <td style="padding:10px;border-bottom:1px solid #e5e7eb;color:#64748b;font-size:12px">${index + 1}</td>
          <td style="padding:10px;border-bottom:1px solid #e5e7eb;font-weight:700;color:#071f33;font-size:12px">${escapeMailHtml(item.name)}</td>
          <td style="padding:10px;border-bottom:1px solid #e5e7eb;text-align:center;color:#475569;font-size:12px">${item.quantity}</td>
          <td style="padding:10px;border-bottom:1px solid #e5e7eb;text-align:right;color:#475569;font-size:12px">${formatMoney(item.price)}</td>
          <td style="padding:10px;border-bottom:1px solid #e5e7eb;text-align:right;font-weight:800;color:#071f33;font-size:12px">${formatMoney(item.total)}</td>
        </tr>
      `
    )
    .join("");

const renderMailShell = ({ title, subtitle, badge, body }) => {
  const supportEmail = escapeMailHtml(
    process.env.MAIL_SUPPORT_EMAIL || process.env.ORDER_NOTIFICATION_EMAIL || "support@buyytech.com"
  );
  const websiteUrl = escapeMailHtml(
    process.env.MAIL_WEBSITE_URL || "https://buyytech.com"
  );

  return `
    <!doctype html>
    <html lang="en">
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width,initial-scale=1">
        <title>${title}</title>
      </head>
      <body data-svfs-mail-shell="true" style="margin:0;padding:0;background:#f4f7fb">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="width:100%;background:#f4f7fb">
          <tr>
            <td align="center" style="padding:26px 12px">
              <table role="presentation" width="680" cellspacing="0" cellpadding="0" border="0" style="width:100%;max-width:680px;overflow:hidden;border:1px solid #dbe4ea;border-radius:22px;background:#ffffff;box-shadow:0 12px 34px rgba(15,23,42,.08);font-family:Arial,sans-serif;color:#1f2937">
                <tr>
                  <td style="padding:22px;background:#071f33;color:#ffffff">
                    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
                      <tr>
                        <td width="168" valign="middle" style="width:168px">${renderMailLogo()}</td>
                        <td valign="middle">
                          <div style="font-size:20px;line-height:1.25;font-weight:800">BuyyTech</div>
                          <div style="margin-top:5px;color:#e0f2fe;font-size:12px;line-height:1.5;font-weight:600">${subtitle}</div>
                        </td>
                      </tr>
                    </table>
                  </td>
                </tr>
                ${badge ? `
                  <tr>
                    <td style="padding:16px 22px 0">
                      <span style="display:inline-block;border:1px solid #bae6fd;border-radius:999px;background:#f0f9ff;color:#087fbd;padding:7px 12px;font-size:11px;font-weight:800">${badge}</span>
                    </td>
                  </tr>
                ` : ""}
                <tr>
                  <td style="padding:20px 22px 24px;font-size:13px;line-height:1.55">
                    <h1 style="margin:0 0 14px;color:#071f33;font-size:21px;line-height:1.3">${title}</h1>
                    ${body}
                  </td>
                </tr>
                <tr>
                  <td style="border-top:1px solid #e2e8f0;background:#f8fafc;padding:20px 22px;color:#64748b;font-size:12px;line-height:1.65">
                    <p style="margin:0 0 9px;color:#334155">Warm regards,<br><strong style="color:#071f33">BuyyTech Team</strong></p>
                    <p style="margin:0">Email: <a href="mailto:${supportEmail}" style="color:#0787cf;text-decoration:none">${supportEmail}</a></p>
                    <p style="margin:2px 0 0">Website: <a href="${websiteUrl}" style="color:#0787cf;text-decoration:none">${websiteUrl}</a></p>
                    <p style="margin:11px 0 0;color:#94a3b8;font-size:11px">This is an automated service email sent specifically for your account or order.</p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
        </table>
      </body>
    </html>
  `;
};

const orderNotificationRecipient = () =>
  process.env.ORDER_NOTIFICATION_EMAIL ||
  process.env.REVIEW_NOTIFICATION_EMAIL ||
  "support@buyytech.com";

export const sendOrderConfirmationMail = ({ to, order }) => {
  const rawOrderId = order.orderCode || order._id;
  const orderId = escapeMailHtml(rawOrderId);
  const customer = escapeMailHtml(order.customer || "Customer");
  const product = escapeMailHtml(order.product || "Products in your order");
  const amount = Number(order.amount || 0);

  return sendMail({
    to,
    subject: `Order Confirmed - ${rawOrderId}`,
    text: `Your order ${rawOrderId} is confirmed. Track ID: ${rawOrderId}. Total: ${formatMoney(amount)}. Products: ${order.product || "-"}.`,
    html: renderMailShell({
      title: "Order Confirmed",
      subtitle: "Payment confirmed by BuyyTech",
      badge: "Confirmed",
      body: `
        <p style="margin:0 0 14px;color:#475569;font-size:13px;line-height:1.55">Hi <strong>${customer}</strong>, your payment is complete and your order is confirmed.</p>
        <div style="display:grid;gap:9px;font-size:13px">
          <div style="border-radius:14px;background:#f0f9ff;padding:11px 13px;color:#087fbd"><strong>Track ID:</strong> ${orderId}</div>
          <div style="border-radius:14px;background:#f8fafc;padding:11px 13px"><strong>Products:</strong> ${product}</div>
        </div>
        <div style="margin-top:15px;overflow:hidden;border:1px solid #e2e8f0;border-radius:16px">
          <table style="width:100%;border-collapse:collapse;background:#ffffff;font-size:12px">
            <thead><tr style="background:#eff6ff;color:#1d4ed8"><th style="padding:9px;text-align:left">#</th><th style="padding:9px;text-align:left">Item</th><th style="padding:9px;text-align:center">Qty</th><th style="padding:9px;text-align:right">Rate</th><th style="padding:9px;text-align:right">Amount</th></tr></thead>
            <tbody>${renderBillRows(order)}</tbody>
          </table>
        </div>
        <div style="margin-top:15px;border-radius:18px;background:#071f33;color:#ffffff;padding:15px;text-align:right">
          <span style="display:block;color:#cbd5e1;font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.12em">Grand Total</span>
          <strong style="font-size:23px">${formatMoney(amount)}</strong>
        </div>
      `,
    }),
  });
};

export const sendOrderNotificationMail = ({ to = orderNotificationRecipient(), order }) => {
  const rawOrderId = order.orderCode || order._id;
  const orderId = escapeMailHtml(rawOrderId);
  const customer = escapeMailHtml(order.customer || "Customer");
  const email = escapeMailHtml(order.email || "-");
  const phone = escapeMailHtml(order.phone || "-");
  const address = escapeMailHtml(order.address || "-").replace(/\r?\n/g, "<br>");
  const product = escapeMailHtml(order.product || "-");
  const paymentMethod = escapeMailHtml(order.paymentMethod || "Online");
  const paymentStatus = escapeMailHtml(order.paymentStatus || "Pending");
  const orderStatus = escapeMailHtml(order.status || "Pending");
  const amount = Number(order.amount || 0);

  return sendMail({
    to,
    subject: `New Order Received - ${rawOrderId}`,
    text: `New order ${rawOrderId}. Customer: ${order.customer || "Customer"}. Phone: ${order.phone || "-"}. Email: ${order.email || "-"}. Products: ${order.product || "-"}. Total: ${formatMoney(amount)}. Payment: ${order.paymentMethod || "Online"} / ${order.paymentStatus || "Pending"}. Status: ${order.status || "Pending"}. Address: ${order.address || "-"}.`,
    html: renderMailShell({
      title: "New Order Received",
      subtitle: "A customer placed an order on the website",
      badge: orderStatus,
      body: `
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;font-size:13px">
          <div style="border:1px solid #bae6fd;border-radius:16px;background:#f0f9ff;padding:13px">
            <p style="margin:0 0 5px;color:#087fbd;font-size:11px;font-weight:900;text-transform:uppercase;letter-spacing:0.12em">Customer</p>
            <p style="margin:0;color:#071f33;font-weight:800">${customer}</p>
            <p style="margin:4px 0 0;color:#475569">${phone}</p>
            <p style="margin:4px 0 0;color:#475569;word-break:break-all">${email}</p>
          </div>
          <div style="border:1px solid #bfdbfe;border-radius:16px;background:#eff6ff;padding:13px">
            <p style="margin:0 0 5px;color:#1d4ed8;font-size:11px;font-weight:900;text-transform:uppercase;letter-spacing:0.12em">Order</p>
            <p style="margin:0;color:#071f33;font-weight:800">${orderId}</p>
            <p style="margin:4px 0 0;color:#475569">${paymentMethod} / ${paymentStatus}</p>
            <p style="margin:4px 0 0;color:#475569">Status: ${orderStatus}</p>
          </div>
        </div>
        <div style="margin-top:14px;border:1px solid #e2e8f0;border-radius:16px;background:#ffffff;padding:13px">
          <p style="margin:0 0 5px;color:#087fbd;font-size:11px;font-weight:900;text-transform:uppercase;letter-spacing:0.12em">Delivery Address</p>
          <p style="margin:0;color:#475569;line-height:1.55">${address}</p>
        </div>
        <div style="margin-top:14px;border-radius:14px;background:#f8fafc;padding:11px 13px;font-size:13px"><strong>Products:</strong> ${product}</div>
        <div style="margin-top:15px;overflow:hidden;border:1px solid #e2e8f0;border-radius:16px">
          <table style="width:100%;border-collapse:collapse;background:#ffffff;font-size:12px">
            <thead><tr style="background:#f0f9ff;color:#087fbd"><th style="padding:9px;text-align:left">#</th><th style="padding:9px;text-align:left">Item</th><th style="padding:9px;text-align:center">Qty</th><th style="padding:9px;text-align:right">Rate</th><th style="padding:9px;text-align:right">Amount</th></tr></thead>
            <tbody>${renderBillRows(order)}</tbody>
          </table>
        </div>
        <div style="margin-top:15px;border-radius:18px;background:linear-gradient(135deg,#071f33,#087fbd);color:#ffffff;padding:15px;text-align:right">
          <span style="display:block;color:#e0f2fe;font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.12em">Order Total</span>
          <strong style="font-size:23px">${formatMoney(amount)}</strong>
        </div>
      `,
    }),
  });
};

export const sendReviewNotificationMail = ({ to = reviewNotificationRecipient(), product, review }) => {
  const rating = Math.min(5, Math.max(1, Math.round(Number(review.rating || 5))));
  const productName = escapeMailHtml(product.name || "Product");
  const productCode = escapeMailHtml(product.productCode || product._id || "-");
  const reviewerName = escapeMailHtml(review.name || "Customer");
  const reviewerEmail = escapeMailHtml(review.email || "-");
  const comment = escapeMailHtml(review.comment || "-").replace(/\r?\n/g, "<br>");
  const photos = [...new Set([...(review.images || []), review.image].filter(Boolean))].slice(0, 5);
  const photoList = photos.length
    ? `<ul style="margin:8px 0 0;padding-left:18px;color:#475569;font-size:12px">${photos.map((photo) => `<li>${escapeMailHtml(photo)}</li>`).join("")}</ul>`
    : `<p style="margin:8px 0 0;color:#64748b;font-size:12px">No review photos uploaded.</p>`;

  return sendMail({
    to,
    subject: `New Product Review - ${productCode}`,
    text: `New review for ${product.name || "Product"} (${product.productCode || product._id}). Rating: ${rating}/5. Customer: ${review.name || "Customer"} <${review.email || "-"}>. Comment: ${review.comment || "-"}. Photos: ${photos.join(", ") || "none"}`,
    html: renderMailShell({
      title: "New Product Review",
      subtitle: "Customer review submitted on the website",
      badge: `${rating}/5 Rating`,
      body: `
        <div style="display:grid;gap:10px;font-size:13px">
          <div style="border-radius:14px;background:#f8fafc;padding:12px 14px"><strong>Product:</strong> ${productName}</div>
          <div style="border-radius:14px;background:#f8fafc;padding:12px 14px"><strong>Product Code:</strong> ${productCode}</div>
          <div style="border-radius:14px;background:#f8fafc;padding:12px 14px"><strong>Customer:</strong> ${reviewerName}</div>
          <div style="border-radius:14px;background:#f8fafc;padding:12px 14px"><strong>Email:</strong> ${reviewerEmail}</div>
          <div style="border-radius:14px;background:#eff6ff;padding:12px 14px;color:#1d4ed8"><strong>Rating:</strong> ${rating}/5</div>
        </div>
        <div style="margin-top:15px;border:1px solid #e2e8f0;border-radius:16px;background:#ffffff;padding:14px">
          <p style="margin:0 0 7px;color:#087fbd;font-size:11px;font-weight:900;text-transform:uppercase;letter-spacing:0.12em">Comment</p>
          <p style="margin:0;color:#475569;line-height:1.55;font-size:13px">${comment}</p>
        </div>
        <div style="margin-top:15px;border:1px solid #e2e8f0;border-radius:16px;background:#f8fafc;padding:14px">
          <p style="margin:0;color:#087fbd;font-size:11px;font-weight:900;text-transform:uppercase;letter-spacing:0.12em">Review Photos</p>
          ${photoList}
        </div>
      `,
    }),
  });
};

export const sendOrderStatusMail = ({ to, order, previousStatus }) => {
  const orderId = order.orderCode || order._id;
  const amount = Number(order.amount || 0);
  const statusMessages = {
    Pending: "Your order has been received and is waiting for confirmation.",
    Confirmed: "Your order is confirmed. We will start preparing it shortly.",
    Packed: "Your order has been packed and is ready for delivery.",
    Delivered: "Your order has been delivered successfully. Your bill summary is included below.",
    Cancelled: "Your order has been cancelled. Please contact us if you need help.",
  };
  const statusMessage = statusMessages[order.status] || `Your order status is now ${order.status}.`;
  const statusLine = previousStatus
    ? `Status changed from ${previousStatus} to ${order.status}.`
    : `Current status: ${order.status}.`;
  const deliveredBillSection = order.status === "Delivered"
    ? `
      <div style="margin-top:18px;border:1px solid #dbeafe;border-radius:18px;background:#f8fafc;padding:15px">
        <h3 style="margin:0 0 10px;color:#071f33;font-size:15px">Bill Summary</h3>
        <table style="width:100%;border-collapse:collapse;border:1px solid #e5e7eb;background:#ffffff;font-size:12px">
          <thead>
            <tr style="background:#f0f9ff;color:#087fbd">
              <th style="padding:9px;text-align:left">#</th>
              <th style="padding:9px;text-align:left">Item</th>
              <th style="padding:9px;text-align:center">Qty</th>
              <th style="padding:9px;text-align:right">Rate</th>
              <th style="padding:9px;text-align:right">Total</th>
            </tr>
          </thead>
          <tbody>${renderBillRows(order)}</tbody>
        </table>
        <div style="margin-top:12px;border-radius:16px;background:#071f33;color:#ffffff;padding:14px;text-align:right">
          <span style="display:block;color:#cbd5e1;font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.12em">Grand Total</span>
          <strong style="font-size:21px">${formatMoney(amount)}</strong>
        </div>
      </div>
    `
    : "";

  return sendMail({
    to,
    subject: order.status === "Delivered" ? `Order Delivered & Bill Summary - ${orderId}` : `Order Status Updated - ${orderId}`,
    text: `Hi ${order.customer}, ${statusLine} ${statusMessage} Track ID: ${orderId}. Total: ${formatMoney(amount)}. Products: ${order.product}.`,
    html: renderMailShell({
      title: order.status === "Delivered" ? "Your Order Has Been Delivered" : "Order Status Updated",
      subtitle: "Order update from your electronics shopping store",
      badge: order.status,
      body: `
        <p style="margin:0 0 14px;line-height:1.5;color:#475569;font-size:13px">Hi <strong>${order.customer}</strong>,</p>
        <p style="margin:0 0 12px;line-height:1.5;color:#475569;font-size:13px">${statusMessage}</p>
        <div style="margin-top:16px;display:grid;gap:9px;font-size:13px">
          <div style="border-radius:14px;background:#f8fafc;padding:11px 13px"><strong>Track ID:</strong> ${orderId}</div>
          <div style="border-radius:14px;background:#f8fafc;padding:11px 13px"><strong>Status:</strong> ${statusLine}</div>
          <div style="border-radius:14px;background:#f8fafc;padding:11px 13px"><strong>Products:</strong> ${order.product}</div>
          <div style="border-radius:14px;background:#f8fafc;padding:11px 13px"><strong>Total:</strong> ${formatMoney(amount)}</div>
        </div>
        ${deliveredBillSection}
        <p style="margin:18px 0 0;line-height:1.5;color:#64748b;font-size:13px">Need help with this order? Please contact the BuyyTech team with your Track ID.</p>
      `,
    }),
  });
};

export const sendOrderBillMail = ({ to, order }) => {
  const orderId = order.orderCode || order._id;
  const amount = Number(order.amount || 0);
  const subtotal = Number(order.subtotal || amount + Number(order.couponDiscount || 0));
  const discount = Number(order.couponDiscount || 0);
  const isDelivered = order.status === "Delivered";
  const customer = escapeMailHtml(order.customer || "Customer");
  const phone = escapeMailHtml(order.phone || "-");
  const email = escapeMailHtml(order.email || to || "-");
  const address = escapeMailHtml(order.address || "-");
  const payment = escapeMailHtml(`${order.paymentMethod || "Online"} / ${order.paymentStatus || "-"}`);
  const orderDate = escapeMailHtml(`${order.date || "-"} ${order.time || ""}`.trim());
  const issuedAt = new Date().toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" });

  return sendMail({
    to,
    subject: `Tax Invoice - ${orderId}`,
    text: `Hi ${order.customer}, your invoice for order ${orderId} is ready. Total: ${formatMoney(amount)}. Status: ${order.status}.`,
    html: renderMailShell({
      title: "Tax Invoice",
      subtitle: "Official online invoice from BuyyTech",
      badge: isDelivered ? "Delivered & Paid" : escapeMailHtml(order.status || "Paid"),
      body: `
        <p style="margin:0 0 15px;line-height:1.5;color:#475569;font-size:13px">Hi <strong>${customer}</strong>, ${isDelivered ? "your order has been delivered successfully and your final invoice is below." : "your paid order invoice is below for your records."}</p>
        <div style="margin-bottom:15px;border-radius:16px;background:#071f33;color:#ffffff;padding:14px 16px">
          <p style="margin:0;color:#bae6fd;font-size:10px;font-weight:900;text-transform:uppercase;letter-spacing:0.13em">Invoice Number</p>
          <p style="margin:5px 0 0;font-size:18px;font-weight:900">INV-${escapeMailHtml(orderId)}</p>
          <p style="margin:4px 0 0;color:#cbd5e1;font-size:11px">Issued ${escapeMailHtml(issuedAt)}</p>
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:15px;font-size:13px">
          <div style="border:1px solid #e2e8f0;border-radius:16px;padding:13px;background:#f8fafc">
            <p style="margin:0 0 5px;color:#087fbd;font-size:11px;font-weight:900;text-transform:uppercase;letter-spacing:0.12em">Customer</p>
            <p style="margin:0;color:#071f33;font-weight:800;font-size:13px">${customer}</p>
            <p style="margin:3px 0 0;color:#64748b;font-size:12px">${phone}</p>
            <p style="margin:3px 0 0;color:#64748b;font-size:12px">${email}</p>
          </div>
          <div style="border:1px solid #e2e8f0;border-radius:16px;padding:13px;background:#f8fafc">
            <p style="margin:0 0 5px;color:#087fbd;font-size:11px;font-weight:900;text-transform:uppercase;letter-spacing:0.12em">Order</p>
            <p style="margin:0;color:#071f33;font-weight:800;font-size:13px">${escapeMailHtml(orderId)}</p>
            <p style="margin:3px 0 0;color:#64748b;font-size:12px">${payment}</p>
            <p style="margin:3px 0 0;color:#64748b;font-size:12px">${orderDate}</p>
          </div>
        </div>
        <div style="border:1px solid #e2e8f0;border-radius:16px;padding:13px;background:#ffffff;margin-bottom:15px">
          <p style="margin:0 0 5px;color:#087fbd;font-size:11px;font-weight:900;text-transform:uppercase;letter-spacing:0.12em">Delivery Address</p>
          <p style="margin:0;color:#475569;line-height:1.5;font-size:13px">${address}</p>
        </div>
        <table style="width:100%;border-collapse:collapse;border:1px solid #e5e7eb;background:#ffffff;font-size:12px">
          <thead>
            <tr style="background:#f0f9ff;color:#087fbd">
              <th style="padding:9px;text-align:left">#</th>
              <th style="padding:9px;text-align:left">Item</th>
              <th style="padding:9px;text-align:center">Qty</th>
              <th style="padding:9px;text-align:right">Rate</th>
              <th style="padding:9px;text-align:right">Amount</th>
            </tr>
          </thead>
          <tbody>${renderBillRows(order)}</tbody>
        </table>
        <div style="margin-top:15px;margin-left:auto;max-width:280px;border:1px solid #e2e8f0;border-radius:16px;background:#f8fafc;padding:13px;font-size:12px">
          <p style="display:flex;justify-content:space-between;margin:0;color:#475569"><span>Subtotal</span><strong>${formatMoney(subtotal)}</strong></p>
          ${discount > 0 ? `<p style="display:flex;justify-content:space-between;margin:8px 0 0;color:#15803d"><span>Coupon Discount</span><strong>- ${formatMoney(discount)}</strong></p>` : ""}
        </div>
        <div style="margin-top:15px;border-radius:18px;background:#071f33;color:#ffffff;padding:15px;text-align:right">
          <span style="display:block;color:#cbd5e1;font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.12em">Grand Total</span>
          <strong style="font-size:23px">${formatMoney(amount)}</strong>
        </div>
        <div style="margin-top:16px;border-radius:16px;background:#eff6ff;padding:14px;color:#1d4ed8;font-size:13px">
          <strong>Thank you!</strong>
          <p style="margin:5px 0 0;line-height:1.5">Keep this email as your online bill reference. For help, share your Bill ID with our BuyyTech team.</p>
        </div>
      `,
    }),
  });
};
