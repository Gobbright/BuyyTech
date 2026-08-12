import User from "../../models/auth/User.js";

const clean = (value, maxLength) => String(value || "").trim().slice(0, maxLength);

export const addCustomerNotification = async ({ userId, title, message, type = "account", link = "/account" }) => {
  if (!userId || !title || !message) return;

  await User.updateOne(
    { _id: userId },
    {
      $push: {
        notifications: {
          $each: [{
            title: clean(title, 120),
            message: clean(message, 500),
            type,
            link: clean(link, 200) || "/account",
            read: false,
            createdAt: new Date(),
          }],
          $slice: -100,
        },
      },
    }
  );
};
