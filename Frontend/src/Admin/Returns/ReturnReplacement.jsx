import { useCallback, useEffect, useMemo, useState } from "react";
import { Image, MapPin, Phone, RefreshCw, RotateCcw, Search, Video } from "lucide-react";
import { apiRequest, assetUrl } from "../../utils/api";
import { useAdminToast } from "../components/useAdminToast";

const statuses = ["Requested", "Approved", "Rejected", "Picked Up", "Completed"];

export default function ReturnReplacement() {
  const [orders, setOrders] = useState([]);
  const [query, setQuery] = useState("");
  const setMessage = useAdminToast();
  const [savingId, setSavingId] = useState("");

  const load = useCallback(() =>
    apiRequest("/orders/returns")
      .then((result) => setOrders(result.data || []))
      .catch((error) => setMessage(error.message || "Requests could not be loaded.")), [setMessage]);

  useEffect(() => {
    load();
  }, [load]);

  const filtered = useMemo(() => {
    const value = query.trim().toLowerCase();
    if (!value) return orders;
    return orders.filter((order) =>
      [order.orderCode, order.customer, order.email, order.returnRequest?.type, order.returnRequest?.status]
        .some((item) => String(item || "").toLowerCase().includes(value))
    );
  }, [orders, query]);

  const changeRequest = (id, field, value) => {
    setOrders((current) => current.map((order) =>
      order._id === id
        ? { ...order, returnRequest: { ...order.returnRequest, [field]: value } }
        : order
    ));
  };

  const save = async (order) => {
    try {
      setSavingId(order._id);
      const result = await apiRequest(`/orders/${order._id}/return-request`, {
        method: "PUT",
        body: JSON.stringify({
          status: order.returnRequest.status,
          adminNote: order.returnRequest.adminNote || "",
        }),
      });
      setOrders((current) => current.map((item) => item._id === order._id ? result.data : item));
      setMessage(`${order.returnRequest.type} request updated.`);
    } catch (error) {
      setMessage(error.message || "Request update failed.");
    } finally {
      setSavingId("");
    }
  };

  return (
    <div className="mx-auto max-w-7xl">
      <header className="rounded-3xl bg-gradient-to-br from-slate-950 to-[#2f5bea] p-6 text-white shadow-xl sm:p-8">
        <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-xs font-black uppercase tracking-wider">
          <RotateCcw size={16} /> After-sales management
        </span>
        <h1 className="mt-4 text-3xl font-black sm:text-4xl">Returns & Replacements</h1>
        <p className="mt-2 text-sm font-semibold text-white/70">{orders.length} customer request(s)</p>
      </header>

      <div className="mt-5 flex flex-col gap-3 rounded-3xl bg-white p-4 shadow-sm sm:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search order, customer or status" className="h-12 w-full rounded-2xl bg-slate-50 pl-11 pr-4 text-sm font-bold outline-none ring-1 ring-slate-200" />
        </div>
        <button type="button" onClick={load} className="flex h-12 items-center justify-center gap-2 rounded-2xl bg-slate-950 px-5 text-sm font-black text-white"><RefreshCw size={16} /> Refresh</button>
      </div>

      <section className="mt-5 grid gap-5 xl:grid-cols-2">
        {filtered.map((order) => (
          <article key={order._id} className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="text-xs font-black uppercase tracking-wider text-slate-400">{order.orderCode}</p>
                <h2 className="mt-1 text-xl font-black text-slate-950">{order.customer}</h2>
                <p className="text-sm font-semibold text-slate-500">{order.email}</p>
                <p className="mt-1 flex items-center gap-2 text-sm font-semibold text-slate-500"><Phone size={14} /> {order.phone || "Phone unavailable"}</p>
              </div>
              <span className="rounded-full bg-amber-100 px-3 py-2 text-xs font-black text-amber-700">{order.returnRequest.type}</span>
            </div>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <div className="rounded-2xl bg-slate-50 p-4"><p className="text-[10px] font-black uppercase tracking-wider text-slate-400">Products</p><p className="mt-2 text-sm font-bold leading-6 text-slate-700">{order.product}</p></div>
              <div className="rounded-2xl bg-[#eef4ff] p-4"><p className="flex items-center gap-2 text-[10px] font-black uppercase tracking-wider text-[#2f5bea]"><MapPin size={14} /> Pickup / Replacement Address</p><p className="mt-2 whitespace-pre-wrap text-sm font-bold leading-6 text-slate-700">{order.returnRequest.pickupAddress || order.address}</p></div>
            </div>
            <p className="mt-4 rounded-2xl bg-slate-50 p-4 text-sm leading-6 text-slate-700">{order.returnRequest.reason}</p>
            <div className="mt-4 grid gap-4 sm:grid-cols-2" data-testid="admin-return-evidence">
              {order.returnRequest.image ? (
                <a href={assetUrl(order.returnRequest.image)} target="_blank" rel="noreferrer" className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-50 p-2 !no-underline">
                  <img src={assetUrl(order.returnRequest.image)} alt={`${order.returnRequest.type} evidence`} className="h-48 w-full rounded-xl object-cover" />
                  <span className="mt-2 flex items-center gap-2 truncate px-2 text-xs font-black text-slate-600"><Image size={14} /> {order.returnRequest.imageName || "Issue image"}</span>
                </a>
              ) : <div className="grid min-h-32 place-items-center rounded-2xl bg-slate-100 text-xs font-bold text-slate-400">No issue image</div>}
              {order.returnRequest.video ? (
                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-2">
                  <video src={assetUrl(order.returnRequest.video)} controls preload="metadata" className="h-48 w-full rounded-xl bg-black object-contain" aria-label={`${order.returnRequest.type} evidence video`} />
                  <p className="mt-2 flex items-center gap-2 truncate px-2 text-xs font-black text-slate-600"><Video size={14} /> {order.returnRequest.videoName || "Issue video"}</p>
                </div>
              ) : <div className="grid min-h-32 place-items-center rounded-2xl bg-slate-100 text-xs font-bold text-slate-400">No issue video</div>}
            </div>
            <div className="mt-4 grid gap-3 sm:grid-cols-[180px_minmax(0,1fr)]">
              <select value={order.returnRequest.status} onChange={(event) => changeRequest(order._id, "status", event.target.value)} className="h-12 rounded-2xl border border-slate-200 px-3 text-sm font-black outline-none">
                {statuses.map((status) => <option key={status}>{status}</option>)}
              </select>
              <textarea value={order.returnRequest.adminNote || ""} onChange={(event) => changeRequest(order._id, "adminNote", event.target.value)} placeholder="Admin note for customer" maxLength={600} className="min-h-20 rounded-2xl border border-slate-200 p-3 text-sm font-semibold outline-none" />
            </div>
            <button type="button" onClick={() => save(order)} disabled={savingId === order._id} className="mt-4 h-11 rounded-2xl bg-[#13b981] px-6 text-sm font-black text-white disabled:opacity-50">
              {savingId === order._id ? "Saving..." : "Save Request Status"}
            </button>
          </article>
        ))}
        {filtered.length === 0 && <p className="rounded-3xl bg-white p-10 text-center font-bold text-slate-500 shadow-sm">No return or replacement requests.</p>}
      </section>
    </div>
  );
}

