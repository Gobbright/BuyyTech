import { demoAdminUsers } from "../../data/auth/demoAdminUsers.js";
import AdminUser from "../../models/auth/AdminUser.js";
import { hashPassword, verifyPassword } from "../../utils/auth/password.js";

export const seedAdminUsers = async () => {
  const configuredDeliveryPartner = process.env.DELIVERY_PARTNER_EMAIL && process.env.DELIVERY_PARTNER_PASSWORD
    ? {
        email: process.env.DELIVERY_PARTNER_EMAIL.trim().toLowerCase(),
        password: process.env.DELIVERY_PARTNER_PASSWORD,
        name: process.env.DELIVERY_PARTNER_NAME?.trim() || "Delivery Partner",
        role: "delivery_partner",
        access: ["delivery"],
        jwtAuth: true,
        status: 1,
        syncPassword: true,
      }
    : null;
  const includeDemoAdmins = process.env.NODE_ENV !== "production" || process.env.SEED_DEMO_ADMINS === "true";
  const adminUsers = includeDemoAdmins
    ? demoAdminUsers.map((adminUser) => ({ ...adminUser, syncPassword: true }))
    : [];

  if (configuredDeliveryPartner && !adminUsers.some((user) => user.email === configuredDeliveryPartner.email)) {
    adminUsers.push(configuredDeliveryPartner);
  }

  if (!adminUsers.length) return;

  await Promise.all(
    adminUsers.map(async (adminUser) => {
      const existingUser = await AdminUser.findOne({ email: adminUser.email });

      if (existingUser) {
        existingUser.name = adminUser.name;
        existingUser.role = adminUser.role;
        existingUser.access = adminUser.access;
        existingUser.jwtAuth = adminUser.jwtAuth;
        existingUser.status = adminUser.status;
        if (adminUser.syncPassword && !verifyPassword(adminUser.password, existingUser.password)) {
          existingUser.password = hashPassword(adminUser.password);
        } else if (!existingUser.password.includes(":")) {
          existingUser.password = hashPassword(existingUser.password);
        }
        await existingUser.save();
        return;
      }

      await AdminUser.create({
        ...adminUser,
        password: hashPassword(adminUser.password),
      });
    })
  );
};
