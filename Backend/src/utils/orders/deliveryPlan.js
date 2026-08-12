const tamilNaduPlaces = [
  "tamil nadu",
  "tamilnadu",
  "chennai",
  "madurai",
  "trichy",
  "tiruchirappalli",
  "coimbatore",
  "salem",
  "tirunelveli",
  "erode",
  "vellore",
  "thanjavur",
  "dindigul",
  "karur",
  "hosur",
  "kanchipuram",
  "tiruppur",
];

const isTamilNaduDelivery = (state, address) => {
  const normalizedState = String(state || "").trim().toLowerCase();
  if (normalizedState) return normalizedState === "tamil nadu" || normalizedState === "tamilnadu";
  const normalizedAddress = String(address || "").trim().toLowerCase();
  return tamilNaduPlaces.some((place) => normalizedAddress.includes(place));
};

export const calculateDeliveryPlan = (state, address, from = new Date()) => {
  const deliveryDays = isTamilNaduDelivery(state, address) ? 10 : 14;
  const estimatedDeliveryAt = new Date(from || Date.now());
  estimatedDeliveryAt.setDate(estimatedDeliveryAt.getDate() + deliveryDays);
  return { deliveryDays, estimatedDeliveryAt };
};

export const deriveDeliveryStatus = (order) => {
  if (order.deliveryStatus) return order.deliveryStatus;
  if (order.status === "Delivered") return "Delivered";
  if (order.status === "Shipped" || order.status === "Packed") return "Ready for Delivery";
  if (order.status === "Confirmed") return "Awaiting Shipment";
  if (order.status === "Cancelled") return "Cancelled";
  return "Awaiting Confirmation";
};
