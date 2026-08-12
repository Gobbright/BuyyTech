import { useCallback, useEffect, useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import {
  CalendarDays,
  CheckCircle2,
  Clock3,
  MailCheck,
  MapPin,
  PackageCheck,
  Phone,
  RotateCcw,
  TriangleAlert,
  Truck,
  X,
} from "lucide-react";
import { apiRequest } from "../../utils/api";
import { getAdminSession } from "../auth/jwtAuth";
import { useAdminToast } from "../components/useAdminToast";
import { formatDeliveryDate } from "../../utils/delivery";

const viewLabels = {
  dashboard: "Delivery Dashboard",
  report: "Delivery Report",
  today: "Today Delivery",
  all: "All Deliveries",
  undelivered: "Undelivered",
  returns: "Returns",
};

const statusStyles = {
  "Awaiting Partner Assignment": "bg-amber-50 text-amber-700",
  "Ready for Pickup": "bg-blue-50 text-blue-700",
  "Picked Up": "bg-violet-50 text-violet-700",
  "Out for Delivery": "bg-cyan-50 text-cyan-700",
  Delivered: "bg-emerald-50 text-emerald-700",
  Undelivered: "bg-red-50 text-red-700",
  Returned: "bg-amber-50 text-amber-700",
};

const isReturnOrder = (order) =>
  order.deliveryStatus === "Returned" || ["Approved", "Picked Up"].includes(order.returnRequest?.status);

const productReferences = (order) =>
  (order.items || []).map((item) => ({
    key: `${item.productId}-${item.productCode}-${item.size}`,
    id: String(item.productId || "-"),
    code: item.productCode || "-",
    quantity: Number(item.quantity || 1),
    size: item.size || "-",
  }));

export default function DeliveryDashboard() {
  const { view = "dashboard" } = useParams();
  const activeView = viewLabels[view] ? view : "dashboard";
  const session = getAdminSession();
  const isDeliveryPartner = session?.user?.role === "delivery-partner";
  const [allOrders, setAllOrders] = useState([]);
  const [todayOrders, setTodayOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const setMessage = useAdminToast();
  const [otpOrder, setOtpOrder] = useState(null);
  const [otp, setOtp] = useState("");
  const [busyId, setBusyId] = useState("");
  const [lastUpdatedAt, setLastUpdatedAt] = useState(null);

  const loadOrders = useCallback(async ({ silent = false } = {}) => {
    try {
      if (!silent) setLoading(true);
      const [allResult, todayResult] = await Promise.all([
        apiRequest("/orders/delivery?view=all"),
        apiRequest("/orders/delivery?view=today"),
      ]);
      setAllOrders(allResult.data || []);
      setTodayOrders(todayResult.data || []);
      setLastUpdatedAt(new Date());
      setMessage("");
    } catch (error) {
      if (!silent) {
        setAllOrders([]);
        setTodayOrders([]);
        setMessage(error.message || "Delivery orders could not be loaded.");
      }
    } finally {
      if (!silent) setLoading(false);
    }
  }, [setMessage]);

  useEffect(() => {
    void Promise.resolve().then(() => loadOrders());
    const refresh = () => void loadOrders({ silent: true });
    const intervalId = window.setInterval(refresh, 15_000);
    window.addEventListener("focus", refresh);
    return () => {
      window.clearInterval(intervalId);
      window.removeEventListener("focus", refresh);
    };
  }, [loadOrders]);

  const visibleOrders = useMemo(() => {
    if (activeView === "today" || activeView === "dashboard") return todayOrders;
    if (activeView === "undelivered") return allOrders.filter((order) => order.deliveryStatus === "Undelivered");
    if (activeView === "returns") return allOrders.filter(isReturnOrder);
    return allOrders;
  }, [activeView, allOrders, todayOrders]);

  const updateDeliveryStatus = async (order, deliveryStatus) => {
    try {
      setBusyId(order._id);
      const result = await apiRequest(`/orders/${order._id}/delivery-status`, {
        method: "PUT",
        body: JSON.stringify({ deliveryStatus }),
      });
      setMessage(`${order.orderCode || order._id} moved to ${result.data.deliveryStatus}.`);
      await loadOrders({ silent: true });
    } catch (error) {
      setMessage(error.message || "Delivery status update failed.");
    } finally {
      setBusyId("");
    }
  };

  const deliverToday = async (order) => {
    try {
      setBusyId(order._id);
      const result = await apiRequest(`/orders/${order._id}/delivery-otp/send`, { method: "POST" });
      setOtpOrder(order);
      setOtp("");
      setMessage(result.message || "OTP sent to the customer.");
      await loadOrders({ silent: true });
    } catch (error) {
      setMessage(error.message || "Deliver Today could not be started.");
    } finally {
      setBusyId("");
    }
  };

  const verifyOtp = async () => {
    if (!otpOrder || otp.length !== 6) return;
    try {
      setBusyId(otpOrder._id);
      await apiRequest(`/orders/${otpOrder._id}/delivery-otp/verify`, {
        method: "POST",
        body: JSON.stringify({ otp }),
      });
      setMessage(`${otpOrder.orderCode || otpOrder._id} delivered after customer OTP verification.`);
      setOtpOrder(null);
      setOtp("");
      await loadOrders({ silent: true });
    } catch (error) {
      setMessage(error.message || "OTP verification failed.");
    } finally {
      setBusyId("");
    }
  };

  const summary = [
    { label: "Ready to Pick", value: allOrders.filter((order) => order.deliveryStatus === "Ready for Pickup").length, icon: PackageCheck },
    { label: "Picked Up", value: allOrders.filter((order) => order.deliveryStatus === "Picked Up").length, icon: Truck },
    { label: "Out for Delivery", value: allOrders.filter((order) => order.deliveryStatus === "Out for Delivery").length, icon: Clock3 },
    { label: "Delivered", value: allOrders.filter((order) => order.deliveryStatus === "Delivered").length, icon: CheckCircle2 },
  ];

  const renderActions = (order) => {
    if (!isDeliveryPartner) return <span className="text-xs font-bold text-slate-400">Admin monitoring only</span>;
    const busy = busyId === order._id;
    if (order.deliveryStatus === "Ready for Pickup") {
      return <button type="button" disabled={busy} onClick={() => updateDeliveryStatus(order, "Picked Up")} className="h-10 rounded-xl bg-violet-700 px-4 text-xs font-extrabold text-white disabled:opacity-50">Pick Product</button>;
    }
    if (["Picked Up", "Undelivered"].includes(order.deliveryStatus)) {
      return <button type="button" disabled={busy} onClick={() => deliverToday(order)} className="inline-flex h-10 items-center gap-2 rounded-xl bg-[#2f5bea] px-4 text-xs font-extrabold text-white disabled:opacity-50"><MailCheck size={15} /> Deliver Today & Send OTP</button>;
    }
    if (order.deliveryStatus === "Out for Delivery") {
      return <div className="flex flex-wrap gap-2"><button type="button" disabled={busy} onClick={() => { setOtpOrder(order); setOtp(""); }} className="h-10 rounded-xl bg-emerald-700 px-4 text-xs font-extrabold text-white disabled:opacity-50">Verify Delivery OTP</button><button type="button" disabled={busy} onClick={() => updateDeliveryStatus(order, "Undelivered")} className="h-10 rounded-xl bg-red-50 px-4 text-xs font-extrabold text-red-700 disabled:opacity-50">Undelivered</button></div>;
    }
    if (isReturnOrder(order) && order.deliveryStatus !== "Returned") {
      return <button type="button" disabled={busy} onClick={() => updateDeliveryStatus(order, "Returned")} className="inline-flex h-10 items-center gap-2 rounded-xl bg-amber-50 px-4 text-xs font-extrabold text-amber-700 disabled:opacity-50"><RotateCcw size={15} /> Pick Return</button>;
    }
    if (order.deliveryStatus === "Delivered") return <span className="inline-flex items-center gap-1 text-xs font-extrabold text-emerald-700"><CheckCircle2 size={16} /> OTP Verified</span>;
    return <span className="text-xs font-bold text-slate-400">No action available</span>;
  };

  return (
    <div>
      <div className="mb-5">
        <p className="text-xs font-extrabold uppercase text-[#2f5bea]">{isDeliveryPartner ? "My assigned deliveries" : "Delivery monitoring"}</p>
        <h2 className="mt-1 text-2xl font-extrabold text-slate-950">{viewLabels[activeView]}</h2>
        <p className="mt-1 text-sm font-semibold text-slate-500">{isDeliveryPartner ? "Only packages assigned to your Delivery Partner ID are shown." : "Admin can monitor assignment progress; partner actions remain locked."}</p>
        <p className="mt-1 text-xs font-bold text-emerald-700">Active deliveries auto-refresh every 15 seconds{lastUpdatedAt ? " · Updated " + lastUpdatedAt.toLocaleTimeString("en-IN") : ""}.</p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {summary.map(({ label, value, icon: Icon }) => <div key={label} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"><Icon className="text-[#2f5bea]" size={20} /><p className="mt-3 text-2xl font-extrabold text-slate-950">{value}</p><p className="text-sm font-bold text-slate-500">{label}</p></div>)}
      </div>

      {activeView === "report" && (
        <section className="mt-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h3 className="text-lg font-extrabold text-slate-950">Delivery Status Report</h3>
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {summary.map(({ label, value }) => <div key={label} className="rounded-xl bg-slate-50 p-4"><p className="text-2xl font-extrabold text-slate-950">{value}</p><p className="text-xs font-bold text-slate-500">{label}</p></div>)}
            <div className="rounded-xl bg-red-50 p-4"><p className="text-2xl font-extrabold text-red-700">{allOrders.filter((order) => order.deliveryStatus === "Undelivered").length}</p><p className="text-xs font-bold text-red-600">Undelivered</p></div>
            <div className="rounded-xl bg-amber-50 p-4"><p className="text-2xl font-extrabold text-amber-700">{allOrders.filter(isReturnOrder).length}</p><p className="text-xs font-bold text-amber-500">Returns</p></div>
          </div>
        </section>
      )}

      {activeView !== "report" && (
        <section className="mt-5">
          <div className="mb-3 flex items-center justify-between gap-3"><div><h3 className="text-lg font-extrabold text-slate-950">{activeView === "dashboard" ? "Today Priority" : viewLabels[activeView]}</h3><p className="text-xs font-semibold text-slate-500">Customer delivery details and product references only.</p></div><span className="rounded-full bg-[#eef4ff] px-3 py-1 text-xs font-extrabold text-[#2f5bea]">{visibleOrders.length}</span></div>

          <div className="grid gap-4 xl:grid-cols-2">
            {visibleOrders.map((order) => (
              <article key={order._id} className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                <div className="flex flex-col gap-3 border-b border-slate-100 p-4 sm:flex-row sm:items-start sm:justify-between">
                  <div className="min-w-0"><p className="break-all text-sm font-extrabold text-slate-950">{order.orderCode || order._id}</p><p className="mt-1 text-xs font-semibold text-slate-500">Assigned package</p></div>
                  <span className={`w-fit shrink-0 rounded-full px-3 py-1 text-xs font-extrabold ${statusStyles[order.deliveryStatus] || "bg-slate-100 text-slate-700"}`}>{order.deliveryStatus}</span>
                </div>

                <div className="grid gap-4 p-4 sm:grid-cols-2">
                  <div><p className="text-[11px] font-extrabold uppercase tracking-[0.12em] text-slate-400">Customer</p><p className="mt-1 font-extrabold text-slate-800">{order.customer}</p><p className="mt-2 flex items-center gap-2 text-sm font-bold text-slate-600"><Phone size={15} />{order.phone}</p></div>
                  <div><p className="text-[11px] font-extrabold uppercase tracking-[0.12em] text-slate-400">Expected</p><p className="mt-1 flex items-center gap-2 text-sm font-bold text-slate-700"><CalendarDays size={15} />{formatDeliveryDate(order.estimatedDeliveryAt)}</p></div>
                  <div className="sm:col-span-2"><p className="text-[11px] font-extrabold uppercase tracking-[0.12em] text-slate-400">{isReturnOrder(order) ? "Return / Replacement Pickup Address" : "Delivery Address"}</p><p className="mt-1 whitespace-pre-wrap text-sm font-semibold leading-6 text-slate-600"><MapPin className="mr-1 inline text-amber-500" size={15} />{isReturnOrder(order) ? order.returnRequest?.pickupAddress || order.address : order.address}</p></div>
                  <div className="sm:col-span-2"><p className="text-[11px] font-extrabold uppercase tracking-[0.12em] text-slate-400">Product ID / Code</p><div className="mt-2 grid gap-2">{productReferences(order).map((item) => <div key={item.key} className="rounded-xl bg-slate-50 p-3 text-xs"><p className="break-all font-extrabold text-slate-800">ID: {item.id}</p><p className="mt-1 font-bold text-slate-500">Code: {item.code} · Qty: {item.quantity} · Size: {item.size}</p></div>)}</div></div>
                </div>

                <div className="border-t border-slate-100 p-4">{renderActions(order)}</div>
              </article>
            ))}
          </div>

          {!loading && !visibleOrders.length && <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-5 py-12 text-center"><TriangleAlert className="mx-auto text-slate-400" size={28} /><p className="mt-3 text-sm font-extrabold text-slate-600">No assigned delivery orders in this view.</p></div>}
          {loading && <div className="rounded-2xl bg-white px-5 py-12 text-center text-sm font-bold text-slate-500">Loading assigned deliveries...</div>}
        </section>
      )}

      {otpOrder && (
        <div className="fixed inset-0 z-[120] overflow-y-auto bg-slate-950/55 p-3 sm:p-6" role="dialog" aria-modal="true" aria-labelledby="delivery-otp-title">
          <div className="mx-auto flex min-h-full max-w-md items-center justify-center">
            <div className="w-full rounded-2xl bg-white p-5 shadow-2xl sm:rounded-3xl sm:p-6">
              <div className="flex items-start justify-between gap-4"><div><h3 id="delivery-otp-title" className="text-xl font-extrabold text-slate-950">Verify Customer OTP</h3><p className="mt-1 break-all text-sm font-semibold text-slate-500">{otpOrder.orderCode || otpOrder._id}</p></div><button type="button" onClick={() => { setOtpOrder(null); setOtp(""); }} className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-slate-100 text-slate-600" aria-label="Close OTP verification"><X size={18} /></button></div>
              <p className="mt-5 text-sm font-semibold leading-6 text-slate-600">Customer package receive செய்த பிறகு customer சொல்லும் 6-digit OTP மட்டும் enter செய்யவும்.</p>
              <input value={otp} onChange={(event) => setOtp(event.target.value.replace(/\D/g, "").slice(0, 6))} inputMode="numeric" autoComplete="one-time-code" aria-label="Customer delivery OTP" placeholder="6-digit OTP" className="mt-4 h-12 w-full rounded-xl border border-slate-200 px-4 text-center text-lg font-extrabold tracking-[0.25em] outline-none focus:border-[#13b981]" />
              <button type="button" onClick={verifyOtp} disabled={otp.length !== 6 || busyId === otpOrder._id} className="mt-4 h-12 w-full rounded-xl bg-emerald-600 px-4 text-sm font-extrabold text-white disabled:opacity-50">Verify OTP & Mark Delivered</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

