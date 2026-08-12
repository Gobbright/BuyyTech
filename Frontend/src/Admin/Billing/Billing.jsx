import { useCallback, useEffect, useMemo, useState } from "react";
import { FileText, Mail, Printer, ReceiptText, Search, Send, ShieldCheck, X } from "lucide-react";
import { apiRequest } from "../../utils/api";
import { useAdminToast } from "../components/useAdminToast";
import logo from "../../assets/buyytech-logo.svg";

const statusStyles = {
  Pending: "bg-yellow-50 text-yellow-700",
  Confirmed: "bg-blue-50 text-blue-700",
  Packed: "bg-purple-50 text-purple-700",
  Delivered: "bg-green-50 text-green-700",
  Cancelled: "bg-red-50 text-red-700",
};

const money = (value) => `Rs. ${Number(value || 0).toLocaleString("en-IN")}`;
const formatDate = (value) => value ? new Date(value).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" }) : "Not sent yet";
const invoiceNumber = (order) => `INV-${order.orderCode || order._id || order.id}`;
const escapeHtml = (value = "") => String(value || "")
  .replace(/&/g, "&amp;")
  .replace(/</g, "&lt;")
  .replace(/>/g, "&gt;")
  .replace(/"/g, "&quot;")
  .replace(/'/g, "&#39;");

const getBillItems = (order) => {
  if (Array.isArray(order.items) && order.items.length > 0) {
    return order.items.map((item) => {
      const quantity = Number(item.quantity || 1);
      const price = Number(item.price || item.amount || item.total || order.amount || 0);

      return {
        name: item.name || item.product || order.product || "Product",
        code: item.productCode || "-",
        size: item.size || "-",
        quantity,
        price,
        total: Number(item.total || price * quantity),
      };
    });
  }

  return [
    {
      name: order.product || "Product",
      code: "-",
      size: "-",
      quantity: 1,
      price: Number(order.amount || 0),
      total: Number(order.amount || 0),
    },
  ];
};

const buildBillHtml = (order) => {
  const orderId = escapeHtml(order.orderCode || order._id || order.id);
  const items = getBillItems(order);
  const discount = Number(order.couponDiscount || 0);
  const subtotal = Number(order.subtotal || Number(order.amount || 0) + discount);
  const rows = items
    .map(
      (item, index) => `
        <tr>
          <td>${index + 1}</td>
          <td><strong>${escapeHtml(item.name)}</strong><br><span class="muted">${escapeHtml(item.code)} · Size ${escapeHtml(item.size)}</span></td>
          <td class="center">${item.quantity}</td>
          <td class="right">${money(item.price)}</td>
          <td class="right">${money(item.total)}</td>
        </tr>
      `
    )
    .join("");

  return `
    <!doctype html>
    <html>
      <head>
        <title>Bill ${orderId}</title>
        <style>
          * { box-sizing: border-box; }
          body { margin: 0; background: #f4f7fb; color: #182033; font-family: Arial, sans-serif; }
          .bill { width: 794px; min-height: 1123px; margin: 0 auto; background: #fff; padding: 42px; }
          .top { display: flex; justify-content: space-between; gap: 24px; border-bottom: 3px solid #13b981; padding-bottom: 20px; }
          .brand { display: flex; align-items: center; gap: 14px; }
          .brand img { width: 74px; height: 74px; object-fit: contain; }
          h1, h2, p { margin: 0; }
          h1 { font-size: 25px; line-height: 1.2; }
          .muted { color: #64748b; font-size: 13px; font-weight: 700; }
          .invoice { text-align: right; font-size: 13px; line-height: 1.8; }
          .title { margin-top: 30px; display: flex; justify-content: space-between; align-items: end; }
          .title h2 { font-size: 30px; letter-spacing: 0.04em; }
          .grid { margin-top: 24px; display: grid; grid-template-columns: 1fr 1fr; gap: 18px; }
          .box { border: 1px solid #e2e8f0; border-radius: 14px; padding: 16px; }
          .box h3 { margin: 0 0 10px; font-size: 13px; color: #2f5bea; text-transform: uppercase; letter-spacing: 0.12em; }
          .box p { color: #334155; font-size: 13px; line-height: 1.7; }
          table { width: 100%; border-collapse: collapse; margin-top: 28px; font-size: 13px; }
          th { background: #eef4ff; color: #2f5bea; text-align: left; padding: 12px; }
          td { border-bottom: 1px solid #e2e8f0; padding: 12px; }
          .center { text-align: center; }
          .right { text-align: right; }
          .total { margin-top: 22px; display: flex; justify-content: flex-end; }
          .total-card { min-width: 300px; border-radius: 16px; background: #182033; color: #fff; padding: 18px; }
          .total-card p { display: flex; justify-content: space-between; font-size: 15px; font-weight: 800; }
          .footer { margin-top: 44px; border-top: 1px solid #e2e8f0; padding-top: 18px; color: #64748b; font-size: 12px; line-height: 1.6; }
          @media print {
            body { background: #fff; }
            .bill { width: auto; min-height: auto; margin: 0; padding: 24px; }
            @page { size: A4; margin: 12mm; }
          }
        </style>
      </head>
      <body>
        <main class="bill">
          <section class="top">
            <div class="brand">
              <img src="${logo}" alt="BuyyTech" />
              <div>
                <h1>BuyyTech</h1>
                <p class="muted">Mobiles, Laptops & Accessories</p>
                <p class="muted">Mosque Building, 7, Manthai Street, Thennur, Tiruchirappalli - 620017</p>
                <p class="muted">support@buyytech.com · +91 98765 43210</p>
              </div>
            </div>
            <div class="invoice">
              <strong>Invoice No:</strong> ${escapeHtml(invoiceNumber(order))}<br />
              <strong>Order Date:</strong> ${escapeHtml(order.date || "-")} ${escapeHtml(order.time || "")}<br />
              <strong>Status:</strong> ${escapeHtml(order.status || "-")}<br />
              <strong>Payment:</strong> ${escapeHtml(order.paymentMethod || "Online")} / ${escapeHtml(order.paymentStatus || "-")}
            </div>
          </section>

          <section class="title">
            <div>
              <h2>TAX INVOICE</h2>
              <p class="muted">Generated from BT admin billing</p>
            </div>
            <p class="muted">Track ID: ${orderId}</p>
          </section>

          <section class="grid">
            <div class="box">
              <h3>Bill To</h3>
              <p><strong>${escapeHtml(order.customer || "-")}</strong></p>
              <p>${escapeHtml(order.phone || "-")}</p>
              <p>${escapeHtml(order.email || "-")}</p>
            </div>
            <div class="box">
              <h3>Delivery Address</h3>
              <p>${escapeHtml(order.address || "-")}</p>
              <p>Category: ${escapeHtml(order.category || "-")}</p>
            </div>
          </section>

          <table>
            <thead>
              <tr>
                <th>#</th>
                <th>Item Name</th>
                <th class="center">Qty</th>
                <th class="right">Rate</th>
                <th class="right">Amount</th>
              </tr>
            </thead>
            <tbody>${rows}</tbody>
          </table>

          <section class="total">
            <div class="total-card">
              <p><span>Subtotal</span><span>${money(subtotal)}</span></p>
              ${discount > 0 ? `<p style="margin-top:9px;color:#86efac"><span>Coupon Discount</span><span>- ${money(discount)}</span></p>` : ""}
              <div style="margin:13px 0;border-top:1px solid rgba(255,255,255,.2)"></div>
              <p><span>Grand Total</span><span>${money(order.amount)}</span></p>
            </div>
          </section>

          <section class="footer">
            <p>Thank you for storeping with BuyyTech.</p>
            <p>This is a computer generated bill from the online order system.</p>
          </section>
        </main>
      </body>
    </html>
  `;
};

const openBillPdf = (order) => {
  const printWindow = window.open("", "_blank", "width=900,height=1100");

  if (!printWindow) {
    return;
  }

  printWindow.document.open();
  printWindow.document.write(buildBillHtml(order));
  printWindow.document.close();
  printWindow.focus();
  window.setTimeout(() => {
    printWindow.print();
  }, 600);
};

export default function Billing({ mode = "online" }) {
  const [orders, setOrders] = useState([]);
  const setMessage = useAdminToast();
  const [search, setSearch] = useState("");
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [sendingId, setSendingId] = useState("");
  const [lastSyncedAt, setLastSyncedAt] = useState(null);

  const loadOrders = useCallback(async ({ silent = false } = {}) => {
    try {
      const result = await apiRequest("/orders");
      const nextOrders = result.data || [];
      setOrders(nextOrders);
      setSelectedOrder((current) => current
        ? nextOrders.find((order) => order._id === current._id) || current
        : current
      );
      setLastSyncedAt(new Date());
    } catch (error) {
      if (!silent) {
        setOrders([]);
        setMessage(error.message || "Billing orders load failed.");
      }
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

  const sendInvoice = async (order) => {
    if (!order.email) {
      setMessage("Customer email is unavailable for this order.", "error");
      return;
    }
    try {
      setSendingId(order._id);
      const result = await apiRequest(`/orders/${order._id}/send-invoice`, { method: "POST" });
      setOrders((current) => current.map((item) => item._id === order._id ? result.data : item));
      setSelectedOrder((current) => current?._id === order._id ? result.data : current);
      setMessage(result.message || `Invoice sent to ${order.email}.`, "success");
    } catch (error) {
      setMessage(error.message || "Invoice email could not be sent.", "error");
    } finally {
      setSendingId("");
    }
  };

  const onlineOrders = useMemo(
    () =>
      orders.filter((order) => {
        const paymentMethod = String(order.paymentMethod || "").toLowerCase();
        return paymentMethod.includes("online") || order.paymentStatus === "Verified";
      }),
    [orders]
  );

  const visibleOrders = onlineOrders.filter((order) => {
    const term = search.trim().toLowerCase();

    if (!term) {
      return true;
    }

    return [order.orderCode, order._id, order.customer, order.phone, order.email, order.product]
      .filter(Boolean)
      .some((value) => String(value).toLowerCase().includes(term));
  });

  if (mode === "offline") {
    return (
      <section className="grid min-h-[70vh] place-items-center">
        <div className="w-full max-w-xl rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-sm">
          <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-3xl bg-[#eef4ff] text-[#2f5bea]">
            <ReceiptText size={28} />
          </span>
          <h2 className="mt-5 text-3xl font-extrabold text-slate-950">Offline Billing</h2>
          <p className="mt-3 text-sm font-semibold leading-6 text-slate-500">
            Coming soon. Offline counter billing screen will be added here.
          </p>
        </div>
      </section>
    );
  }

  return (
    <section>
      <div className="mb-5 flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-950">Online Billing</h2>
          <p className="mt-1 text-sm font-semibold text-slate-500">
            View professional invoices, print or save as PDF, and email invoices directly to customers.
          </p>
          <p className="mt-1 text-xs font-bold text-emerald-700">Delivered orders and automatic invoice status refresh every 15 seconds{lastSyncedAt ? " · Updated " + lastSyncedAt.toLocaleTimeString("en-IN") : ""}.</p>
        </div>
        <label className="relative block w-full xl:w-96">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={17} />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            className="h-12 w-full rounded-2xl border border-slate-200 bg-white pl-11 pr-4 text-sm font-semibold outline-none transition focus:border-[#13b981] focus:ring-4 focus:ring-[#13b981]/10"
            placeholder="Search bill, customer, phone"
          />
        </label>
      </div>

      <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="admin-responsive-table w-full min-w-[860px] text-left">
            <thead>
              <tr className="border-b border-slate-100 text-xs uppercase tracking-[0.12em] text-slate-400">
                <th className="px-5 py-4 font-extrabold">Bill ID</th>
                <th className="px-5 py-4 font-extrabold">Customer</th>
                <th className="px-5 py-4 font-extrabold">Product</th>
                <th className="px-5 py-4 font-extrabold">Payment</th>
                <th className="px-5 py-4 font-extrabold">Status</th>
                <th className="px-5 py-4 font-extrabold">Amount</th>
                <th className="px-5 py-4 font-extrabold">Bill</th>
              </tr>
            </thead>
            <tbody>
              {visibleOrders.map((order) => (
                <tr key={order._id || order.id} className="border-b border-slate-100 text-sm">
                  <td data-label="Bill ID" className="px-5 py-4 font-extrabold text-slate-950">{order.orderCode || order._id}</td>
                  <td data-label="Customer" className="px-5 py-4">
                    <p className="font-extrabold text-slate-800">{order.customer}</p>
                    <p className="mt-1 flex items-center gap-1 text-xs font-semibold text-slate-500">
                      <Mail size={13} />
                      {order.email || "No email"}
                    </p>
                  </td>
                  <td data-label="Product" className="px-5 py-4 font-semibold text-slate-600">{order.product}</td>
                  <td data-label="Payment" className="px-5 py-4 font-semibold text-slate-600">
                    <span className="block">{order.paymentMethod || "Online"}</span>
                    <span className="text-xs text-slate-400">{order.paymentStatus || "-"}</span>
                  </td>
                  <td data-label="Status" className="px-5 py-4">
                    <span className={`rounded-full px-3 py-1 text-xs font-extrabold ${statusStyles[order.status] || "bg-slate-100 text-slate-600"}`}>
                      {order.status}
                    </span>
                  </td>
                  <td data-label="Amount" className="px-5 py-4 font-extrabold text-[#2f5bea]">{money(order.amount)}</td>
                  <td data-label="Bill" className="px-5 py-4">
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => setSelectedOrder(order)}
                        className="flex h-9 items-center gap-1.5 rounded-xl bg-[#eef4ff] px-3 text-xs font-extrabold text-[#2f5bea] transition hover:bg-[#13b981] hover:text-white"
                      >
                        <FileText size={15} />
                        View
                      </button>
                      <button
                        type="button"
                        onClick={() => openBillPdf(order)}
                        className="flex h-9 items-center gap-1.5 rounded-xl bg-slate-950 px-3 text-xs font-extrabold text-white transition hover:bg-[#2f5bea]"
                      >
                        <Printer size={15} />
                        Print / PDF
                      </button>
                      <button
                        type="button"
                        onClick={() => sendInvoice(order)}
                        disabled={sendingId === order._id || !order.email || order.paymentStatus !== "Verified"}
                        className="flex h-9 items-center gap-1.5 rounded-xl bg-amber-500 px-3 text-xs font-extrabold text-white transition hover:bg-[#2f5bea] disabled:cursor-not-allowed disabled:opacity-45"
                      >
                        <Send size={15} />
                        {sendingId === order._id ? "Sending..." : "Send Customer"}
                      </button>
                    </div>
                    <p className="mt-2 text-[10px] font-bold text-slate-400">{order.invoiceSentAt ? `Last emailed ${formatDate(order.invoiceSentAt)}` : "Invoice not emailed yet"}</p>
                  </td>
                </tr>
              ))}
              {visibleOrders.length === 0 && (
                <tr>
                  <td data-label="" colSpan={7} className="px-5 py-10 text-center text-sm font-bold text-slate-500">
                    No online billing orders found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {selectedOrder && (
        <div className="fixed inset-0 z-[100] overflow-y-auto bg-slate-950/60 p-3 backdrop-blur-sm sm:p-6" role="dialog" aria-modal="true" aria-labelledby="invoice-preview-title" data-testid="billing-invoice-modal">
          <div className="mx-auto flex min-h-full max-w-4xl items-center justify-center">
            <article className="w-full overflow-hidden rounded-3xl bg-white shadow-2xl ring-1 ring-white/20">
              <header className="flex items-start justify-between gap-4 bg-gradient-to-r from-slate-950 via-slate-900 to-[#2f5bea] p-5 text-white sm:p-7">
                <div className="flex min-w-0 items-center gap-4">
                  <span className="grid h-16 w-16 shrink-0 place-items-center rounded-2xl bg-white shadow-lg"><img src={logo} alt="BuyyTech" className="h-14 w-14 object-contain" /></span>
                  <div className="min-w-0"><p className="text-[10px] font-black uppercase tracking-[0.2em] text-orange-300">Official Online Invoice</p><h3 id="invoice-preview-title" className="mt-1 text-2xl font-black sm:text-3xl">Tax Invoice</h3><p className="mt-1 break-all text-xs font-bold text-white/65">{invoiceNumber(selectedOrder)}</p></div>
                </div>
                <button type="button" onClick={() => setSelectedOrder(null)} aria-label="Close invoice preview" className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-white/10 text-white ring-1 ring-white/20 transition hover:bg-red-600"><X size={20} /></button>
              </header>

              <div className="max-h-[72vh] overflow-y-auto p-4 sm:p-7">
                <section className="grid gap-4 border-b border-slate-200 pb-5 lg:grid-cols-[minmax(0,1fr)_280px]">
                  <div><h4 className="text-xl font-black text-slate-950">BuyyTech</h4><p className="mt-2 max-w-xl text-xs font-semibold leading-5 text-slate-500">BuyyTech Online Store</p><p className="mt-1 break-all text-xs font-bold text-[#2f5bea]">support@buyytech.com · +91 98765 43210</p></div>
                  <div className="rounded-2xl bg-slate-50 p-4 text-xs font-semibold text-slate-600"><div className="flex justify-between gap-3"><span>Order ID</span><b className="break-all text-right text-slate-950">{selectedOrder.orderCode || selectedOrder._id}</b></div><div className="mt-2 flex justify-between gap-3"><span>Order Date</span><b className="text-right text-slate-950">{selectedOrder.date || "-"} {selectedOrder.time || ""}</b></div><div className="mt-2 flex justify-between gap-3"><span>Payment</span><b className="text-right text-emerald-700">{selectedOrder.paymentMethod || "Online"} / {selectedOrder.paymentStatus || "-"}</b></div></div>
                </section>

                <section className="mt-5 grid gap-4 sm:grid-cols-2">
                  <div className="rounded-2xl border border-slate-200 p-4"><p className="text-[10px] font-black uppercase tracking-[0.14em] text-[#2f5bea]">Bill To</p><p className="mt-2 font-black text-slate-900">{selectedOrder.customer}</p><p className="mt-1 text-sm font-semibold text-slate-500">{selectedOrder.phone || "-"}</p><p className="mt-1 break-all text-sm font-semibold text-slate-500">{selectedOrder.email || "-"}</p></div>
                  <div className="rounded-2xl border border-slate-200 p-4"><p className="text-[10px] font-black uppercase tracking-[0.14em] text-[#2f5bea]">Delivery Address</p><p className="mt-2 whitespace-pre-wrap text-sm font-semibold leading-6 text-slate-600">{selectedOrder.address || "-"}</p><span className="mt-3 inline-flex rounded-full bg-emerald-50 px-3 py-1 text-[10px] font-black uppercase text-emerald-700">{selectedOrder.status}</span></div>
                </section>

                <div className="mt-5 overflow-x-auto rounded-2xl border border-slate-200">
                  <table className="w-full min-w-[620px] text-left text-sm">
                    <thead className="bg-[#eef4ff] text-[10px] uppercase tracking-[0.12em] text-[#2f5bea]"><tr><th className="px-4 py-3">Item Description</th><th className="px-4 py-3 text-center">Qty</th><th className="px-4 py-3 text-right">Rate</th><th className="px-4 py-3 text-right">Amount</th></tr></thead>
                    <tbody>{getBillItems(selectedOrder).map((item, index) => <tr key={`${item.code}-${item.name}-${index}`} className="border-t border-slate-100"><td className="px-4 py-3"><p className="font-bold text-slate-800">{item.name}</p><p className="mt-1 text-[10px] font-bold text-slate-400">{item.code} · Size {item.size}</p></td><td className="px-4 py-3 text-center font-semibold text-slate-500">{item.quantity}</td><td className="px-4 py-3 text-right font-semibold text-slate-500">{money(item.price)}</td><td className="px-4 py-3 text-right font-extrabold text-slate-900">{money(item.total)}</td></tr>)}</tbody>
                  </table>
                </div>

                <div className="mt-5 grid gap-4 sm:grid-cols-[minmax(0,1fr)_320px]">
                  <div className="rounded-2xl border border-emerald-100 bg-emerald-50 p-4"><p className="flex items-center gap-2 text-sm font-black text-emerald-800"><ShieldCheck size={18} /> Payment Verified Invoice</p><p className="mt-2 text-xs font-semibold leading-5 text-emerald-700">Computer-generated invoice. Keep the Order ID for support, returns, or replacement requests.</p><p className="mt-3 text-[10px] font-black uppercase tracking-wider text-emerald-600">Email Status</p><p className="mt-1 text-xs font-bold text-emerald-800">{selectedOrder.invoiceSentAt ? `Last sent ${formatDate(selectedOrder.invoiceSentAt)} · ${selectedOrder.invoiceSendCount || 1} time(s)` : "Not sent yet"}</p></div>
                  <div className="rounded-2xl bg-slate-950 p-5 text-white"><div className="flex justify-between text-sm text-white/70"><span>Subtotal</span><b>{money(selectedOrder.subtotal || Number(selectedOrder.amount || 0) + Number(selectedOrder.couponDiscount || 0))}</b></div>{Number(selectedOrder.couponDiscount || 0) > 0 && <div className="mt-2 flex justify-between text-sm text-emerald-300"><span>Coupon Discount</span><b>- {money(selectedOrder.couponDiscount)}</b></div>}<div className="my-4 border-t border-white/15" /><div className="flex items-end justify-between gap-3"><span className="text-xs font-black uppercase tracking-wider text-white/60">Grand Total</span><span className="text-2xl font-black">{money(selectedOrder.amount)}</span></div></div>
                </div>
              </div>

              <footer className="grid gap-2 border-t border-slate-200 bg-slate-50 p-4 sm:grid-cols-3 sm:p-5">
                <button type="button" onClick={() => setSelectedOrder(null)} className="h-11 rounded-xl border border-slate-200 bg-white px-5 text-sm font-extrabold text-slate-700 transition hover:bg-slate-900 hover:text-white">Close</button>
                <button type="button" onClick={() => openBillPdf(selectedOrder)} className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-slate-950 px-5 text-sm font-extrabold text-white transition hover:bg-[#2f5bea]"><Printer size={17} /> Print / Save PDF</button>
                <button type="button" onClick={() => sendInvoice(selectedOrder)} disabled={sendingId === selectedOrder._id || !selectedOrder.email || selectedOrder.paymentStatus !== "Verified"} className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-amber-500 px-5 text-sm font-extrabold text-white transition hover:bg-[#2f5bea] disabled:opacity-45"><Send size={17} /> {sendingId === selectedOrder._id ? "Sending Invoice..." : "Send to Customer"}</button>
              </footer>
            </article>
          </div>
        </div>
      )}
    </section>
  );
}

