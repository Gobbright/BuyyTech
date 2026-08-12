import { useEffect, useMemo, useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import {
  BadgeCheck,
  BarChart3,
  Boxes,
  CalendarDays,
  Camera,
  CheckCircle2,
  Clock,
  CreditCard,
  Gamepad2,
  Gauge,
  Headphones,
  HelpCircle,
  Image,
  Laptop,
  List,
  ListChecks,
  Monitor,
  PackageCheck,
  PackageSearch,
  PackageX,
  Send,
  Smartphone,
  Sparkles,
  Store,
  Tags,
  Undo2,
  Video,
  Watch,
  Wifi,
  XCircle,
  ChevronDown,
  ChevronRight,
  ClipboardList,
  FolderTree,
  HardDrive,
  LayoutDashboard,
  LogOut,
  Megaphone,
  TicketPercent,
  MessageSquareText,
  PackagePlus,
  ReceiptText,
  RotateCcw,
  Settings,
  ShoppingCart,
  Truck,
  WalletCards,
  Users,
} from "lucide-react";
import { hasAdminAccess } from "../auth/jwtAuth";
import { apiRequest } from "../../utils/api";
import adminLogo from "../../assets/buyytech-logo.svg";

const orderStatusNav = [
  { status: "Overall", icon: ListChecks, tone: "bg-blue-50 text-blue-600" },
  { status: "Confirmed", icon: BadgeCheck, tone: "bg-emerald-50 text-emerald-600" },
  { status: "Shipped", icon: PackageCheck, tone: "bg-violet-50 text-violet-600" },
  { status: "Delivered", icon: CheckCircle2, tone: "bg-teal-50 text-teal-600" },
  { status: "Cancelled", icon: XCircle, tone: "bg-rose-50 text-rose-600" },
];
const deliveryNav = [
  { label: "Dashboard", path: "/admin/delivery/dashboard", icon: Gauge, tone: "bg-blue-50 text-blue-600" },
  { label: "Today", path: "/admin/delivery/today", icon: CalendarDays, tone: "bg-amber-50 text-amber-600" },
  { label: "All", path: "/admin/delivery/all", icon: List, tone: "bg-cyan-50 text-cyan-600" },
  { label: "Undelivered", path: "/admin/delivery/undelivered", icon: PackageX, tone: "bg-rose-50 text-rose-600" },
  { label: "Returns", path: "/admin/delivery/returns", icon: Undo2, tone: "bg-violet-50 text-violet-600" },
  { label: "Report", path: "/admin/delivery/report", icon: BarChart3, tone: "bg-emerald-50 text-emerald-600" },
];

const categoryIconOptions = [
  { pattern: /laptop|notebook/i, icon: Laptop, tone: "bg-blue-50 text-blue-600" },
  { pattern: /mobile|phone|smartphone/i, icon: Smartphone, tone: "bg-emerald-50 text-emerald-600" },
  { pattern: /monitor|display/i, icon: Monitor, tone: "bg-cyan-50 text-cyan-600" },
  { pattern: /headphone|earphone|audio/i, icon: Headphones, tone: "bg-pink-50 text-pink-600" },
  { pattern: /watch|wearable/i, icon: Watch, tone: "bg-amber-50 text-amber-600" },
  { pattern: /camera/i, icon: Camera, tone: "bg-rose-50 text-rose-600" },
  { pattern: /gaming|game/i, icon: Gamepad2, tone: "bg-fuchsia-50 text-fuchsia-600" },
  { pattern: /accessor/i, icon: PackageSearch, tone: "bg-lime-50 text-lime-700" },
];

const encodePath = (value) => encodeURIComponent(value);

const linkClass = ({ isActive }) =>
  `flex min-h-10 items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13px] font-bold transition ${
    isActive
      ? "bg-[#2563eb] text-white"
      : "text-slate-600 hover:bg-white hover:text-slate-950"
  }`;

const subLinkClass = ({ isActive }) =>
  `flex min-h-10 items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13px] font-bold transition ${
    isActive
      ? "bg-[#eef4ff] text-[#2f5bea] ring-1 ring-[#13b981]/25"
      : "text-slate-500 hover:bg-white hover:text-slate-900"
  }`;

function SubNavIcon({ icon: Icon, tone = "bg-slate-100 text-slate-600" }) {
  return (
    <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-md ${tone}`} aria-hidden="true">
      <Icon size={14} strokeWidth={2.2} />
    </span>
  );
}

function CategorySubIcon({ name }) {
  const option = categoryIconOptions.find(({ pattern }) => pattern.test(name || ""));
  return <SubNavIcon icon={option?.icon || Tags} tone={option?.tone || "bg-sky-50 text-sky-600"} />;
}

const CountBadge = ({ count, name }) => {
  const value = Number(count || 0);
  if (value <= 0) return null;
  return (
    <span data-testid={`admin-nav-count-${name}`} className="admin-nav-count ml-auto inline-flex min-w-5 shrink-0 items-center justify-center rounded-full bg-amber-500 px-1.5 py-0.5 text-[9px] font-black leading-4 text-white">
      {value > 99 ? "99+" : value}
    </span>
  );
};

function NavItem({ children, ...props }) {
  return (
    <NavLink {...props}>
      {children}
      <ChevronRight size={14} className="admin-nav-arrow ml-auto shrink-0" aria-hidden="true" />
    </NavLink>
  );
}

function NavSection({ children }) {
  return (
    <section className="grid gap-1">
      <div className="grid gap-1">{children}</div>
    </section>
  );
}

function NavDropdown({ active, children, count = 0, icon: Icon, id, countName = id, label, onToggle, open }) {
  return (
    <div className="rounded-lg bg-white/55 p-1.5">
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        aria-controls={`${id}-subnav`}
        className={`flex min-h-10 w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-[13px] font-bold transition ${
          active
            ? "bg-[#2563eb] text-white"
            : "text-slate-600 hover:bg-white hover:text-slate-950"
        }`}
      >
        <Icon size={16} />
        <span className="min-w-0 flex-1 truncate">{label}</span>
        <CountBadge count={count} name={countName} />
        <ChevronDown size={15} className={`shrink-0 transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
      {open && (
        <div id={`${id}-subnav`} className="mt-1.5 grid gap-1 pt-1">
          {children}
        </div>
      )}
    </div>
  );
}

export default function AdminNav({ compactHeader = false, notificationCounts = {}, onLogout, onNavigate = () => {}, user }) {
  const location = useLocation();
  const [categories, setCategories] = useState([]);
  const [openMenu, setOpenMenu] = useState(() =>
    location.pathname.startsWith("/admin/marketing") || location.pathname.startsWith("/admin/coupons") ? "offers-coupons" : "",
  );

  const canViewDashboard = hasAdminAccess(user, "dashboard");
  const canViewOrders = hasAdminAccess(user, "orders");
  const canViewDelivery = hasAdminAccess(user, "delivery");
  const canViewBilling = hasAdminAccess(user, "billing");
  const canViewPayments = hasAdminAccess(user, "payments");
  const canViewCategory = hasAdminAccess(user, "category");
  const canViewProducts = hasAdminAccess(user, "products") || hasAdminAccess(user, "product-add");
  const canViewProductList = hasAdminAccess(user, "products");
  const canAddProduct = hasAdminAccess(user, "product-add");
  const canViewReviews = hasAdminAccess(user, "reviews");
  const canViewUsers = hasAdminAccess(user, "users");
  const canViewVideoCalls = hasAdminAccess(user, "video-calls");
  const canViewEnquiries = hasAdminAccess(user, "enquiries");
  const canViewMediaBackup = hasAdminAccess(user, "media-backup");
  const canViewMarketing = hasAdminAccess(user, "marketing");

  const showDelivery = canViewDelivery;
  const showOrderGroup = canViewOrders;
  const showCatalog = canViewCategory || canViewProducts || canViewReviews;
  const showBusiness = canViewPayments || canViewBilling || canViewMarketing;
  const showPeople = canViewUsers || canViewVideoCalls || canViewEnquiries;
  const showSettings = canViewMediaBackup;
  const isDeliveryNavigation = location.pathname.startsWith("/admin/delivery");
  const isOrderNavigation = location.pathname.startsWith("/admin/orders") || location.pathname.startsWith("/admin/returns");
  const isProductNavigation = location.pathname.startsWith("/admin/products");
  const isReviewNavigation = location.pathname.startsWith("/admin/reviews");
  const isCategoryNavigation = location.pathname.startsWith("/admin/category");
  const isPaymentNavigation = location.pathname.startsWith("/admin/payments");
  const isBillingNavigation = location.pathname.startsWith("/admin/billing");
  const isMarketingNavigation = location.pathname.startsWith("/admin/marketing");
  const isCouponNavigation = location.pathname.startsWith("/admin/coupons");
  const isOffersCouponNavigation = isMarketingNavigation || isCouponNavigation;
  const isSettingsNavigation = location.pathname.startsWith("/admin/media-backup") || location.pathname.startsWith("/admin/storage");
  const isPeopleNavigation =
    location.pathname.startsWith("/admin/users") ||
    location.pathname.startsWith("/admin/video-calls") ||
    location.pathname.startsWith("/admin/enquiries");
  const toggleMenu = (menu) => setOpenMenu((current) => (current === menu ? "" : menu));

  useEffect(() => {
    if (!canViewCategory || openMenu !== "categories") return undefined;

    const loadCategories = async () => {
      try {
        const result = await apiRequest("/categories");
        setCategories(result.data || []);
      } catch {
        setCategories([]);
      }
    };

    loadCategories();
    window.addEventListener("svfs-categories-change", loadCategories);
    return () => window.removeEventListener("svfs-categories-change", loadCategories);
  }, [canViewCategory, openMenu]);

  const activeCategoryName = useMemo(() => {
    if (!location.pathname.startsWith("/admin/category/")) return "";
    return decodeURIComponent(location.pathname.replace("/admin/category/", ""));
  }, [location.pathname]);

  return (
    <aside className="admin-side-nav admin-side-nav-v2 flex h-full flex-col">
      {!compactHeader && (
        <div className="bg-white px-4 py-4">
          <div className="flex items-center gap-2.5">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white p-1">
              <img src={adminLogo} alt="BuyyTech" className="h-full w-full object-contain" />
            </span>
            <div className="min-w-0">
              <h1 className="truncate text-sm font-extrabold text-slate-950">BuyyTech Admin</h1>
              <p className="mt-0.5 text-[10px] font-bold uppercase tracking-[0.12em] text-[#2f5bea]">
                {canViewDelivery && !canViewOrders ? "Delivery Panel" : "Admin Panel"}
              </p>
              <p className="mt-0.5 truncate text-[10px] font-semibold text-slate-500">{user?.name || "Dashboard"}</p>
            </div>
          </div>
        </div>
      )}

      <nav className="min-h-0 flex-1 overflow-y-auto px-2.5 py-3">
        <div className="grid gap-3">
          {canViewDashboard && (
            <NavSection>
              <NavItem to="/admin/dashboard" onClick={onNavigate} className={linkClass}>
                <LayoutDashboard size={16} />
                <span className="min-w-0 flex-1 truncate">Dashboard</span>
                <CountBadge count={notificationCounts.total} name="dashboard" />
              </NavItem>
            </NavSection>
          )}

          {showOrderGroup && (
            <NavSection>
              <NavDropdown
                id="admin-orders"
                label="Orders"
                icon={ShoppingCart}
                active={isOrderNavigation}
                count={Number(notificationCounts.orders || 0) + Number(notificationCounts.returns || 0)}
                countName="orders-group"
                open={openMenu === "orders"}
                onToggle={() => toggleMenu("orders")}
              >
                {orderStatusNav.map(({ status, icon, tone }) => (
                  <NavItem
                    key={status}
                    to={status === "Overall" ? "/admin/orders" : `/admin/orders/${encodePath(status)}`}
                    end={status === "Overall"}
                    onClick={onNavigate}
                    className={subLinkClass}
                  >
                    <SubNavIcon icon={icon} tone={tone} />
                    <span className="min-w-0 flex-1 truncate">{status === "Overall" ? "All Orders" : `${status} Orders`}</span>
                    {status === "Overall" && <CountBadge count={notificationCounts.orders} name="orders" />}
                  </NavItem>
                ))}
                <NavItem to="/admin/returns" onClick={onNavigate} className={subLinkClass}>
                  <SubNavIcon icon={RotateCcw} tone="bg-orange-50 text-orange-600" />
                  <span className="min-w-0 flex-1 truncate">Returns & Replacements</span>
                  <CountBadge count={notificationCounts.returns} name="returns" />
                </NavItem>
              </NavDropdown>
            </NavSection>
          )}

          {showDelivery && (
            <NavSection>
              <NavDropdown
                id="admin-delivery"
                label="Delivery"
                icon={Truck}
                active={isDeliveryNavigation}
                count={notificationCounts.delivery}
                countName="delivery"
                open={openMenu === "delivery"}
                onToggle={() => toggleMenu("delivery")}
              >
                {deliveryNav.map((item) => (
                  <NavItem key={item.path} to={item.path} onClick={onNavigate} className={subLinkClass}>
                    <SubNavIcon icon={item.icon} tone={item.tone} />
                    <span className="min-w-0 flex-1 truncate">{item.label}</span>
                    {item.path.endsWith("/dashboard") && <CountBadge count={notificationCounts.delivery} name="delivery-dashboard" />}
                  </NavItem>
                ))}
              </NavDropdown>
            </NavSection>
          )}

          {showCatalog && (
            <NavSection>
              <div className="grid gap-1.5">
                {(canViewProductList || canAddProduct) && (
                  <NavDropdown
                    id="admin-products"
                    label="Products"
                    icon={ClipboardList}
                    active={isProductNavigation}
                    open={openMenu === "products"}
                    onToggle={() => toggleMenu("products")}
                  >
                    {canViewProductList && (
                      <NavItem to="/admin/products" end onClick={onNavigate} className={subLinkClass}>
                        <SubNavIcon icon={Boxes} tone="bg-blue-50 text-blue-600" />
                        All Products
                      </NavItem>
                    )}
                    {canAddProduct && (
                      <NavItem to="/admin/products/add" onClick={onNavigate} className={subLinkClass}>
                        <SubNavIcon icon={PackagePlus} tone="bg-emerald-50 text-emerald-600" />
                        Add Product
                      </NavItem>
                    )}
                  </NavDropdown>
                )}
                {canViewReviews && (
                  <NavDropdown
                    id="admin-reviews"
                    label="Product Reviews"
                    icon={MessageSquareText}
                    active={isReviewNavigation}
                    count={notificationCounts.reviews}
                    countName="reviews"
                    open={openMenu === "reviews"}
                    onToggle={() => toggleMenu("reviews")}
                  >
                    <NavItem to="/admin/reviews" end onClick={onNavigate} className={subLinkClass}>
                      <SubNavIcon icon={MessageSquareText} tone="bg-cyan-50 text-cyan-600" />
                      All Reviews
                    </NavItem>
                    <NavItem to="/admin/reviews/new" onClick={onNavigate} className={subLinkClass}>
                      <SubNavIcon icon={Sparkles} tone="bg-amber-50 text-amber-600" />
                      <span className="min-w-0 flex-1 truncate">New Reviews (3 Days)</span>
                      <CountBadge count={notificationCounts.reviews} name="new-reviews" />
                    </NavItem>
                  </NavDropdown>
                )}
                {canViewCategory && (
                  <NavDropdown
                    id="admin-categories"
                    label="Categories"
                    icon={FolderTree}
                    active={isCategoryNavigation}
                    open={openMenu === "categories"}
                    onToggle={() => toggleMenu("categories")}
                  >
                    <NavItem to="/admin/category" end onClick={onNavigate} className={subLinkClass}>
                      <SubNavIcon icon={FolderTree} tone="bg-violet-50 text-violet-600" />
                      All Categories
                    </NavItem>
                    {categories.slice(0, 8).map((category) => (
                      <NavItem
                        key={category.name}
                        to={`/admin/category/${encodePath(category.name)}`}
                        onClick={onNavigate}
                        className={subLinkClass}
                        title={category.name}
                      >
                        <CategorySubIcon name={category.name} />
                        <span className="truncate">{category.name}</span>
                      </NavItem>
                    ))}
                    {activeCategoryName && categories.every((category) => category.name !== activeCategoryName) && (
                      <p className="mt-2 rounded-lg bg-slate-100 px-3 py-2 text-[13px] font-bold text-slate-500">{activeCategoryName}</p>
                    )}
                  </NavDropdown>
                )}
              </div>
            </NavSection>
          )}

          {showBusiness && (
            <NavSection>
              {canViewMarketing && (
                <NavDropdown
                  id="admin-offers-coupons"
                  label="Offers & Coupons"
                  icon={Megaphone}
                  active={isOffersCouponNavigation}
                  open={openMenu === "offers-coupons"}
                  onToggle={() => toggleMenu("offers-coupons")}
                >
                  <NavItem to="/admin/marketing" onClick={onNavigate} className={subLinkClass} aria-current={isMarketingNavigation ? "page" : undefined}>
                    <SubNavIcon icon={Send} tone="bg-blue-50 text-blue-600" />
                    Offers & Notifications
                  </NavItem>
                  <NavItem to="/admin/coupons" onClick={onNavigate} className={subLinkClass} aria-current={isCouponNavigation ? "page" : undefined}>
                    <SubNavIcon icon={TicketPercent} tone="bg-amber-50 text-amber-600" />
                    Coupons
                  </NavItem>
                </NavDropdown>
              )}
              {canViewPayments && (
                <NavDropdown
                  id="admin-payments"
                  label="Payments"
                  icon={WalletCards}
                  active={isPaymentNavigation}
                  count={notificationCounts.payments}
                  countName="payments"
                  open={openMenu === "payments"}
                  onToggle={() => toggleMenu("payments")}
                >
                  <NavItem to="/admin/payments/all" onClick={onNavigate} className={subLinkClass}>
                    <SubNavIcon icon={CreditCard} tone="bg-blue-50 text-blue-600" />
                    All Payment
                  </NavItem>
                  <NavItem to="/admin/payments/refund" onClick={onNavigate} className={subLinkClass}>
                    <SubNavIcon icon={RotateCcw} tone="bg-violet-50 text-violet-600" />
                    Refund Payment
                  </NavItem>
                  <NavItem to="/admin/payments/failed" onClick={onNavigate} className={subLinkClass}>
                    <SubNavIcon icon={XCircle} tone="bg-rose-50 text-rose-600" />
                    <span className="min-w-0 flex-1 truncate">Failed Payment</span>
                    <CountBadge count={notificationCounts.paymentFailed} name="payment-failed" />
                  </NavItem>
                  <NavItem to="/admin/payments/pending" onClick={onNavigate} className={subLinkClass}>
                    <SubNavIcon icon={Clock} tone="bg-amber-50 text-amber-600" />
                    <span className="min-w-0 flex-1 truncate">Pending Payment</span>
                    <CountBadge count={notificationCounts.paymentPending} name="payment-pending" />
                  </NavItem>
                  <NavItem to="/admin/payments/confirmed" onClick={onNavigate} className={subLinkClass}>
                    <SubNavIcon icon={BadgeCheck} tone="bg-emerald-50 text-emerald-600" />
                    Confirm Payment
                  </NavItem>
                </NavDropdown>
              )}
              {canViewBilling && (
                <NavDropdown
                  id="admin-billing"
                  label="Billing"
                  icon={ReceiptText}
                  active={isBillingNavigation}
                  open={openMenu === "billing"}
                  onToggle={() => toggleMenu("billing")}
                >
                    <NavItem to="/admin/billing/online" onClick={onNavigate} className={subLinkClass}>
                      <SubNavIcon icon={Wifi} tone="bg-cyan-50 text-cyan-600" />
                      Online Billing
                    </NavItem>
                    <NavItem to="/admin/billing/offline" onClick={onNavigate} className={subLinkClass}>
                      <SubNavIcon icon={Store} tone="bg-orange-50 text-orange-600" />
                      Offline Billing
                    </NavItem>
                </NavDropdown>
              )}
            </NavSection>
          )}

          {showPeople && (
            <NavSection>
              <NavDropdown
                id="admin-customers"
                label="Customers"
                icon={Users}
                active={isPeopleNavigation}
                count={Number(notificationCounts.users || 0) + Number(notificationCounts.videoCalls || 0) + Number(notificationCounts.enquiries || 0)}
                countName="customers-group"
                open={openMenu === "customers"}
                onToggle={() => toggleMenu("customers")}
              >
                {canViewUsers && (
                  <NavItem to="/admin/users" onClick={onNavigate} className={subLinkClass}>
                    <SubNavIcon icon={Users} tone="bg-blue-50 text-blue-600" />
                    <span className="min-w-0 flex-1 truncate">Users</span>
                    <CountBadge count={notificationCounts.users} name="users" />
                  </NavItem>
                )}
                {canViewVideoCalls && (
                  <NavItem to="/admin/video-calls" onClick={onNavigate} className={subLinkClass}>
                    <SubNavIcon icon={Video} tone="bg-violet-50 text-violet-600" />
                    <span className="min-w-0 flex-1 truncate">Video Calls</span>
                    <CountBadge count={notificationCounts.videoCalls} name="video-calls" />
                  </NavItem>
                )}
                {canViewEnquiries && (
                  <NavItem to="/admin/enquiries" onClick={onNavigate} className={subLinkClass}>
                    <SubNavIcon icon={HelpCircle} tone="bg-amber-50 text-amber-600" />
                    <span className="min-w-0 flex-1 truncate">Enquiries</span>
                    <CountBadge count={notificationCounts.enquiries} name="enquiries" />
                  </NavItem>
                )}
              </NavDropdown>
            </NavSection>
          )}

          {showSettings && (
            <NavSection>
              <NavDropdown
                id="admin-settings"
                label="Settings"
                icon={Settings}
                active={isSettingsNavigation}
                open={openMenu === "settings"}
                onToggle={() => toggleMenu("settings")}
              >
                <NavItem to="/admin/media-backup" onClick={onNavigate} className={subLinkClass}>
                  <SubNavIcon icon={Image} tone="bg-pink-50 text-pink-600" />
                  Images & Backup
                </NavItem>
                <NavItem to="/admin/storage" onClick={onNavigate} className={subLinkClass}>
                  <SubNavIcon icon={HardDrive} tone="bg-slate-100 text-slate-700" />
                  Storage
                </NavItem>
              </NavDropdown>
            </NavSection>
          )}
        </div>
      </nav>

      <div className="bg-white p-2.5">
        <button
          type="button"
          onClick={onLogout}
          className="flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-slate-950 px-3 text-[13px] font-bold text-white transition hover:bg-[#2f5bea]"
        >
          <LogOut size={16} />
          Logout
        </button>
      </div>
    </aside>
  );
}



