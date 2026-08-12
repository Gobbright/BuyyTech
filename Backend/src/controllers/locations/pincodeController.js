import asyncHandler from "../../middleware/asyncHandler.js";

const PINCODE_API_BASE_URL = String(
  process.env.PINCODE_API_BASE_URL || "https://api.postalpincode.in/pincode"
).replace(/\/+$/, "");
const CACHE_TTL_MS = 24 * 60 * 60 * 1000;
const lookupCache = new Map();

const serviceError = (message, statusCode = 502) =>
  Object.assign(new Error(message), { statusCode });

const cleanText = (value, maxLength = 120) =>
  String(value || "").trim().slice(0, maxLength);

const normalizedArea = (postOffice = {}) => ({
  name: cleanText(postOffice.Name),
  branchType: cleanText(postOffice.BranchType),
  deliveryStatus: cleanText(postOffice.DeliveryStatus),
});

export const getPincodeLocation = asyncHandler(async (req, res) => {
  const pincode = String(req.params.pincode || "").replace(/\D/g, "");
  if (!/^[1-9]\d{5}$/.test(pincode)) {
    throw serviceError("Enter a valid 6-digit Indian pincode.", 400);
  }

  const cached = lookupCache.get(pincode);
  if (cached && cached.expiresAt > Date.now()) {
    res.json({ success: true, data: cached.data, source: "cache" });
    return;
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 6000);
  let response;

  try {
    response = await fetch(`${PINCODE_API_BASE_URL}/${encodeURIComponent(pincode)}`, {
      signal: controller.signal,
      headers: { Accept: "application/json" },
    });
  } catch (error) {
    if (error.name === "AbortError") {
      throw serviceError("Pincode lookup timed out. Enter the area details manually.");
    }
    throw serviceError("Pincode lookup is temporarily unavailable. Enter the area details manually.");
  } finally {
    clearTimeout(timeout);
  }

  if (!response.ok) {
    throw serviceError("Pincode service could not verify this location.");
  }

  const payload = await response.json().catch(() => []);
  const result = Array.isArray(payload) ? payload[0] : null;
  const postOffices = Array.isArray(result?.PostOffice) ? result.PostOffice : [];

  if (result?.Status !== "Success" || !postOffices.length) {
    throw serviceError("No delivery area was found for this pincode.", 404);
  }

  const first = postOffices[0];
  const areas = [
    ...new Map(
      postOffices
        .map(normalizedArea)
        .filter((area) => area.name)
        .map((area) => [area.name.toLowerCase(), area])
    ).values(),
  ];
  const data = {
    pincode,
    district: cleanText(first.District),
    state: cleanText(first.State),
    country: cleanText(first.Country || "India"),
    areas,
  };

  lookupCache.set(pincode, { data, expiresAt: Date.now() + CACHE_TTL_MS });
  res.json({ success: true, data, source: "postal-service" });
});
