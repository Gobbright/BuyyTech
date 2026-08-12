import { useEffect, useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import {
  Edit3,
  Image,
  PackageCheck,
  RotateCcw,
  ShoppingCart,
  Truck,
  UserRoundCheck,
  Video,
  X,
  XCircle,
} from "lucide-react";
import { apiRequest, assetUrl } from "../../utils/api";
import { useAdminToast } from "../components/useAdminToast";

const categoryFilters = ["All Category", "Mobiles", "Laptops", "Audio", "Accessories", "Smart Home"];
const returnStatuses = ["Requested", "Approved", "Rejected", "Picked Up", "Completed"];

const statusStyles = {
  Pending: "bg-yellow-50 text-yellow-700",
  Confirmed: "bg-blue-50 text-blue-700",
  Packed: "bg-purple-50 text-purple-700",
  Shipped: "bg-cyan-50 text-cyan-700",
  Delivered: "bg-green-50 text-green-700",
  Cancelled: "bg-red-50 text-red-700",
};

const partnerValue = (order) =>
  typeof order?.deliveryPartnerId === "object"
    ? String(order.deliveryPartnerId?._id || "")
    : String(order?.deliveryPartnerId || "");

const partnerName = (order) =>
  typeof order?.deliveryPartnerId === "object"
    ? order.deliveryPartnerId?.name || "Assigned partner"
    : order?.deliveryPartnerId
      ? "Assigned partner"
      : "Not assigned";

const formatMoney = (value) => `Rs. ${Number(value || 0).toLocaleString("en-IN")}`;

export default function Orders() {
  const { status } = useParams();
  const activeCategory = status ? decodeURIComponent(status) : "Overall";
  const [orderList, setOrderList] = useState([]);
  const [deliveryPartners, setDeliveryPartners] = useState([]);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [draftStatus, setDraftStatus] = useState("Pending");
  const [selectedPartnerId, setSelectedPartnerId] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All Category");
  const [dateFilter, setDateFilter] = useState("");
  const setMessage = useAdminToast();
  const [busyAction, setBusyAction] = useState("");

  useEffect(() => {
    let active = true;
    Promise.all([apiRequest("/orders"), apiRequest("/orders/delivery-partners")])
      .then(([ordersResult, partnersResult]) => {
        if (!active) return;
        setOrderList(ordersResult.data || []);
        setDeliveryPartners(partnersResult.data || []);
      })
      .catch((error) => {
        if (!active) return;
        setOrderList([]);
        setDeliveryPartners([]);
        setMessage(error.message || "Orders load failed.");
      });
    return () => {
      active = false;
    };
  }, [setMessage]);

  const openOrder = (order) => {
    setSelectedOrder(order);
    setDraftStatus(order.status);
    setSelectedPartnerId(partnerValue(order));
    setMessage("");
  };

  const replaceOrder = (updatedOrder) => {
    setOrderList((orders) => orders.map((order) => (order._id === updatedOrder._id ? updatedOrder : order)));
    setSelectedOrder(updatedOrder);
    setDraftStatus(updatedOrder.status);
    setSelectedPartnerId(partnerValue(updatedOrder));
  };

  const statusFilteredOrders = useMemo(
    () => activeCategory === "Overall"
      ? orderList
      : orderList.filter((order) =>
          activeCategory === "Shipped"
            ? ["Shipped", "Packed"].includes(order.status)
            : order.status === activeCategory
        ),
    [activeCategory, orderList]
  );

  const visibleOrders = useMemo(() => {
    const categoryOrders = categoryFilter === "All Category"
      ? statusFilteredOrders
      : statusFilteredOrders.filter((order) => order.category === categoryFilter);
    return dateFilter ? categoryOrders.filter((order) => order.date === dateFilter) : categoryOrders;
  }, [categoryFilter, dateFilter, statusFilteredOrders]);

  const statusCounts = orderList.reduce((counts, order) => {
    counts[order.status] = (counts[order.status] || 0) + 1;
    return counts;
  }, {});
  const requestedAfterSales = orderList.filter((order) => order.returnRequest?.status === "Requested").length;

  const summaryCards = [
    { label: "Total Orders", value: orderList.length, icon: ShoppingCart },
    { label: "Shipped", value: (statusCounts.Shipped || 0) + (statusCounts.Packed || 0), icon: PackageCheck },
    { label: "Delivered", value: statusCounts.Delivered || 0, icon: Truck },
    { label: "Return Requests", value: requestedAfterSales, icon: RotateCcw },
    { label: "Cancelled", value: statusCounts.Cancelled || 0, icon: XCircle },
  ];

  const saveOrderStatus = async () => {
    if (!selectedOrder || draftStatus === selectedOrder.status) {
      setMessage("No order status change to save.");
      return;
    }
    try {
      setBusyAction("save");
      const result = await apiRequest(`/orders/${selectedOrder._id}`, {
        method: "PUT",
        body: JSON.stringify({ status: draftStatus }),
      });
      replaceOrder(result.data);
      setMessage(`Order moved to ${result.data.status}.`);
    } catch (error) {
      setMessage(error.message || "Order update failed.");
    } finally {
      setBusyAction("");
    }
  };

  const assignPartner = async () => {
    if (!selectedOrder || !selectedPartnerId) {
      setMessage("Choose a delivery partner first.");
      return;
    }
    try {
      setBusyAction("assign");
      const result = await apiRequest(`/orders/${selectedOrder._id}/assign-delivery`, {
        method: "PUT",
        body: JSON.stringify({ deliveryPartnerId: selectedPartnerId }),
      });
      replaceOrder(result.data);
      setMessage(`Order assigned to ${result.data.deliveryPartnerId?.name || "delivery partner"}.`);
    } catch (error) {
      setMessage(error.message || "Delivery partner assignment failed.");
    } finally {
      setBusyAction("");
    }
  };

  const deleteOrder = async () => {
    if (!selectedOrder) return;
    try {
      setBusyAction("delete");
      await apiRequest(`/orders/${selectedOrder._id}`, { method: "DELETE" });
      setOrderList((orders) => orders.filter((order) => order._id !== selectedOrder._id));
      setSelectedOrder(null);
      setMessage("Order deleted from MongoDB.");
    } catch (error) {
      setMessage(error.message || "Order delete failed.");
    } finally {
      setBusyAction("");
    }
  };

  const updateReturnDraft = (field, value) => {
    setSelectedOrder((order) => order
      ? { ...order, returnRequest: { ...order.returnRequest, [field]: value } }
      : order
    );
  };

  const verifyReturnRequest = async () => {
    if (!selectedOrder?.returnRequest) return;
    try {
      setBusyAction("return");
      const result = await apiRequest("/orders/" + selectedOrder._id + "/return-request", {
        method: "PUT",
        body: JSON.stringify({
          status: selectedOrder.returnRequest.status,
          adminNote: selectedOrder.returnRequest.adminNote || "",
        }),
      });
      replaceOrder(result.data);
      setMessage((result.data.returnRequest?.type || "After-sales") + " request verified and updated.");
    } catch (error) {
      setMessage(error.message || "Return or replacement verification failed.");
    } finally {
      setBusyAction("");
    }
  };

  const immutableDeliveryOrder = ["Shipped", "Delivered"].includes(selectedOrder?.status);
  const canAssign = selectedOrder?.paymentStatus === "Verified"
    && (
      selectedOrder?.status === "Confirmed"
      || (selectedOrder?.status === "Shipped" && selectedOrder?.deliveryStatus === "Ready for Pickup")
    );
  return (
    <div>
      <div className="mb-5">
        <h2 className="text-2xl font-extrabold text-slate-950">{activeCategory} Orders</h2>
        <p className="mt-1 text-sm font-semibold text-slate-500">
          Confirm paid orders, then assign a delivery partner to mark the package Shipped.
        </p>
      </div>

      <div className="hidden gap-4 sm:grid sm:grid-cols-2 xl:grid-cols-5">
        {summaryCards.map(({ label, value, icon: Icon }) => (
          <div key={label} className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#eef4ff] text-[#2f5bea]"><Icon size={22} /></div>
            <h3 className="text-3xl font-extrabold text-slate-950">{value}</h3>
            <p className="mt-1 text-sm font-bold text-slate-500">{label}</p>
          </div>
        ))}
      </div>

      <div className="mt-6 overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-100 px-4 py-4 sm:px-5">
          <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
            <h3 className="text-lg font-extrabold text-slate-950">Order List</h3>
            <div className="flex flex-wrap gap-2">
              {categoryFilters.map((filter) => (
                <button key={filter} type="button" onClick={() => setCategoryFilter(filter)} className={`rounded-full px-4 py-2 text-xs font-extrabold transition ${categoryFilter === filter ? "bg-[#13b981] text-white" : "bg-slate-50 text-slate-600 hover:bg-amber-50 hover:text-amber-700"}`}>{filter}</button>
              ))}
              <input type="date" value={dateFilter} onChange={(event) => setDateFilter(event.target.value)} className="h-10 rounded-full border border-slate-200 bg-slate-50 px-4 text-xs font-extrabold text-slate-600 outline-none focus:border-[#13b981]" />
              {dateFilter && <button type="button" onClick={() => setDateFilter("")} className="h-10 rounded-full bg-amber-50 px-4 text-xs font-extrabold text-amber-700">Clear Date</button>}
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="admin-responsive-table w-full min-w-[900px] text-left">
            <thead><tr className="border-b border-slate-100 text-xs uppercase tracking-[0.12em] text-slate-400">
              <th className="px-5 py-4 font-extrabold">Order ID</th><th className="px-5 py-4 font-extrabold">Customer</th><th className="px-5 py-4 font-extrabold">Product</th><th className="px-5 py-4 font-extrabold">Payment</th><th className="px-5 py-4 font-extrabold">Amount</th><th className="px-5 py-4 font-extrabold">Order</th><th className="px-5 py-4 font-extrabold">After-sales</th><th className="px-5 py-4 font-extrabold">Delivery Partner</th><th className="px-5 py-4 font-extrabold">Edit</th>
            </tr></thead>
            <tbody>
              {visibleOrders.map((order) => (
                <tr key={order._id} className="border-b border-slate-100 text-sm">
                  <td data-label="Order ID" className="px-5 py-4 font-extrabold text-slate-950">{order.orderCode || order._id}</td>
                  <td data-label="Customer" className="px-5 py-4"><div><p className="font-bold text-slate-700">{order.customer}</p><p className="text-xs font-semibold text-slate-500">{order.phone}</p></div></td>
                  <td data-label="Product" className="max-w-[260px] px-5 py-4 font-semibold text-slate-600">{order.product}</td>
                  <td data-label="Payment" className="px-5 py-4"><div><p className="font-bold text-slate-700">{order.paymentMethod || "Razorpay"}</p><p className="text-xs font-semibold text-slate-500">{order.paymentStatus}</p></div></td>
                  <td data-label="Amount" className="px-5 py-4 font-extrabold text-[#2f5bea]">{formatMoney(order.amount)}</td>
                  <td data-label="Status" className="px-5 py-4"><div><span className={`rounded-full px-3 py-1 text-xs font-extrabold ${statusStyles[order.status] || "bg-slate-100 text-slate-700"}`}>{order.status}</span><p className="mt-2 text-xs font-semibold text-slate-500">{order.deliveryStatus}</p></div></td>
                  <td data-label="After-sales" className="px-5 py-4">
                    {order.returnRequest ? (
                      <button type="button" onClick={() => openOrder(order)} className="rounded-full bg-amber-50 px-3 py-1.5 text-xs font-extrabold text-amber-700">
                        {order.returnRequest.type} · {order.returnRequest.status}
                      </button>
                    ) : <span className="text-xs font-bold text-slate-400">No request</span>}
                  </td>
                  <td data-label="Delivery Partner" className="px-5 py-4 font-bold text-slate-600">{partnerName(order)}</td>
                  <td data-label="Action" className="px-5 py-4"><button type="button" onClick={() => openOrder(order)} className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#eef4ff] text-[#2f5bea] transition hover:bg-[#13b981] hover:text-white" aria-label={`Edit ${order.orderCode || order._id}`}><Edit3 size={17} /></button></td>
                </tr>
              ))}
              {!visibleOrders.length && <tr><td data-label="" colSpan={9} className="px-5 py-10 text-center text-sm font-bold text-slate-500">No orders found for selected filters.</td></tr>}
            </tbody>
          </table>
        </div>
      </div>

      {selectedOrder && (
        <div className="fixed inset-0 z-[100] overflow-y-auto bg-slate-950/55 p-3 backdrop-blur-sm sm:p-6" role="dialog" aria-modal="true" aria-labelledby="order-edit-title">
          <div className="mx-auto flex min-h-full max-w-4xl items-center justify-center">
            <div className="w-full max-h-[calc(100vh-1.5rem)] overflow-y-auto rounded-2xl bg-white shadow-2xl sm:max-h-[calc(100vh-3rem)] sm:rounded-3xl">
              <div className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-slate-100 bg-white px-4 py-4 sm:px-6">
                <div><h3 id="order-edit-title" className="text-xl font-extrabold text-slate-950 sm:text-2xl">Edit Order Workflow</h3><p className="mt-1 text-xs font-semibold text-slate-500 sm:text-sm">{selectedOrder.orderCode || selectedOrder._id}</p></div>
                <button type="button" onClick={() => setSelectedOrder(null)} className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-slate-100 text-slate-600" aria-label="Close order editor"><X size={18} /></button>
              </div>

              <div className="space-y-5 p-4 sm:p-6">
                <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {[
                    ["Customer", selectedOrder.customer],
                    ["Phone", selectedOrder.phone],
                    ["Payment", `${selectedOrder.paymentMethod || "Razorpay"} / ${selectedOrder.paymentStatus}`],
                    ["Amount", formatMoney(selectedOrder.amount)],
                    ["Order Status", selectedOrder.status],
                    ["Delivery Status", selectedOrder.deliveryStatus || "Awaiting Confirmation"],
                  ].map(([label, value]) => <div key={label} className="rounded-2xl bg-slate-50 p-4"><p className="text-[11px] font-extrabold uppercase tracking-[0.12em] text-slate-400">{label}</p><p className="mt-1 break-words text-sm font-extrabold text-slate-800">{value || "-"}</p></div>)}
                </section>

                <section className="rounded-2xl border border-slate-200 p-4">
                  <h4 className="text-sm font-black text-slate-950">Delivery Address</h4>
                  <p className="mt-2 whitespace-pre-wrap text-sm font-semibold leading-6 text-slate-600">{selectedOrder.address || "-"}</p>
                </section>

                <section className="rounded-2xl border border-slate-200 p-4">
                  <h4 className="text-sm font-black text-slate-950">Products</h4>
                  <div className="mt-3 grid gap-2">
                    {(selectedOrder.items || []).map((item) => <div key={`${item.productId}-${item.size}`} className="flex flex-col gap-1 rounded-xl bg-slate-50 p-3 text-xs sm:flex-row sm:items-center sm:justify-between"><span className="font-extrabold text-slate-800">{item.name} / {item.productCode}</span><span className="break-all font-bold text-slate-500">ID: {String(item.productId)} · Qty {item.quantity} · {item.size}</span></div>)}
                  </div>
                </section>

                <section className="rounded-2xl border border-blue-200 bg-blue-50 p-4 sm:p-5">
                  <h4 className="text-sm font-black text-blue-950">1. Admin Order Decision</h4>
                  <p className="mt-1 text-xs font-semibold leading-5 text-blue-700">Only Razorpay Verified orders can be confirmed. Shipping and delivery are controlled by the assigned partner.</p>
                  <div className="mt-4 grid gap-3 sm:grid-cols-[1fr_auto]">
                    <select value={draftStatus} onChange={(event) => setDraftStatus(event.target.value)} disabled={immutableDeliveryOrder} className="h-11 rounded-xl border border-blue-200 bg-white px-4 text-sm font-extrabold outline-none disabled:bg-slate-100">
                      {immutableDeliveryOrder ? <option>{selectedOrder.status}</option> : <>{["Pending", "Confirmed", "Cancelled"].map((orderStatus) => <option key={orderStatus} disabled={orderStatus === "Confirmed" && selectedOrder.paymentStatus !== "Verified"}>{orderStatus}</option>)}</>}
                    </select>
                    <button type="button" onClick={saveOrderStatus} disabled={busyAction || immutableDeliveryOrder || draftStatus === selectedOrder.status} className="h-11 rounded-xl bg-blue-700 px-5 text-sm font-extrabold text-white disabled:cursor-not-allowed disabled:opacity-45">Save Status</button>
                  </div>
                </section>

                <section className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4 sm:p-5">
                  <div className="flex items-start gap-3"><UserRoundCheck className="mt-0.5 shrink-0 text-emerald-700" size={20} /><div><h4 className="text-sm font-black text-emerald-950">2. Assign Delivery Partner</h4><p className="mt-1 text-xs font-semibold leading-5 text-emerald-700">Confirmed order assignment ஆன பிறகுதான் அந்த partner dashboard-ல் package தெரியும்.</p></div></div>
                  <div className="mt-4 grid gap-3 sm:grid-cols-[1fr_auto]">
                    <select aria-label="Delivery partner" value={selectedPartnerId} onChange={(event) => setSelectedPartnerId(event.target.value)} disabled={!canAssign || ["Picked Up", "Out for Delivery", "Delivered"].includes(selectedOrder.deliveryStatus)} className="h-11 min-w-0 rounded-xl border border-emerald-200 bg-white px-4 text-sm font-extrabold outline-none disabled:bg-slate-100">
                      <option value="">Select delivery partner</option>
                      {deliveryPartners.map((partner) => <option key={partner._id} value={partner._id}>{partner.name} · {partner.email}</option>)}
                    </select>
                    <button type="button" onClick={assignPartner} disabled={busyAction || !canAssign || !selectedPartnerId || ["Picked Up", "Out for Delivery", "Delivered"].includes(selectedOrder.deliveryStatus)} className="h-11 rounded-xl bg-emerald-700 px-5 text-sm font-extrabold text-white disabled:cursor-not-allowed disabled:opacity-45">{selectedOrder.status === "Confirmed" ? "Assign & Mark Shipped" : "Reassign Partner"}</button>
                  </div>
                  {!canAssign && <p className="mt-3 text-xs font-bold text-emerald-800">Save the paid order as Confirmed first. Assignment will mark it Shipped and add it to the partner Active view.</p>}
                  {canAssign && selectedOrder.deliveryPartnerId && <p className="mt-3 text-xs font-bold text-emerald-800">Current: {partnerName(selectedOrder)} · {selectedOrder.deliveryStatus}</p>}
                </section>

                {selectedOrder.returnRequest && (
                  <section data-testid="orders-return-verification" className="rounded-2xl border border-amber-200 bg-amber-50 p-4 sm:p-5">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <h4 className="flex items-center gap-2 text-sm font-black text-orange-950"><RotateCcw size={18} /> Return / Replacement Verification</h4>
                        <p className="mt-1 text-xs font-semibold text-amber-700">Review the customer evidence and verify this request without leaving Orders.</p>
                      </div>
                      <span className="rounded-full bg-white px-3 py-1.5 text-xs font-black text-amber-700">{selectedOrder.returnRequest.type} · {selectedOrder.returnRequest.status}</span>
                    </div>
                    <div className="mt-4 grid gap-3 sm:grid-cols-2">
                      <div className="rounded-xl bg-white p-3">
                        <p className="text-[10px] font-black uppercase tracking-wider text-slate-400">Reason</p>
                        <p className="mt-2 text-sm font-semibold leading-6 text-slate-700">{selectedOrder.returnRequest.reason || "No reason supplied"}</p>
                      </div>
                      <div className="rounded-xl bg-white p-3">
                        <p className="text-[10px] font-black uppercase tracking-wider text-slate-400">Pickup address</p>
                        <p className="mt-2 whitespace-pre-wrap text-sm font-semibold leading-6 text-slate-700">{selectedOrder.returnRequest.pickupAddress || selectedOrder.address}</p>
                      </div>
                    </div>
                    <div className="mt-3 grid gap-3 sm:grid-cols-2">
                      {selectedOrder.returnRequest.image ? (
                        <a href={assetUrl(selectedOrder.returnRequest.image)} target="_blank" rel="noreferrer" className="rounded-xl bg-white p-2 !no-underline">
                          <img src={assetUrl(selectedOrder.returnRequest.image)} alt={selectedOrder.returnRequest.type + " evidence"} className="h-40 w-full rounded-lg object-cover" />
                          <span className="mt-2 flex items-center gap-2 px-2 text-xs font-bold text-slate-600"><Image size={14} /> View issue image</span>
                        </a>
                      ) : <div className="grid min-h-32 place-items-center rounded-xl bg-white text-xs font-bold text-slate-400">No issue image</div>}
                      {selectedOrder.returnRequest.video ? (
                        <div className="rounded-xl bg-white p-2">
                          <video src={assetUrl(selectedOrder.returnRequest.video)} controls preload="metadata" className="h-40 w-full rounded-lg bg-black object-contain" aria-label={selectedOrder.returnRequest.type + " evidence video"} />
                          <p className="mt-2 flex items-center gap-2 px-2 text-xs font-bold text-slate-600"><Video size={14} /> View issue video</p>
                        </div>
                      ) : <div className="grid min-h-32 place-items-center rounded-xl bg-white text-xs font-bold text-slate-400">No issue video</div>}
                    </div>
                    <div className="mt-4 grid gap-3 sm:grid-cols-[180px_minmax(0,1fr)_auto]">
                      <select aria-label="Return request status" value={selectedOrder.returnRequest.status} onChange={(event) => updateReturnDraft("status", event.target.value)} className="h-11 rounded-xl border border-amber-200 bg-white px-3 text-sm font-extrabold outline-none">
                        {returnStatuses.map((requestStatus) => <option key={requestStatus}>{requestStatus}</option>)}
                      </select>
                      <input aria-label="Return request admin note" value={selectedOrder.returnRequest.adminNote || ""} onChange={(event) => updateReturnDraft("adminNote", event.target.value)} placeholder="Verification note for customer" maxLength={600} className="h-11 min-w-0 rounded-xl border border-amber-200 bg-white px-3 text-sm font-semibold outline-none" />
                      <button type="button" onClick={verifyReturnRequest} disabled={busyAction === "return"} className="h-11 rounded-xl bg-amber-500 px-5 text-sm font-extrabold text-white disabled:opacity-50">{busyAction === "return" ? "Saving..." : "Verify Request"}</button>
                    </div>
                  </section>
                )}

                <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-4 sm:flex-row sm:justify-between">
                  <button type="button" onClick={deleteOrder} disabled={busyAction || selectedOrder.paymentStatus === "Verified" || Boolean(selectedOrder.deliveryPartnerId) || !["Pending", "Cancelled"].includes(selectedOrder.status)} className="h-11 rounded-xl bg-red-50 px-5 text-sm font-extrabold text-red-700 disabled:opacity-40">Delete Order</button>
                  <button type="button" onClick={() => setSelectedOrder(null)} className="h-11 rounded-xl bg-slate-950 px-6 text-sm font-extrabold text-white">Close</button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

