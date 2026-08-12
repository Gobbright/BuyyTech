import mongoose from "mongoose";

const marketingMessageSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 120 },
    message: { type: String, required: true, trim: true, maxlength: 500 },
    type: { type: String, enum: ["account", "offer", "product"], default: "offer" },
    link: { type: String, trim: true, maxlength: 200, default: "/account/notifications" },
    image: { type: String, trim: true, maxlength: 500, default: "" },
    imageName: { type: String, trim: true, maxlength: 180, default: "" },
    showOnWebsite: { type: Boolean, default: false, index: true },
    status: { type: String, enum: ["Active", "Inactive"], default: "Active", index: true },
    expiresAt: { type: Date, default: null, index: true },
    publishedAt: { type: Date, default: null },
    audience: { type: String, enum: ["all", "selected"], default: "all" },
    recipientCount: { type: Number, min: 0, default: 0 },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "AdminUser", required: true },
    createdByName: { type: String, trim: true, maxlength: 120, default: "Admin" },
  },
  { timestamps: true }
);

const MarketingMessage = mongoose.models.MarketingMessage || mongoose.model("MarketingMessage", marketingMessageSchema);

export default MarketingMessage;
