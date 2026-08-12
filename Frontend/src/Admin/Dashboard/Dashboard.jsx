import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowRight,
  Boxes,
  CalendarClock,
  ClipboardList,
  FolderTree,
  PackagePlus,
  PhoneCall,
  Plus,
  ShoppingCart,
  Users,
} from "lucide-react";
import { apiRequest } from "../../utils/api";

const formatMoney = (value) => `Rs. ${Number(value || 0).toLocaleString("en-IN")}`;
const getOrderId = (order) => order.orderCode || order._id || order.id || "-";
const getOrderDate = (order) => {
  if (order.date && order.time) return `${order.date} / ${order.time}`;
  if (order.createdAt) return new Date(order.createdAt).toLocaleDateString("en-IN");
  return order.date || "-";
};
const getOrderProduct = (order) => order.product || order.productName || order.items?.[0]?.name || "Order items";

export default function Dashboard() {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(true);
  const [counts, setCounts] = useState({ orders: 0, categories: 0, products: 0, users: 0, videoCalls: 0 });
  const [newOrders, setNewOrders] = useState([]);

  useEffect(() => {
    const loadDashboard = async () => {
      setIsLoading(true);
      try {
        const [ordersResult, categoriesResult, productsResult, usersResult, videoCallsResult] = await Promise.all([
          apiRequest("/orders"),
          apiRequest("/categories"),
          apiRequest("/products"),
          apiRequest("/auth/users"),
          apiRequest("/video-calls"),
        ]);

        const orders = ordersResult.data || [];
        setCounts({
          orders: orders.length,
          categories: categoriesResult.data?.length || 0,
          products: productsResult.data?.length || 0,
          users: usersResult.data?.length || 0,
          videoCalls: videoCallsResult.data?.length || 0,
        });
        setNewOrders(orders.slice(0, 6));
      } catch {
        setCounts({ orders: 0, categories: 0, products: 0, users: 0, videoCalls: 0 });
        setNewOrders([]);
      } finally {
        setIsLoading(false);
      }
    };

    loadDashboard();
  }, []);

  const overviewActions = useMemo(() => [
    { label: "Orders", value: counts.orders, path: "/admin/orders", icon: ShoppingCart, tone: "bg-blue-50 text-blue-700", accent: "blue" },
    { label: "Products", value: counts.products, path: "/admin/products", icon: PackagePlus, tone: "bg-emerald-50 text-emerald-700", accent: "emerald" },
    { label: "Categories", value: counts.categories, path: "/admin/category", icon: FolderTree, tone: "bg-amber-50 text-amber-700", accent: "amber" },
    { label: "Users", value: counts.users, path: "/admin/users", icon: Users, tone: "bg-cyan-50 text-cyan-700", accent: "cyan" },
    { label: "Video Calls", value: counts.videoCalls, path: "/admin/video-calls", icon: PhoneCall, tone: "bg-rose-50 text-rose-700", accent: "rose" },
  ], [counts]);

  const quickActions = [
    { label: "Add Product", path: "/admin/products/add", icon: Plus, primary: true },
    { label: "All Orders", path: "/admin/orders", icon: ClipboardList },
    { label: "Categories", path: "/admin/category", icon: FolderTree },
  ];

  return (
    <div data-testid="admin-dashboard-content" className="mx-auto grid min-w-0 w-full max-w-[1800px] gap-3 sm:gap-4 md:gap-6">
      <section className="admin-overview-banner overflow-hidden rounded-lg border border-slate-200 bg-white">
        <div className="grid gap-5 p-4 md:grid-cols-[1fr_auto] md:items-center md:p-6">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.14em] text-[#2f5bea]">
              <Boxes size={16} />
              Admin Overview
            </div>
            <h1 className="mt-2 text-2xl font-extrabold leading-tight text-slate-950 md:text-3xl">Store control center</h1>
            <p className="mt-2 max-w-2xl text-sm font-semibold leading-6 text-slate-500">
              Daily work starts here: check order flow, add products, manage catalog, and open customer requests quickly.
            </p>
          </div>
          <div className="flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-bold text-slate-600 md:self-start">
            <CalendarClock size={17} className="text-[#2f5bea]" />
            {new Date().toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })}
          </div>
        </div>
      </section>

      <section className="grid grid-cols-1 gap-2.5 min-[360px]:grid-cols-2 md:grid-cols-3 md:gap-3 xl:grid-cols-5 2xl:grid-cols-5">
        {overviewActions.map((action) => {
          const Icon = action.icon;
          return (
            <button
              key={action.label}
              type="button"
              onClick={() => navigate(action.path)}
              className={`admin-stat-card admin-stat-${action.accent} group min-w-0 rounded-lg border border-slate-200 bg-white p-3 text-left transition md:p-4`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${action.tone}`}>
                  <Icon size={20} />
                </span>
                <ArrowRight size={16} className="text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-[#2f5bea]" />
              </div>
              <p className="mt-3 text-xs font-extrabold uppercase tracking-[0.08em] text-slate-500 md:text-sm md:normal-case md:tracking-normal">{action.label}</p>
              <p className="mt-1 text-2xl font-extrabold text-slate-950 md:text-3xl">{isLoading ? "--" : action.value}</p>
            </button>
          );
        })}
      </section>

      <section className="grid min-w-0 gap-4 xl:grid-cols-[minmax(0,1fr)_340px]">
        <div className="admin-panel min-w-0 overflow-hidden rounded-lg border border-slate-200 bg-white">
          <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-4 py-4 md:px-5">
            <div className="min-w-0">
              <h2 className="text-lg font-extrabold text-slate-950">Recent Orders</h2>
              <p className="mt-1 text-xs font-bold text-slate-500">Latest customer activity</p>
            </div>
            <button
              type="button"
              onClick={() => navigate("/admin/orders")}
              className="flex h-10 shrink-0 items-center gap-2 rounded-lg bg-[#2f5bea] px-3 text-xs font-extrabold text-white transition hover:bg-slate-950 md:px-4"
            >
              View All
              <ArrowRight size={15} />
            </button>
          </div>

          <div className="grid gap-3 p-3 md:hidden">
            {newOrders.map((order) => (
              <button
                key={getOrderId(order)}
                type="button"
                onClick={() => navigate("/admin/orders")}
                className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-left transition hover:border-[#13b981] hover:bg-[#eef4ff]"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-extrabold text-slate-950">{getOrderId(order)}</p>
                    <p className="mt-1 truncate text-xs font-bold text-slate-500">{order.customer || order.customerName || "Customer"}</p>
                  </div>
                  <span className="rounded-full bg-amber-50 px-2.5 py-1 text-[11px] font-extrabold text-amber-700">{order.status || "Pending"}</span>
                </div>
                <p className="mt-3 truncate text-sm font-semibold text-slate-700">{getOrderProduct(order)}</p>
                <div className="mt-3 flex items-center justify-between gap-3 text-xs font-bold text-slate-500">
                  <span className="text-[#2f5bea]">{formatMoney(order.amount || order.totalAmount)}</span>
                  <span>{getOrderDate(order)}</span>
                </div>
              </button>
            ))}
            {!isLoading && newOrders.length === 0 && (
              <p className="rounded-lg bg-slate-50 px-4 py-8 text-center text-sm font-bold text-slate-500">No new orders found.</p>
            )}
          </div>

          <div className="hidden overflow-x-auto md:block">
            <table className="w-full min-w-[760px] text-left">
              <thead className="bg-slate-50">
                <tr className="text-xs uppercase tracking-[0.12em] text-slate-500">
                  <th className="px-5 py-4 font-extrabold">Order ID</th>
                  <th className="px-5 py-4 font-extrabold">Customer</th>
                  <th className="px-5 py-4 font-extrabold">Product</th>
                  <th className="px-5 py-4 font-extrabold">Amount</th>
                  <th className="px-5 py-4 font-extrabold">Status</th>
                  <th className="px-5 py-4 font-extrabold">Date</th>
                </tr>
              </thead>
              <tbody>
                {newOrders.map((order) => (
                  <tr key={getOrderId(order)} className="border-t border-slate-100 text-sm transition hover:bg-slate-50">
                    <td className="px-5 py-4 font-extrabold text-slate-950">{getOrderId(order)}</td>
                    <td className="px-5 py-4 font-semibold text-slate-700">{order.customer || order.customerName || "Customer"}</td>
                    <td className="px-5 py-4 font-semibold text-slate-600">{getOrderProduct(order)}</td>
                    <td className="px-5 py-4 font-extrabold text-[#2f5bea]">{formatMoney(order.amount || order.totalAmount)}</td>
                    <td className="px-5 py-4"><span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-extrabold text-amber-700">{order.status || "Pending"}</span></td>
                    <td className="px-5 py-4 font-semibold text-slate-600">{getOrderDate(order)}</td>
                  </tr>
                ))}
                {!isLoading && newOrders.length === 0 && (
                  <tr><td colSpan={6} className="px-5 py-10 text-center text-sm font-bold text-slate-500">No new orders found.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        <aside className="admin-panel admin-quick-panel rounded-lg border border-slate-200 bg-white p-4 md:p-5">
          <h2 className="text-lg font-extrabold text-slate-950">Quick Actions</h2>
          <p className="mt-1 text-xs font-bold text-slate-500">Common tasks, one tap away</p>
          <div className="mt-4 grid gap-3">
            {quickActions.map((action) => {
              const Icon = action.icon;
              return (
                <button
                  key={action.label}
                  type="button"
                  onClick={() => navigate(action.path)}
                  className={`flex h-12 items-center justify-between rounded-lg px-4 text-sm font-extrabold transition ${
                    action.primary
                      ? "bg-[#2f5bea] text-white hover:bg-slate-950"
                      : "border border-slate-200 bg-slate-50 text-slate-700 hover:border-[#13b981] hover:bg-[#eef4ff] hover:text-[#2f5bea]"
                  }`}
                >
                  <span className="flex items-center gap-2"><Icon size={17} />{action.label}</span>
                  <ArrowRight size={15} />
                </button>
              );
            })}
          </div>
        </aside>
      </section>
    </div>
  );
}


