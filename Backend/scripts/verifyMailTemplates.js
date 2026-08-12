import nodemailer from "nodemailer";

const sentMessages = [];

process.env.SMTP_HOST = "mock.local";
process.env.SMTP_USER = "mock@example.com";
process.env.SMTP_PASS = "mock-password";

nodemailer.createTransport = () => ({
  sendMail: async (message) => {
    sentMessages.push(message);
    return { rejected: [] };
  },
});

const mail = await import("../src/utils/mail/mailer.js");
const customerEmail = "customer@example.com";
const adminEmail = "admin@example.com";
const order = {
  _id: "order-1",
  orderCode: "BUYY-1001",
  customer: "Venkatesh",
  email: customerEmail,
  phone: "9876543210",
  address: "Chennai",
  product: "Wireless Headphones",
  amount: 2500,
  paymentMethod: "Online",
  paymentStatus: "Paid",
  status: "Delivered",
  date: "2026-08-06",
  time: "10:00 AM",
  items: [{ name: "Wireless Headphones", quantity: 1, price: 2500, total: 2500 }],
};

await mail.sendOtpMail({
  to: customerEmail,
  name: "Venkatesh",
  otp: "123456",
  purpose: "register",
});
await mail.sendDeliveryOtpMail({
  to: customerEmail,
  name: "Venkatesh",
  otp: "654321",
  orderCode: order.orderCode,
});
await mail.sendWelcomeMail({ to: customerEmail, name: "Venkatesh" });
await mail.sendOrderConfirmationMail({ to: customerEmail, order });
await mail.sendOrderNotificationMail({ to: adminEmail, order });
await mail.sendReviewNotificationMail({
  to: adminEmail,
  product: { name: "Wireless Headphones", productCode: "SS-1" },
  review: {
    name: "Venkatesh",
    email: customerEmail,
    rating: 5,
    comment: "Excellent",
    images: [],
  },
});
await mail.sendOrderStatusMail({
  to: customerEmail,
  order,
  previousStatus: "Packed",
});
await mail.sendOrderBillMail({ to: customerEmail, order });
await mail.sendMail({
  to: customerEmail,
  subject: "Generic update",
  text: "Personal update",
});

const checks = {
  count: sentMessages.length,
  allBranded: sentMessages.every((message) =>
    message.html.includes('data-svfs-mail-shell="true"')
  ),
  allHaveLogo: sentMessages.every((message) =>
    message.html.includes("cid:buyytech-brand-logo")
  ),
  allHaveFooter: sentMessages.every((message) =>
    message.html.includes("Warm regards")
  ),
  allHaveAttachment: sentMessages.every((message) =>
    message.attachments?.some((attachment) => attachment.cid === "buyytech-brand-logo")
  ),
};

console.log(JSON.stringify(checks, null, 2));

if (
  checks.count !== 9 ||
  !checks.allBranded ||
  !checks.allHaveLogo ||
  !checks.allHaveFooter ||
  !checks.allHaveAttachment
) {
  process.exitCode = 1;
}
