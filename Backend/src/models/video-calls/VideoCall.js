import mongoose from "mongoose";

const statusHistorySchema = new mongoose.Schema(
  {
    status: {
      type: String,
      enum: ["Requested", "Scheduled", "Completed"],
      required: true,
    },
    changedAt: { type: Date, default: Date.now },
    changedBy: { type: String, trim: true, default: "Customer" },
  },
  { _id: false }
);

const videoCallSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
      index: true,
    },
    email: {
      type: String,
      trim: true,
      lowercase: true,
      default: "",
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    phone: {
      type: String,
      required: true,
      trim: true,
    },
    category: {
      type: String,
      trim: true,
      default: "",
    },
    date: {
      type: String,
      required: true,
      trim: true,
    },
    time: {
      type: String,
      required: true,
      trim: true,
    },
    callType: {
      type: String,
      trim: true,
      default: "WhatsApp Video",
    },
    status: {
      type: String,
      enum: ["Requested", "Pending", "Scheduled", "Completed"],
      default: "Requested",
    },
    adminNotes: {
      type: String,
      trim: true,
      maxlength: 1000,
      default: "",
    },
    scheduledAt: { type: Date, default: null },
    completedAt: { type: Date, default: null },
    adminNotesUpdatedAt: { type: Date, default: null },
    lastUpdatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "AdminUser",
      default: null,
    },
    statusHistory: {
      type: [statusHistorySchema],
      default: [],
    },
  },
  { timestamps: true }
);

videoCallSchema.index({ user: 1, createdAt: -1 });
videoCallSchema.index({ phone: 1, createdAt: -1 });

const VideoCall = mongoose.model("VideoCall", videoCallSchema);

export default VideoCall;
