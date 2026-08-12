import asyncHandler from "../../middleware/asyncHandler.js";
import VideoCall from "../../models/video-calls/VideoCall.js";

export const getVideoCalls = asyncHandler(async (req, res) => {
  const videoCalls = await VideoCall.find().sort({ createdAt: -1 }).lean();
  res.json({ success: true, data: videoCalls });
});

const cleanText = (value, maxLength) => String(value || "").trim().slice(0, maxLength);
const normalizePhone = (value) => {
  const digits = String(value || "").replace(/\D/g, "");
  return digits.length > 10 ? digits.slice(-10) : digits;
};

const validatedVideoCall = (body = {}) => {
  const data = {
    name: cleanText(body.name, 120),
    phone: normalizePhone(body.phone),
    category: cleanText(body.category, 120),
    date: cleanText(body.date, 10),
    time: cleanText(body.time, 30),
    callType: cleanText(body.callType, 80) || "WhatsApp Video",
  };

  if (data.name.length < 2) {
    const error = new Error("Enter a valid customer name.");
    error.statusCode = 400;
    throw error;
  }
  if (!/^[6-9]\d{9}$/.test(data.phone)) {
    const error = new Error("Enter a valid 10-digit Indian mobile number.");
    error.statusCode = 400;
    throw error;
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(data.date) || Number.isNaN(Date.parse(data.date + "T00:00:00"))) {
    const error = new Error("Select a valid appointment date.");
    error.statusCode = 400;
    throw error;
  }
  if (!data.time) {
    const error = new Error("Select an appointment time.");
    error.statusCode = 400;
    throw error;
  }

  return data;
};

export const createVideoCall = asyncHandler(async (req, res) => {
  const data = validatedVideoCall(req.body);
  const videoCall = await VideoCall.create({
    ...data,
    user: req.user?._id || null,
    email: req.user?.email || "",
    status: "Requested",
    statusHistory: [{ status: "Requested", changedBy: req.user?.name || data.name || "Customer" }],
  });
  res.status(201).json({ success: true, data: videoCall });
});

export const getMyVideoCalls = asyncHandler(async (req, res) => {
  const identities = [{ user: req.user._id }];
  const phone = normalizePhone(req.user.phone);
  if (phone) identities.push({ phone });

  const videoCalls = await VideoCall.find({ $or: identities })
    .sort({ createdAt: -1 })
    .lean();

  res.json({ success: true, data: videoCalls });
});

export const updateVideoCall = asyncHandler(async (req, res) => {
  const videoCall = await VideoCall.findById(req.params.id);
  if (!videoCall) {
    res.status(404);
    throw new Error("Video call not found");
  }

  const data = validatedVideoCall({ ...videoCall.toObject(), ...req.body });
  const currentStatus = videoCall.status === "Pending" ? "Requested" : videoCall.status;
  const requestedStatus = req.body.status === undefined ? currentStatus : cleanText(req.body.status, 20);
  const status = requestedStatus === "Pending" ? "Requested" : requestedStatus;
  if (!["Requested", "Scheduled", "Completed"].includes(status)) {
    throw Object.assign(new Error("Video call status is invalid."), { statusCode: 400 });
  }
  const allowedTransitions = {
    Requested: ["Requested", "Scheduled"],
    Scheduled: ["Scheduled", "Completed"],
    Completed: ["Completed"],
  };
  if (!allowedTransitions[currentStatus]?.includes(status)) {
    throw Object.assign(
      new Error(`Video call must follow the ${currentStatus} workflow before ${status}.`),
      { statusCode: 400 }
    );
  }
  const adminNotes = req.body.adminNotes === undefined
    ? videoCall.adminNotes
    : cleanText(req.body.adminNotes, 1000);
  const now = new Date();
  const statusChanged = status !== currentStatus;

  Object.assign(videoCall, data, {
    status,
    adminNotes,
    lastUpdatedBy: req.admin?._id || null,
  });
  if (status === "Scheduled" && statusChanged) videoCall.scheduledAt = now;
  if (status === "Completed" && statusChanged) videoCall.completedAt = now;
  if (req.body.adminNotes !== undefined) videoCall.adminNotesUpdatedAt = now;
  if (statusChanged) {
    videoCall.statusHistory.push({
      status,
      changedAt: now,
      changedBy: req.admin?.name || "Admin",
    });
  }
  await videoCall.save();

  res.json({ success: true, data: videoCall });
});

export const deleteVideoCall = asyncHandler(async (req, res) => {
  const videoCall = await VideoCall.findByIdAndDelete(req.params.id);

  if (!videoCall) {
    res.status(404);
    throw new Error("Video call not found");
  }

  res.json({ success: true, data: videoCall });
});
