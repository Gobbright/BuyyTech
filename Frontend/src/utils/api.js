const ADMIN_TOKEN_KEY = "buyytech_admin_jwt";

export const API_BASE_URL = (import.meta.env.VITE_API_URL || "/api").replace(/\/$/, "");

const ASSET_BASE_URL = API_BASE_URL.replace(/\/api$/, "");

const adminToken = () => {
  try {
    return window.localStorage.getItem(ADMIN_TOKEN_KEY) || "";
  } catch {
    return "";
  }
};

const isFormData = (value) => typeof FormData !== "undefined" && value instanceof FormData;

export const assetUrl = (path = "") => {
  if (!path) return "";
  if (/^(https?:)?\/\//i.test(path) || path.startsWith("blob:") || path.startsWith("data:")) return path;
  return `${ASSET_BASE_URL}${path.startsWith("/") ? "" : "/"}${path}`;
};

export const apiRequest = async (path, options = {}) => {
  const body = options.body;
  const token = adminToken();
  const headers = {
    ...(isFormData(body) ? {} : { "Content-Type": "application/json" }),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers,
    ...(body && !isFormData(body) && typeof body !== "string" ? { body: JSON.stringify(body) } : { body }),
  });

  const contentType = response.headers.get("content-type") || "";
  const result = contentType.includes("application/json") ? await response.json() : await response.text();

  if (!response.ok) {
    const message = typeof result === "string" ? result : result?.message;
    throw new Error(message || `Request failed (${response.status})`);
  }

  return result;
};

const fileNameFromPath = (value = "") => {
  const cleanValue = String(value || "").split(/[?#]/)[0];
  return cleanValue.split(/[\\/]/).filter(Boolean).pop() || "Product image";
};

export const productImageNameAt = (product = {}, index = 0) => {
  const images = [product.image, ...(product.images || [])].filter(Boolean);
  return fileNameFromPath(images[index] || product.imageName || product.name);
};

export const productImageAlt = (product = {}) => product.name || product.title || "Product image";

export const handleProductImageError = (event) => {
  event.currentTarget.style.display = "none";
};
