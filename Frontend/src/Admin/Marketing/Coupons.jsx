import { useCallback, useEffect, useMemo, useState } from "react";
import { Gift, Percent, Tag, TicketPercent, Users } from "lucide-react";
import { apiRequest } from "../../utils/api";
import { useAdminToast } from "../components/useAdminToast";

const emptyCoupon = {
  code: "",
  title: "",
  description: "",
  discountPercent: "",
  minimumPurchase: "",
  maxDiscount: "",
  expiresAt: "",
  notifyCustomers: true,
};

const formatDate = (value) => value ? new Date(value).toLocaleString("en-IN") : "No expiry";
const money = (value) => Number(value || 0).toLocaleString("en-IN");

export default function Coupons() {
  const setToast = useAdminToast();
  const [coupons, setCoupons] = useState([]);
  const [usage, setUsage] = useState([]);
  const [usageSummary, setUsageSummary] = useState({ uses: 0, customers: 0, totalDiscount: 0 });
  const [couponForm, setCouponForm] = useState(emptyCoupon);
  const [savingCoupon, setSavingCoupon] = useState(false);

  const loadCoupons = useCallback(async () => {
    try {
      const [couponResult, usageResult] = await Promise.all([
        apiRequest("/marketing/coupons"),
        apiRequest("/marketing/coupons/usage"),
      ]);
      setCoupons(couponResult.data || []);
      setUsage(usageResult.data || []);
      setUsageSummary(usageResult.summary || { uses: 0, customers: 0, totalDiscount: 0 });
    } catch (error) {
      setToast(error.message || "Coupon data could not be loaded.");
    }
  }, [setToast]);

  useEffect(() => {
    void Promise.resolve().then(loadCoupons);
  }, [loadCoupons]);

  const usageByCode = useMemo(() => usage.reduce((result, item) => {
    const code = String(item.couponCode || "").toUpperCase();
    const current = result[code] || { uses: 0, totalDiscount: 0 };
    result[code] = { uses: current.uses + 1, totalDiscount: current.totalDiscount + Number(item.couponDiscount || 0) };
    return result;
  }, {}), [usage]);

  const updateCoupon = (field, value) => setCouponForm((current) => ({ ...current, [field]: value }));

  const createCoupon = async (event) => {
    event.preventDefault();
    setSavingCoupon(true);
    try {
      const result = await apiRequest("/marketing/coupons", {
        method: "POST",
        body: JSON.stringify({
          ...couponForm,
          discountPercent: Number(couponForm.discountPercent),
          minimumPurchase: Number(couponForm.minimumPurchase || 0),
          maxDiscount: Number(couponForm.maxDiscount || 0),
          expiresAt: couponForm.expiresAt || null,
        }),
      });
      setCoupons((current) => [result.data, ...current]);
      setCouponForm(emptyCoupon);
      setToast("Coupon created successfully.");
    } catch (error) {
      setToast(error.message || "Coupon creation failed.");
    } finally {
      setSavingCoupon(false);
    }
  };

  const toggleCoupon = async (coupon) => {
    try {
      const nextStatus = coupon.status === "Active" ? "Inactive" : "Active";
      const result = await apiRequest(`/marketing/coupons/${coupon._id}`, {
        method: "PUT",
        body: JSON.stringify({ status: nextStatus }),
      });
      setCoupons((current) => current.map((item) => item._id === coupon._id ? result.data : item));
      setToast(`Coupon ${nextStatus.toLowerCase()}.`);
    } catch (error) {
      setToast(error.message || "Coupon update failed.");
    }
  };

  const inputClass = "mt-2 h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm font-semibold outline-none transition focus:border-[#13b981] focus:ring-2 focus:ring-[#13b981]/15";
  const labelClass = "text-xs font-extrabold uppercase tracking-[0.08em] text-slate-500";

  return (
    <div className="space-y-6">
      <header className="rounded-3xl bg-gradient-to-r from-amber-500 to-[#2f5bea] p-5 text-white shadow-lg sm:p-7">
        <p className="text-xs font-black uppercase tracking-[0.18em] text-white/75">Discount management</p>
        <h1 className="mt-2 flex items-center gap-3 text-2xl font-extrabold sm:text-3xl"><TicketPercent size={30} /> Coupon Management</h1>
        <p className="mt-2 max-w-3xl text-sm font-semibold leading-6 text-white/85">Generate coupons, control active status, and see exactly which customers used each coupon.</p>
      </header>

      <div className="grid grid-cols-3 gap-2 sm:gap-4">
        <div className="rounded-2xl bg-white p-3 shadow-sm ring-1 ring-slate-200 sm:p-4"><Tag size={18} className="text-amber-500" /><p className="mt-2 text-[10px] font-black uppercase text-slate-500">Uses</p><p className="text-xl font-black text-slate-950">{usageSummary.uses}</p></div>
        <div className="rounded-2xl bg-white p-3 shadow-sm ring-1 ring-slate-200 sm:p-4"><Users size={18} className="text-[#2f5bea]" /><p className="mt-2 text-[10px] font-black uppercase text-slate-500">Customers</p><p className="text-xl font-black text-slate-950">{usageSummary.customers}</p></div>
        <div className="rounded-2xl bg-white p-3 shadow-sm ring-1 ring-slate-200 sm:p-4"><Percent size={18} className="text-emerald-600" /><p className="mt-2 text-[10px] font-black uppercase text-slate-500">Saved</p><p className="break-words text-base font-black text-slate-950 sm:text-xl">Rs. {money(usageSummary.totalDiscount)}</p></div>
      </div>

      <form onSubmit={createCoupon} className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex items-center gap-3"><span className="grid h-11 w-11 place-items-center rounded-2xl bg-amber-50 text-amber-500"><Gift size={22} /></span><div><h2 className="text-xl font-extrabold text-slate-950">Generate Coupon</h2><p className="text-xs font-semibold text-slate-500">Create a percentage discount coupon</p></div></div>
        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <label className={labelClass}>Coupon Code<input required minLength={4} maxLength={24} value={couponForm.code} onChange={(event) => updateCoupon("code", event.target.value.toUpperCase().replace(/\s/g, ""))} className={inputClass} placeholder="FAMILY20" /></label>
          <label className={labelClass}>Offer Title<input required value={couponForm.title} onChange={(event) => updateCoupon("title", event.target.value)} className={inputClass} placeholder="Family Festival Offer" /></label>
          <label className={labelClass}>Discount %<input required type="number" min="1" max="100" value={couponForm.discountPercent} onChange={(event) => updateCoupon("discountPercent", event.target.value)} className={inputClass} placeholder="20" /></label>
          <label className={labelClass}>Minimum Purchase<input type="number" min="0" value={couponForm.minimumPurchase} onChange={(event) => updateCoupon("minimumPurchase", event.target.value)} className={inputClass} placeholder="1000" /></label>
          <label className={labelClass}>Maximum Discount<input type="number" min="0" value={couponForm.maxDiscount} onChange={(event) => updateCoupon("maxDiscount", event.target.value)} className={inputClass} placeholder="0 = no limit" /></label>
          <label className={labelClass}>Expiry Date<input type="datetime-local" value={couponForm.expiresAt} onChange={(event) => updateCoupon("expiresAt", event.target.value)} className={inputClass} /></label>
        </div>
        <label className={`${labelClass} mt-4 block`}>Description<textarea value={couponForm.description} onChange={(event) => updateCoupon("description", event.target.value)} className="mt-2 min-h-24 w-full rounded-xl border border-slate-200 p-3 text-sm font-semibold outline-none focus:border-[#13b981]" placeholder="Offer terms shown to customers" /></label>
        <label className="mt-4 flex items-center gap-3 rounded-2xl bg-amber-50 p-3 text-sm font-bold text-slate-700"><input type="checkbox" checked={couponForm.notifyCustomers} onChange={(event) => updateCoupon("notifyCustomers", event.target.checked)} className="h-4 w-4 accent-amber-500" /> Notify all customers when created</label>
        <button disabled={savingCoupon} className="mt-5 flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-amber-500 font-extrabold text-white transition hover:bg-[#2f5bea] disabled:opacity-60"><Tag size={18} /> {savingCoupon ? "Creating..." : "Generate Coupon"}</button>
      </form>

      <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <h2 className="flex items-center gap-2 text-xl font-extrabold text-slate-950"><Percent size={21} className="text-amber-500" /> Coupon List</h2>
        <div className="mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {coupons.map((coupon) => {
            const stats = usageByCode[coupon.code] || { uses: 0, totalDiscount: 0 };
            return <article key={coupon._id} className="rounded-2xl border border-slate-200 bg-slate-50 p-4"><div className="flex justify-between gap-3"><div><p className="font-mono text-lg font-black text-slate-950">{coupon.code}</p><p className="text-sm font-bold text-slate-600">{coupon.title}</p></div><span className="h-fit rounded-full bg-amber-100 px-3 py-1 text-xs font-black text-amber-700">{coupon.discountPercent}% OFF</span></div><p className="mt-3 text-xs font-semibold text-slate-500">Min Rs. {money(coupon.minimumPurchase)} · {formatDate(coupon.expiresAt)}</p><p className="mt-2 text-xs font-black text-[#2f5bea]">Used {stats.uses} time(s) · Saved Rs. {money(stats.totalDiscount)}</p><button type="button" onClick={() => toggleCoupon(coupon)} className={`mt-4 h-9 w-full rounded-xl text-xs font-extrabold ${coupon.status === "Active" ? "bg-emerald-100 text-emerald-700" : "bg-slate-200 text-slate-700"}`}>{coupon.status} · Click to {coupon.status === "Active" ? "deactivate" : "activate"}</button></article>;
          })}
          {coupons.length === 0 && <p className="text-sm font-bold text-slate-500">No coupons generated yet.</p>}
        </div>
      </section>

      <section className="rounded-3xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
        <h2 className="text-xl font-extrabold text-slate-950">Coupon Usage - Who Used It</h2>
        <div className="mt-4 grid gap-3">
          {usage.map((item) => <article key={item._id} className="grid gap-3 rounded-2xl bg-slate-50 p-4 sm:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)_auto]"><div className="min-w-0"><p className="font-extrabold text-slate-950">{item.customer || "Customer"}</p><p className="break-all text-xs font-semibold text-slate-500">{item.email} · {item.phone}</p></div><div><p className="font-mono text-sm font-black text-amber-700">{item.couponCode}</p><p className="text-xs font-bold text-slate-500">{item.orderCode} · {formatDate(item.usedAt)}</p></div><div className="sm:text-right"><p className="text-sm font-black text-emerald-700">Saved Rs. {money(item.couponDiscount)}</p><p className="text-xs font-bold text-slate-500">Paid Rs. {money(item.amount)}</p></div></article>)}
          {usage.length === 0 && <p className="text-sm font-bold text-slate-500">No verified coupon usage yet.</p>}
        </div>
      </section>
    </div>
  );
}

