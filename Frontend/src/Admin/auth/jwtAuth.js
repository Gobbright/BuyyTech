import { API_BASE_URL } from "../../utils/api";

const TOKEN_KEY = "buyytech_admin_jwt";

const normalizeAdminRole = (role = "") => String(role || "").replace(/_/g, "-");

export const hasAdminAccess = (user, permission) =>
  normalizeAdminRole(user?.role) === "main-admin" || Boolean(user?.permissions?.includes(permission));

export const getAdminStartPath = (user) => {
  const role = normalizeAdminRole(user?.role);
  const startPath = String(user?.startPath || "").trim();

  if (role === "main-admin") return "/admin/dashboard";
  if (startPath.startsWith("/admin/")) return startPath;
  if (startPath && startPath !== "/admin") return `/admin/${startPath.replace(/^\/+/, "")}`;
  if (user?.permissions?.includes("delivery")) return "/admin/delivery/dashboard";
  if (user?.permissions?.includes("orders")) return "/admin/orders";
  if (user?.permissions?.includes("users")) return "/admin/users";
  return "/admin/dashboard";
};

export const getAdminRelativeStartPath = (user) =>
  getAdminStartPath(user).replace(/^\/admin\/?/, "") || "dashboard";

const readJwt = (token) => {
  try {
    const [, payload] = token.split(".");
    const base64 = payload.replace(/-/g, "+").replace(/_/g, "/");
    const paddedBase64 = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), "=");
    const parsed = JSON.parse(atob(paddedBase64));
    if (!parsed.exp || parsed.exp * 1000 <= Date.now()) return null;
    return parsed;
  } catch {
    return null;
  }
};

const jsonRequest = async (path, options = {}) => {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers: { "Content-Type": "application/json", ...options.headers },
  });
  const result = await response.json();
  if (!response.ok) throw new Error(result.message || "Admin request failed.");
  return result;
};

export const fetchDemoAdmins = async () => {
  const result = await jsonRequest("/auth/demo-admins");
  return result.data || [];
};

export const loginAdmin = async ({ email, password, loginType = "admin" }) => {
  try {
    const result = await jsonRequest("/auth/admin/login", {
      method: "POST",
      body: JSON.stringify({ email, password, loginType }),
    });
    localStorage.setItem(TOKEN_KEY, result.token);
    return { ok: true, token: result.token, user: result.user };
  } catch (error) {
    return { ok: false, token: "", message: error.message };
  }
};

export const quickLoginDeliveryPartner = async () => {
  try {
    const result = await jsonRequest("/auth/admin/delivery-quick-login", {
      method: "POST",
    });
    localStorage.setItem(TOKEN_KEY, result.token);
    return { ok: true, token: result.token, user: result.user };
  } catch (error) {
    return { ok: false, token: "", message: error.message };
  }
};

export const getAdminSession = () => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (!token) return null;
  const payload = readJwt(token);
  const validAdmin = payload?.role && payload.role !== "customer" && Array.isArray(payload.permissions);
  if (!validAdmin) {
    localStorage.removeItem(TOKEN_KEY);
    return null;
  }
  return { token, user: payload };
};

export const updateAdminProfile = async (profile) => {
  const session = getAdminSession();
  if (!session) throw new Error("Session expired. Login again.");
  const result = await jsonRequest("/auth/admin/me", {
    method: "PUT",
    headers: { Authorization: `Bearer ${session.token}` },
    body: JSON.stringify({ name: profile.name, email: profile.email }),
  });
  localStorage.setItem(TOKEN_KEY, result.token);
  return { token: result.token, user: result.user };
};

export const logoutAdmin = () => localStorage.removeItem(TOKEN_KEY);


