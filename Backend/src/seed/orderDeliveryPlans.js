import Order from "../models/orders/Order.js";
import { calculateDeliveryPlan, deriveDeliveryStatus } from "../utils/orders/deliveryPlan.js";

export const normalizeOrderDeliveryPlans = async () => {
  const orders = await Order.find({
    $or: [
      { deliveryDays: { $exists: false } },
      { estimatedDeliveryAt: null },
      { deliveryStatus: { $exists: false } },
    ],
  }).lean();

  if (!orders.length) return;

  await Order.bulkWrite(
    orders.map((order) => {
      const plan = calculateDeliveryPlan(order.deliveryState, order.address, order.createdAt);
      return {
        updateOne: {
          filter: { _id: order._id },
          update: {
            $set: {
              deliveryDays: plan.deliveryDays,
              estimatedDeliveryAt: plan.estimatedDeliveryAt,
              deliveryStatus: deriveDeliveryStatus(order),
            },
          },
        },
      };
    })
  );
};
