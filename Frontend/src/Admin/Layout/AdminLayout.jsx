import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Bell,
  Check,
  ChevronDown,
  ExternalLink,
  FolderTree,
  Home,
  Menu,
  MessageSquareText,
  PackagePlus,
  ShoppingCart,
  Truck,
  UserRound,
  X,
} from "lucide-react";
import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import { hasAdminAccess, updateAdminProfile } from "../auth/jwtAuth";
import AdminNav from "../Nav/AdminNav";
import { useAdminToast } from "../components/useAdminToast";
import { apiRequest } from "../../utils/api";
import adminLogo from "../../assets/buyytech-logo.svg";

const playOrderSound = () => {
  try {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    const audioContext = new AudioContext();
    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();

    oscillator.type = "sine";
    oscillator.frequency.setValueAtTime(880, audioContext.currentTime);
    oscillator.frequency.setValueAtTime(660, audioContext.currentTime + 0.12);
    gain.gain.setValueAtTime(0.0001, audioContext.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.18, audioContext.currentTime + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, audioContext.currentTime + 0.35);
    oscillator.connect(gain);
    gain.connect(audioContext.destination);
    oscillator.start();
    oscillator.stop(audioContext.currentTime + 0.38);
  } catch (error) {
    console.warn("Order notification sound blocked", error);
  }
};

const mobileLinkClass = ({ isActive }) =>
  `flex min-w-0 flex-1 flex-col items-center justify-center gap-1 rounded-lg px-2 py-2 text-[11px] font-extrabold transition ${
    isActive ? "bg-[#eef4ff] text-[#2f5bea]" : "text-slate-500 hover:bg-slate-50 hover:text-slate-900"
  }`;

const allNotificationKeys = [
  "orders",
  "returns",
  "payments",
  "reviews",
  "users",
  "videoCalls",
  "enquiries",
  "delivery",
];

const notificationKeysForPath = (pathname) => {
  if (pathname.startsWith("/admin/returns")) return ["returns"];
  if (pathname.startsWith("/admin/orders")) return ["orders"];
  if (pathname.startsWith("/admin/payments")) return ["payments"];
  if (pathname.startsWith("/admin/reviews")) return ["reviews"];
  if (pathname.startsWith("/admin/users")) return ["users"];
  if (pathname.startsWith("/admin/video-calls")) return ["videoCalls"];
  if (pathname.startsWith("/admin/enquiries")) return ["enquiries"];
  if (pathname.startsWith("/admin/delivery")) return ["delivery"];
  return [];
};

export default function AdminLayout({ onLogout, onUserUpdate = () => {}, user }) {
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [profileForm, setProfileForm] = useState({
    name: user?.name || "",
    email: user?.email || "",
    label: user?.label || "",
  });
  const setProfileMessage = useAdminToast();
  const [notifications, setNotifications] = useState([]);
  const [notificationOverview, setNotificationOverview] = useState({ total: 0, counts: {}, items: [] });
  const [orderToast, setOrderToast] = useState(null);
  const latestOrderIdRef = useRef("");
  const initializedOrdersRef = useRef(false);

  const isAdminPanel = hasAdminAccess(user, "orders");
  const canViewDashboard = hasAdminAccess(user, "dashboard");
  const canViewOrders = hasAdminAccess(user, "orders");
  const canViewProducts = hasAdminAccess(user, "products") || hasAdminAccess(user, "product-add");
  const canViewReviews = hasAdminAccess(user, "reviews");
  const canViewCategory = hasAdminAccess(user, "category");
  const canViewDelivery = hasAdminAccess(user, "delivery");
  const notificationCounts = useMemo(() => ({
    ...(notificationOverview.counts || {}),
    total: Number(notificationOverview.total || 0),
  }), [notificationOverview]);
  const visibleNotifications = useMemo(
    () => [...(notificationOverview.items || []), ...notifications].slice(0, 12),
    [notificationOverview.items, notifications],
  );

  const loadNotificationCounts = useCallback(async () => {
    try {
      const result = await apiRequest("/admin-tools/notification-counts");
      const data = result.data && !Array.isArray(result.data) ? result.data : {};
      setNotificationOverview({
        total: Number(data.total || 0),
        counts: data.counts || {},
        items: Array.isArray(data.items) ? data.items : [],
      });
    } catch (error) {
      if (error?.status !== 401 && error?.status !== 403) {
        console.warn("Admin notification count polling paused", error);
      }
    }
  }, []);

  const hideNotificationKeys = useCallback((keys) => {
    setNotificationOverview((current) => {
      const counts = { ...(current.counts || {}) };
      keys.forEach((key) => {
        counts[key] = 0;
      });
      if (keys.includes("payments")) {
        counts.paymentPending = 0;
        counts.paymentFailed = 0;
        counts.payments = 0;
      }
      const total = Number(counts.orders || 0)
        + Number(counts.returns || 0)
        + Number(counts.paymentPending || 0)
        + Number(counts.paymentFailed || 0)
        + Number(counts.reviews || 0)
        + Number(counts.users || 0)
        + Number(counts.videoCalls || 0)
        + Number(counts.enquiries || 0)
        + Number(counts.delivery || 0);
      return {
        ...current,
        total,
        counts,
        items: (current.items || []).filter((item) => !keys.includes(item.key)),
      };
    });
  }, []);

  const markNotificationsRead = useCallback(async (keys, markAll = false) => {
    const selectedKeys = markAll ? allNotificationKeys : [...new Set(keys)];
    if (!selectedKeys.length) return;

    hideNotificationKeys(selectedKeys);
    try {
      await apiRequest("/admin-tools/notification-counts/read", {
        method: "PATCH",
        body: JSON.stringify(markAll ? { all: true } : { keys: selectedKeys }),
      });
    } catch (error) {
      if (error?.status !== 401 && error?.status !== 403) {
        console.warn("Admin notification read state could not be saved", error);
      }
      void loadNotificationCounts();
    }
  }, [hideNotificationKeys, loadNotificationCounts]);

  const mobileNavItems = useMemo(() => {
    const items = [];
    if (canViewDashboard) items.push({ label: "Home", path: "/admin/dashboard", icon: Home, count: notificationCounts.total });
    if (canViewOrders) items.push({ label: "Orders", path: "/admin/orders", icon: ShoppingCart, count: notificationCounts.orders });
    if (canViewProducts) items.push({ label: "Product", path: "/admin/products", icon: PackagePlus });
    if (canViewReviews && items.length < 4) items.push({ label: "Reviews", path: "/admin/reviews", icon: MessageSquareText, count: notificationCounts.reviews });
    if (canViewCategory && items.length < 4) items.push({ label: "Category", path: "/admin/category", icon: FolderTree });
    if (canViewDelivery && items.length < 4) items.push({ label: "Delivery", path: "/admin/delivery/dashboard", icon: Truck, count: notificationCounts.delivery });
    return items.slice(0, 4);
  }, [canViewCategory, canViewDashboard, canViewDelivery, canViewOrders, canViewProducts, canViewReviews, notificationCounts]);

  useEffect(() => {
    void Promise.resolve().then(loadNotificationCounts);
    const intervalId = window.setInterval(loadNotificationCounts, 15000);
    return () => window.clearInterval(intervalId);
  }, [loadNotificationCounts]);

  useEffect(() => {
    const keys = notificationKeysForPath(location.pathname);
    if (keys.length) {
      void Promise.resolve().then(() => markNotificationsRead(keys));
    }
  }, [location.pathname, markNotificationsRead]);

  useEffect(() => {
    const loadOrderNotifications = async () => {
      try {
        const result = await apiRequest(isAdminPanel ? "/orders" : "/orders/delivery?view=all");
        const latestOrder = result.data?.[0];

        if (!latestOrder) return;

        const latestOrderId = latestOrder.orderCode || latestOrder._id || latestOrder.id;
        const nextNotifications = result.data.slice(0, 6).map((order) => ({
          title: `Order ${order.status}`,
          detail: `${order.orderCode || order._id || order.id} - ${order.customer} - Rs. ${Number(order.amount || 0).toLocaleString("en-IN")}`,
        }));

        setNotifications(nextNotifications);

        if (!initializedOrdersRef.current) {
          initializedOrdersRef.current = true;
          latestOrderIdRef.current = latestOrderId;
          return;
        }

        if (latestOrderId && latestOrderId !== latestOrderIdRef.current) {
          latestOrderIdRef.current = latestOrderId;
          const toast = {
            title: "New order received",
            detail: `${latestOrder.orderCode || latestOrder._id} - ${latestOrder.customer} - Rs. ${Number(latestOrder.amount || 0).toLocaleString("en-IN")}`,
          };
          setOrderToast(toast);
          setNotifications((current) => [toast, ...current].slice(0, 8));
          playOrderSound();
          window.setTimeout(() => setOrderToast(null), 6500);
        }
      } catch (error) {
        if (error?.status !== 401 && error?.status !== 403) {
          console.warn("Admin order notification polling paused", error);
        }
      }
    };

    loadOrderNotifications();
    const intervalId = window.setInterval(loadOrderNotifications, 10000);
    return () => window.clearInterval(intervalId);
  }, [isAdminPanel]);

  const openProfile = () => {
    setNotificationsOpen(false);
    setProfileForm({
      name: user?.name || "",
      email: user?.email || "",
      label: user?.label || "",
    });
    setProfileMessage("");
    setProfileOpen(true);
  };

  const updateProfileField = (field, value) => {
    setProfileForm((current) => ({ ...current, [field]: value }));
    setProfileMessage("");
  };

  const saveProfile = async () => {
    if (!profileForm.name.trim() || !profileForm.email.trim() || !profileForm.label.trim()) {
      setProfileMessage("Enter the name, email, and label.");
      return;
    }

    try {
      const nextSession = await updateAdminProfile(profileForm);
      onUserUpdate(nextSession);
      setProfileMessage("Admin profile updated successfully.", "success");
      setProfileOpen(false);
    } catch (error) {
      setProfileMessage(error.message || "Admin profile update failed.");
    }
  };

  return (
    <section className="admin-shell admin-shell-v2 h-dvh min-h-0 overflow-hidden text-slate-950">
      <div className="grid h-full lg:grid-cols-[280px_minmax(0,1fr)] 2xl:grid-cols-[304px_minmax(0,1fr)]">
        <div className="hidden h-screen lg:block">
          <AdminNav notificationCounts={notificationCounts} onLogout={onLogout} user={user} />
        </div>

        <main className="flex h-dvh min-w-0 flex-col overflow-hidden">
          <header className="admin-topbar sticky top-0 z-30 shrink-0 border-b border-slate-200 bg-white/95 px-3 py-2.5 backdrop-blur-xl md:px-5">
            <div className="flex w-full items-center gap-3">
              <div className="mr-auto flex min-w-0 items-center gap-3">
                <button
                  type="button"
                  onClick={() => setMenuOpen(true)}
                  className="flex h-11 w-11 items-center justify-center rounded-lg bg-[#2563eb] text-white lg:hidden"
                  aria-label="Open admin menu"
                >
                  <Menu size={22} />
                </button>
                <span className="hidden h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white p-1 sm:flex lg:hidden">
                  <img src={adminLogo} alt="BuyyTech" className="h-full w-full object-contain" />
                </span>
                <div className="min-w-0">
                  <p className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-[#2f5bea]">
                    {isAdminPanel ? "Admin Workspace" : "Delivery Workspace"}
                  </p>
                  <h1 className="truncate text-lg font-extrabold text-slate-950 md:text-2xl">
                    {isAdminPanel ? "Dashboard" : "Delivery"}
                  </h1>
                </div>
              </div>

              <div className="ml-auto flex shrink-0 items-center justify-end gap-2">
                <Link
                  to="/"
                  className="hidden h-10 items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 text-xs font-extrabold text-slate-600 transition !no-underline hover:border-[#13b981] hover:bg-[#eef4ff] hover:text-[#2f5bea] sm:flex"
                >
                  <ExternalLink size={16} />
                  Website
                </Link>
                <button
                  type="button"
                  onClick={() => setNotificationsOpen((current) => !current)}
                  className="relative flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition hover:border-[#13b981] hover:bg-[#eef4ff] hover:text-[#2f5bea]"
                  aria-label="Notifications"
                >
                  <Bell size={18} />
                  {notificationCounts.total > 0 && (
                    <span data-testid="admin-notification-total" className="absolute -right-1.5 -top-1.5 inline-flex min-h-5 min-w-5 items-center justify-center rounded-full bg-amber-500 px-1 text-[9px] font-black text-white ring-2 ring-white">
                      {notificationCounts.total > 99 ? "99+" : notificationCounts.total}
                    </span>
                  )}
                </button>
                <button
                  type="button"
                  onClick={openProfile}
                  className="flex h-11 items-center gap-2 rounded-lg bg-[#eef4ff] px-1.5 text-left text-slate-700 transition hover:bg-blue-100 hover:text-[#2f5bea] sm:min-w-44 sm:px-2"
                  aria-label="Open profile"
                >
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-[#2563eb] text-white">
                    <UserRound size={17} />
                  </span>
                  <span className="hidden min-w-0 flex-1 sm:block">
                    <span className="block truncate text-xs font-extrabold text-slate-900">{user?.name || "User"}</span>
                    <span className="mt-0.5 block truncate text-[10px] font-bold text-slate-500">{user?.label || "Administrator"}</span>
                  </span>
                  <ChevronDown size={14} className="hidden shrink-0 text-slate-400 sm:block" />
                </button>
              </div>
            </div>

            {notificationsOpen && (
              <div className="admin-floating-panel absolute right-3 top-[68px] z-40 w-[calc(100vw-1.5rem)] max-w-sm overflow-hidden rounded-lg border border-slate-200 bg-white shadow-2xl md:right-6">
                <div className="flex items-start justify-between gap-3 border-b border-slate-100 px-5 py-4">
                  <div>
                    <h2 className="text-sm font-extrabold text-slate-950">Notifications</h2>
                    <p className="mt-1 text-xs font-bold text-slate-500">Latest admin updates</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => void markNotificationsRead([], true)}
                    disabled={notificationCounts.total <= 0}
                    className="shrink-0 rounded-lg bg-[#eef4ff] px-3 py-2 text-[10px] font-black text-[#2f5bea] transition hover:bg-[#2f5bea] hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Mark all as read
                  </button>
                </div>
                <div className="max-h-80 overflow-y-auto">
                  {visibleNotifications.map((notification) => {
                    const content = (
                      <>
                        <div className="flex items-start justify-between gap-3">
                          <p className="text-sm font-extrabold text-slate-800">{notification.title}</p>
                          {Number(notification.count || 0) > 0 && <span className="inline-flex min-w-6 shrink-0 items-center justify-center rounded-full bg-amber-500 px-2 py-1 text-[10px] font-black text-white">{notification.count > 99 ? "99+" : notification.count}</span>}
                        </div>
                        <p className="mt-1 text-xs font-semibold leading-5 text-slate-500">{notification.detail}</p>
                      </>
                    );
                    return notification.path ? (
                      <Link key={`${notification.title}-${notification.path}`} to={notification.path} onClick={() => setNotificationsOpen(false)} className="block border-b border-slate-100 px-5 py-4 !no-underline transition hover:bg-slate-50 last:border-b-0">{content}</Link>
                    ) : (
                      <div key={`${notification.title}-${notification.detail}`} className="border-b border-slate-100 px-5 py-4 last:border-b-0">{content}</div>
                    );
                  })}
                  {visibleNotifications.length === 0 && <p className="px-5 py-6 text-sm font-bold text-slate-500">No notifications yet.</p>}
                </div>
              </div>
            )}
          </header>

          <div className="admin-content-scroll min-h-0 min-w-0 flex-1 overflow-x-hidden overflow-y-auto px-2.5 py-3 pb-28 sm:px-3 md:px-5 md:py-5 lg:pb-8 xl:px-8 2xl:px-10">
            <Outlet />
          </div>
        </main>
      </div>

      <nav className="admin-mobile-nav fixed inset-x-0 bottom-0 z-40 border-t border-slate-200 bg-white/95 px-2 pb-2 pt-2 backdrop-blur-xl lg:hidden">
        <div className="mx-auto flex max-w-lg items-center gap-1">
          {mobileNavItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink key={item.path} to={item.path} className={({ isActive }) => `relative ${mobileLinkClass({ isActive })}`}>
                <Icon size={20} />
                <span className="truncate">{item.label}</span>
                {Number(item.count || 0) > 0 && <span className="absolute right-2 top-0.5 inline-flex min-w-4 items-center justify-center rounded-full bg-amber-500 px-1 text-[8px] font-black leading-4 text-white">{item.count > 99 ? "99+" : item.count}</span>}
              </NavLink>
            );
          })}
          <button type="button" onClick={() => setMenuOpen(true)} className="flex flex-1 flex-col items-center justify-center gap-1 rounded-lg px-2 py-2 text-[11px] font-extrabold text-slate-500 hover:bg-slate-50 hover:text-slate-900">
            <Menu size={20} />
            More
          </button>
        </div>
      </nav>

      <a
        href="https://buyytech.com/"
        target="_blank"
        rel="noreferrer"
        className="fixed bottom-[78px] right-4 z-30 text-[11px] font-extrabold text-slate-400 !no-underline transition hover:text-[#2f5bea] lg:bottom-3"
      >
        Developed by BuyyTech
      </a>

      {menuOpen && (
        <div data-testid="mobile-admin-menu" className="fixed inset-0 z-[100] bg-slate-950/45 backdrop-blur-sm lg:hidden">
          <div className="flex h-full w-full flex-col border-l border-slate-200 bg-white sm:w-[390px]">
            <div className="flex items-center justify-between border-b border-slate-200 p-4">
              <div className="flex items-center gap-3">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white p-1">
                  <img src={adminLogo} alt="BT" className="h-full w-full object-contain" />
                </span>
                <div>
                  <p className="text-sm font-extrabold text-slate-950">BuyyTech Admin</p>
                  <p className="text-xs font-bold text-slate-500">{user?.name || "Admin"}</p>
                </div>
              </div>
              <button type="button" onClick={() => setMenuOpen(false)} className="flex h-10 w-10 items-center justify-center rounded-lg bg-slate-100 text-slate-700" aria-label="Close admin menu">
                <X size={20} />
              </button>
            </div>
            <div className="min-h-0 flex-1">
              <AdminNav notificationCounts={notificationCounts} onLogout={onLogout} onNavigate={() => setMenuOpen(false)} user={user} compactHeader />
            </div>
          </div>
        </div>
      )}

      {profileOpen && (
        <div className="admin-modal-backdrop fixed inset-0 z-[110] flex items-center justify-center bg-slate-950/50 px-4 py-6">
          <div className="admin-modal-panel w-full max-w-md rounded-lg bg-white p-5">
            <div className="mb-5 flex items-start justify-between gap-4">
              <div>
                <h2 className="text-xl font-extrabold text-slate-950">Edit User Details</h2>
                <p className="mt-1 text-sm font-semibold text-slate-500">Update visible admin profile details.</p>
              </div>
              <button type="button" onClick={() => setProfileOpen(false)} className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-600 transition hover:bg-slate-800 hover:text-white" aria-label="Close profile edit">
                <X size={18} />
              </button>
            </div>

            <form
              onSubmit={(event) => {
                event.preventDefault();
                saveProfile();
              }}
              className="grid gap-4"
            >
              <input value={profileForm.name} onChange={(event) => updateProfileField("name", event.target.value)} className="h-12 rounded-lg border border-slate-200 bg-slate-50 px-4 text-sm font-semibold outline-none focus:border-[#13b981] focus:bg-white" placeholder="Name" />
              <input value={profileForm.email} onChange={(event) => updateProfileField("email", event.target.value)} type="email" className="h-12 rounded-lg border border-slate-200 bg-slate-50 px-4 text-sm font-semibold outline-none focus:border-[#13b981] focus:bg-white" placeholder="Email" />
              <input value={profileForm.label} onChange={(event) => updateProfileField("label", event.target.value)} className="h-12 rounded-lg border border-slate-200 bg-slate-50 px-4 text-sm font-semibold outline-none focus:border-[#13b981] focus:bg-white" placeholder="User Label" />
              <input value={user?.role || ""} readOnly className="h-12 rounded-lg border border-slate-200 bg-slate-100 px-4 text-sm font-semibold text-slate-500 outline-none" placeholder="Role" />
              <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end">
                <button type="button" onClick={() => setProfileOpen(false)} className="h-11 rounded-lg bg-slate-100 px-5 text-sm font-extrabold text-slate-700 transition hover:bg-slate-800 hover:text-white">Cancel</button>
                <button type="submit" className="flex h-11 items-center justify-center gap-2 rounded-lg bg-[#13b981] px-5 text-sm font-extrabold text-white transition hover:bg-[#2f5bea]"><Check size={16} />Update</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {orderToast && (
        <div className="admin-toast-pop fixed bottom-24 right-4 z-[120] w-[calc(100vw-2rem)] max-w-sm rounded-lg border border-[#13b981]/30 bg-white p-4 lg:bottom-5">
          <div className="flex items-start gap-3">
            <span className="mt-1 flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#eef4ff] text-[#2f5bea]"><Bell size={18} /></span>
            <div>
              <p className="text-sm font-extrabold text-slate-950">{orderToast.title}</p>
              <p className="mt-1 text-xs font-semibold leading-5 text-slate-600">{orderToast.detail}</p>
            </div>
            <button type="button" onClick={() => setOrderToast(null)} className="ml-auto flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-600 hover:bg-slate-800 hover:text-white" aria-label="Close order notification">
              <X size={15} />
            </button>
          </div>
        </div>
      )}
    </section>
  );
}




