import { Link, useLocation } from 'react-router-dom'
import { useUser } from '../../context/UserContext'

export default function Orders() {
  const location = useLocation()
  const { orders } = useUser()
  const latestOrderId = location.state?.orderId

  return (
    <main className="min-h-screen bg-white text-slate-950">
      <section className="px-4 py-8 sm:px-6 lg:px-8 xl:px-10 2xl:px-14">
        <div className="mx-auto max-w-6xl">
          <div className="mb-8">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-blue-600">My Orders</p>
            <h1 className="mt-2 text-[30px] font-bold tracking-[-0.05em] text-slate-950">Your confirmed orders</h1>
            {latestOrderId ? (
              <p className="mt-2 text-sm text-emerald-600">Payment confirmed. Order {latestOrderId} added successfully.</p>
            ) : null}
          </div>

          {orders.length === 0 ? (
            <div className="rounded-[32px] border border-slate-200 bg-slate-50 px-8 py-14 text-center shadow-[0_18px_40px_rgba(15,23,42,0.05)]">
              <h2 className="text-[26px] font-bold text-slate-950">No orders yet</h2>
              <p className="mt-3 text-[15px] text-slate-600">Once payment is confirmed, your orders will appear here.</p>
              <Link
                to="/shop"
                className="mt-6 inline-flex rounded-[16px] bg-blue-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
              >
                Start Shopping
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {orders.map((order) => (
                <article key={order.id} className="rounded-[28px] border border-slate-200 bg-white p-5 shadow-[0_14px_32px_rgba(15,23,42,0.05)]">
                  <div className="flex flex-col gap-3 border-b border-slate-100 pb-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-blue-600">Order ID</p>
                      <h2 className="mt-1 text-[20px] font-bold text-slate-950">{order.id}</h2>
                    </div>
                    <div className="text-sm text-slate-600">
                      <p>Placed on {order.date}</p>
                      <p className="font-semibold text-slate-900">{order.total}</p>
                    </div>
                  </div>

                  <div className="mt-4 grid gap-4 lg:grid-cols-[1fr_auto]">
                    <div className="space-y-3">
                      {order.items.map((item) => (
                        <div key={`${order.id}-${item.name}`} className="flex items-center justify-between rounded-[18px] bg-slate-50 px-4 py-3">
                          <div>
                            <p className="font-semibold text-slate-900">{item.name}</p>
                            <p className="text-xs text-slate-500">Qty: {item.quantity || 1}</p>
                          </div>
                          <p className="font-semibold text-slate-900">{item.price}</p>
                        </div>
                      ))}
                    </div>

                    <div className="min-w-[220px] rounded-[20px] border border-slate-200 bg-[linear-gradient(180deg,#ffffff,#f8fbff)] p-4">
                      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">Delivery area</p>
                      <p className="mt-2 font-semibold text-slate-900">{order.location}</p>
                      <p className="mt-4 text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">Payment</p>
                      <p className="mt-2 font-semibold text-slate-900">{order.paymentMethod}</p>
                      <Link
                        to="/track-orders"
                        className="mt-5 inline-flex rounded-[14px] bg-blue-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-blue-700"
                      >
                        Track this order
                      </Link>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
    </main>
  )
}
