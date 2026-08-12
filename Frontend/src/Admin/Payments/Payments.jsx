import { useCallback, useEffect, useMemo, useState } from "react";
import { CreditCard, RefreshCw, Search } from "lucide-react";
import { apiRequest } from "../../utils/api";
import { useAdminToast } from "../components/useAdminToast";

const money = (value) => `Rs. ${Number(value || 0).toLocaleString("en-IN")}`;
const paymentFilters = [
  { label: "All", status: "All" },
  { label: "Refund", status: "Refunded" },
  { label: "Failed", status: "Failed" },
  { label: "Pending", status: "Pending" },
  { label: "Confirm", status: "Verified" },
];
const transactionToPaymentStatus = {
  Created: "Pending",
  Completed: "Verified",
  Failed: "Failed",
  Refunded: "Refunded",
};
const statusClass = {
  Pending: "bg-amber-50 text-amber-700 ring-amber-200",
  Created: "bg-amber-50 text-amber-700 ring-amber-200",
  Verified: "bg-green-50 text-green-700 ring-green-200",
  Completed: "bg-green-50 text-green-700 ring-green-200",
  Failed: "bg-red-50 text-red-700 ring-red-200",
  Refunded: "bg-blue-50 text-blue-700 ring-blue-200",
  Cancelled: "bg-slate-100 text-slate-600 ring-slate-200",
};

const paymentStatusFor = (transaction = {}) =>
  transaction.paymentStatus || transactionToPaymentStatus[transaction.status] || "Pending";
const badgeClassFor = (status) =>
  statusClass[status] || "bg-slate-100 text-slate-600 ring-slate-200";
const formatDate = (value) =>
  value ? new Date(value).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" }) : "-";
const initialStatusForView = (view) => {
  const statusByView = {
    all: "All",
    refund: "Refunded",
    refunded: "Refunded",
    failed: "Failed",
    cancelled: "Failed",
    pending: "Pending",
    confirm: "Verified",
    confirmed: "Verified",
  };
  return statusByView[view] || "All";
};

export default function Payments({ view = "all" }) {
  const [transactions, setTransactions] = useState([]);
  const setMessage = useAdminToast();
  const [activeStatus, setActiveStatus] = useState(() => initialStatusForView(view));
  const [searchQuery, setSearchQuery] = useState("");

  const loadPaymentData = useCallback(async () => {
    try {
      const transactionsResult = await apiRequest("/payments/transactions");
      setTransactions(transactionsResult.data || []);
      setMessage("");
    } catch (error) {
      setMessage(error.message || "Payment data could not be loaded.");
    }
  }, [setMessage]);

  useEffect(() => {
    void Promise.resolve().then(loadPaymentData);
  }, [loadPaymentData]);

  const stats = useMemo(
    () =>
      paymentFilters.slice(1).reduce(
        (summary, filter) => ({
          ...summary,
          [filter.status]: transactions.filter(
            (transaction) => paymentStatusFor(transaction) === filter.status
          ).length,
        }),
        { All: transactions.length }
      ),
    [transactions]
  );

  const filteredTransactions = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return transactions.filter((transaction) => {
      const statusMatches = activeStatus === "All" || paymentStatusFor(transaction) === activeStatus;
      if (!statusMatches) return false;
      if (!query) return true;
      return [
        transaction.paymentId,
        transaction.razorpayOrderId,
        transaction.orderCode,
        transaction.customer,
        transaction.email,
        transaction.phone,
        transaction.paymentMethod,
      ].some((value) => String(value || "").toLowerCase().includes(query));
    });
  }, [activeStatus, searchQuery, transactions]);
  const paymentListTitle =
    activeStatus === "All"
      ? "All Payments"
      : activeStatus === "Verified"
        ? "Confirm Payments"
        : activeStatus === "Failed"
          ? "Failed Payments"
          : activeStatus === "Refunded"
            ? "Refund Payments"
            : "Pending Payments";

  return (
    <section>
      <div className="mb-5 flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-950">Payments</h2>
          <p className="mt-1 text-sm font-semibold text-slate-500">
            View and filter every customer payment and order status.
          </p>
        </div>
        <button
          type="button"
          onClick={loadPaymentData}
          className="flex h-11 items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 text-sm font-extrabold text-slate-700 transition hover:border-[#13b981] hover:bg-[#eef4ff] hover:text-[#2f5bea]"
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      <section className="mb-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
        {paymentFilters.map((filter) => (
          <button
            key={filter.status}
            type="button"
            onClick={() => setActiveStatus(filter.status)}
            className={`rounded-2xl border bg-white p-4 text-left shadow-sm transition ${
              activeStatus === filter.status
                ? "border-[#13b981] ring-2 ring-[#13b981]/15"
                : "border-slate-200 hover:border-[#13b981]/50"
            }`}
          >
            <p className="text-xs font-extrabold uppercase tracking-[0.12em] text-slate-400">
              {filter.label} Payments
            </p>
            <p className="mt-2 text-2xl font-extrabold text-slate-950">{stats[filter.status] || 0}</p>
          </button>
        ))}
      </section>

      <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-100 px-5 py-4">
            <div className="flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#eef4ff] text-[#2f5bea]">
                <CreditCard size={20} />
              </span>
              <div>
                <h3 className="text-lg font-extrabold text-slate-950">{paymentListTitle}</h3>
                <p className="text-xs font-bold text-slate-500">Order payments and Razorpay attempts with complete statuses.</p>
              </div>
            </div>
            <label className="relative mt-4 block">
              <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                placeholder="Search payment, order, customer, email or phone"
                aria-label="Search customer payments"
                className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 pl-10 pr-4 text-sm font-semibold outline-none transition focus:border-[#13b981] focus:bg-white"
              />
            </label>
          </div>
          <div className="overflow-x-auto">
            <table className="admin-responsive-table w-full min-w-[1180px] text-left">
              <thead>
                <tr className="border-b border-slate-100 text-xs uppercase tracking-[0.12em] text-slate-400">
                  <th className="px-5 py-4 font-extrabold">Payment ID</th>
                  <th className="px-5 py-4 font-extrabold">Order</th>
                  <th className="px-5 py-4 font-extrabold">Customer</th>
                  <th className="px-5 py-4 font-extrabold">Method</th>
                  <th className="px-5 py-4 font-extrabold">Payment Status</th>
                  <th className="px-5 py-4 font-extrabold">Gateway Status</th>
                  <th className="px-5 py-4 font-extrabold">Order Status</th>
                  <th className="px-5 py-4 font-extrabold">Amount</th>
                  <th className="px-5 py-4 font-extrabold">Date</th>
                </tr>
              </thead>
              <tbody>
                {filteredTransactions.map((transaction) => (
                  <tr key={transaction._id} className="border-b border-slate-100 text-sm">
                    <td data-label="Payment ID" className="px-5 py-4 font-extrabold text-slate-950">{transaction.paymentId || transaction.razorpayOrderId || "-"}</td>
                    <td data-label="Order" className="px-5 py-4 font-semibold text-slate-600">{transaction.orderCode || "-"}</td>
                    <td data-label="Customer" className="px-5 py-4">
                      <p className="font-extrabold text-slate-800">{transaction.customer || "-"}</p>
                      <p className="text-xs font-semibold text-slate-500">{transaction.email || "-"}</p>
                      <p className="text-xs font-semibold text-slate-400">{transaction.phone || "-"}</p>
                    </td>
                    <td data-label="Method" className="px-5 py-4">
                      <p className="font-bold text-slate-700">{transaction.paymentMethod || transaction.method || "-"}</p>
                      <p className="text-xs font-semibold text-slate-400">{transaction.mode || "-"}</p>
                    </td>
                    <td data-label="Payment Status" className="px-5 py-4">
                      <span className={`inline-flex rounded-full px-3 py-1 text-xs font-extrabold ring-1 ${badgeClassFor(paymentStatusFor(transaction))}`}>
                        {paymentStatusFor(transaction)}
                      </span>
                    </td>
                    <td data-label="Gateway Status" className="px-5 py-4">
                      <span className={`inline-flex rounded-full px-3 py-1 text-xs font-extrabold ring-1 ${badgeClassFor(transaction.gatewayStatus || transaction.status)}`}>
                        {transaction.gatewayStatus || transaction.status || "-"}
                      </span>
                    </td>
                    <td data-label="Order Status" className="px-5 py-4 font-bold text-slate-600">{transaction.orderStatus || "-"}</td>
                    <td data-label="Amount" className="px-5 py-4 font-extrabold text-[#2f5bea]">{money(transaction.amount)}</td>
                    <td data-label="Date" className="px-5 py-4 text-xs font-semibold text-slate-500">{formatDate(transaction.createdAt)}</td>
                  </tr>
                ))}
                {filteredTransactions.length === 0 && (
                  <tr>
                    <td data-label="" colSpan={9} className="px-5 py-10 text-center text-sm font-bold text-slate-500">
                      {transactions.length ? "No payments found for this filter." : "No customer payments yet."}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
      </section>
    </section>
  );
}

