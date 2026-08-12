import asyncHandler from "../../middleware/asyncHandler.js";
import Enquiry from "../../models/enquiries/Enquiry.js";

const badRequest = (message) => Object.assign(new Error(message), { statusCode: 400 });
const cleanText = (value, maxLength) => String(value || "").trim().slice(0, maxLength);
const normalizePhone = (value) => {
  const digits = String(value || "").replace(/\D/g, "");
  return digits.length > 10 ? digits.slice(-10) : digits;
};

export const createEnquiry = asyncHandler(async (req, res) => {
  const name = cleanText(req.body.name, 120);
  const phone = normalizePhone(req.body.phone);
  const email = cleanText(req.body.email, 160).toLowerCase();

  if (name.length < 2) throw badRequest("Enter a valid customer name.");
  if (!/^[6-9]\d{9}$/.test(phone)) throw badRequest("Enter a valid 10-digit Indian mobile number.");
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw badRequest("Enter a valid email address.");

  const enquiry = await Enquiry.create({
    name,
    phone,
    email,
    category: cleanText(req.body.category, 120),
    message: cleanText(req.body.message, 1000),
    status: "New",
  });
  res.status(201).json({ success: true, data: enquiry });
});

export const getEnquiries = asyncHandler(async (req, res) => {
  const enquiries = await Enquiry.find().sort({ createdAt: -1 }).lean();
  res.json({ success: true, data: enquiries });
});

export const updateEnquiryStatus = asyncHandler(async (req, res) => {
  const status = cleanText(req.body.status, 20);
  if (!["New", "Contacted", "Closed"].includes(status)) throw badRequest("Enquiry status is invalid.");

  const enquiry = await Enquiry.findByIdAndUpdate(
    req.params.id,
    { status },
    { new: true, runValidators: true },
  );
  if (!enquiry) {
    res.status(404);
    throw new Error("Enquiry not found");
  }

  res.json({ success: true, data: enquiry });
});

export const deleteEnquiry = asyncHandler(async (req, res) => {
  const enquiry = await Enquiry.findByIdAndDelete(req.params.id);

  if (!enquiry) {
    res.status(404);
    throw new Error("Enquiry not found");
  }

  res.json({ success: true, data: enquiry });
});
