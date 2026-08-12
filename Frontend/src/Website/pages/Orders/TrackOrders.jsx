import { useNavigate } from 'react-router-dom'
import { Package, Search, Clock, CheckCircle, Truck, MapPin } from 'lucide-react'
import { useUser } from '../../context/UserContext'

const ORDER_STATUSES = {
  pending: { label: 'Pending', color: 'bg-yellow-100 text-yellow-700', icon: Clock },
  processing: { label: 'Processing', color: 'bg-blue-100 text-blue-700', icon: Package },
  shipped: { label: 'Shipped', color: 'bg-indigo-100 text-indigo-700', icon: Truck },
  delivered: { label: 'Delivered', color: 'bg-emerald-100 text-emerald-700', icon: CheckCircle },
}

export default function TrackOrders() {
  const navigate = useNavigate()
  const { user, orders } = useUser()

  if (!user && orders.length === 0) {
    return (
      <div className="min-h-screen bg-white text-slate-950">
        <section className="px-4 py-16 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl rounded-[28px] border border-slate-200 bg-slate-50 px-8 py-12 text-center shadow-[0_18px_40px_rgba(15,23,42,0.08)]">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-blue-600">Access Required</p>
            <h1 className="mt-3 text-2xl font-bold tracking-[-0.04em] text-slate-950">Please sign in first</h1>
            <p className="mt-3 text-sm text-slate-600">You need to be logged in to track your orders</p>
            <div className="mt-6 flex gap-3 justify-center sm:flex-row">
              <button
                onClick={() => navigate('/login')}
                className="rounded-[14px] bg-blue-600 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
              >
                Sign In
              </button>
              <button
                onClick={() => navigate('/register')}
                className="rounded-[14px] border border-blue-200 px-6 py-2.5 text-sm font-semibold text-blue-600 transition hover:bg-blue-50"
              >
                Create Account
              </button>
            </div>
          </div>
        </section>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-white text-slate-950">
      <main className="px-4 py-12 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-4xl">
          {/* Header */}
          <div className="mb-8">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-blue-600">Order Management</p>
            <h1 className="mt-2 text-3xl font-bold tracking-[-0.04em] text-slate-950">Track Your Orders</h1>
            <p className="mt-2 text-sm text-slate-600">View and manage your orders in one place</p>
          </div>

          {/* Search */}
          <div className="mb-8 flex gap-2 rounded-[16px] border border-slate-200 bg-white p-3 shadow-[0_8px_16px_rgba(15,23,42,0.04)]">
            <Search className="h-5 w-5 text-slate-400 shrink-0" />
            <input
              type="text"
              placeholder="Search by Order ID or product name..."
              className="flex-1 bg-transparent text-sm outline-none placeholder:text-slate-400"
            />
          </div>

          {/* Orders List */}
          <div className="space-y-4">
            {orders.map((order) => {
              const statusInfo = ORDER_STATUSES[order.status]
              const StatusIcon = statusInfo.icon

              return (
                <div key={order.id} className="overflow-hidden rounded-[20px] border border-slate-200 bg-white shadow-[0_8px_16px_rgba(15,23,42,0.04)]">
                  {/* Order Header */}
                  <div className="flex items-center justify-between gap-4 border-b border-slate-100 bg-slate-50 px-5 py-4 sm:px-6">
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-600">Order ID</p>
                      <p className="mt-1 text-sm font-bold text-slate-950">{order.id}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-600">Ordered</p>
                      <p className="mt-1 text-sm font-semibold text-slate-950">{order.date}</p>
                    </div>
                    <div className={`flex items-center gap-2 rounded-full px-3 py-1.5 ${statusInfo.color}`}>
                      <StatusIcon className="h-3.5 w-3.5" />
                      <span className="text-xs font-bold">{statusInfo.label}</span>
                    </div>
                  </div>

                  {/* Order Items */}
                  <div className="px-5 py-4 sm:px-6">
                    <div className="space-y-3">
                      {order.items.map((item, idx) => (
                        <div key={idx} className="flex items-center justify-between">
                          <div>
                            <p className="font-semibold text-slate-900">{item.name}</p>
                            <p className="mt-0.5 text-xs text-slate-600">Qty: {item.quantity || item.qty || 1}</p>
                          </div>
                          <p className="font-semibold text-slate-950">{item.price}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Order Footer */}
                  <div className="border-t border-slate-100 bg-slate-50 px-5 py-4 sm:px-6">
                    <div className="flex items-center justify-between gap-4 mb-4">
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-600">Total</p>
                        <p className="mt-1 text-lg font-bold text-slate-950">{order.total}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-600">Est. Delivery</p>
                        <p className="mt-1 text-sm font-semibold text-slate-950">{order.estimatedDelivery}</p>
                      </div>
                    </div>

                    {/* Timeline */}
                    <div className="flex items-center gap-2 rounded-[12px] bg-white p-3">
                      <MapPin className="h-4 w-4 text-blue-600 shrink-0" />
                      <p className="text-xs text-slate-700">
                        {order.status === 'delivered'
                          ? 'Delivered to your address'
                          : order.status === 'shipped'
                            ? 'In transit to your location'
                            : 'Order is being prepared for shipment'}
                      </p>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>

          {/* Empty State */}
          {orders.length === 0 && (
            <div className="rounded-[24px] border border-slate-200 bg-slate-50 p-12 text-center">
              <Package className="mx-auto h-12 w-12 text-slate-400" />
              <h2 className="mt-4 text-lg font-bold text-slate-950">No orders yet</h2>
              <p className="mt-2 text-sm text-slate-600">You haven't placed any orders yet. Start shopping now!</p>
              <button
                onClick={() => navigate('/')}
                className="mt-6 rounded-[12px] bg-blue-600 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
              >
                Start Shopping
              </button>
            </div>
          )}

          {/* Help Section */}
          <div className="mt-12 rounded-[20px] border border-slate-200 bg-gradient-to-r from-blue-50 to-indigo-50 p-6 sm:p-8">
            <h3 className="font-bold text-slate-950">Need Help?</h3>
            <p className="mt-2 text-sm text-slate-600">
              If you have any questions about your orders or need assistance, please contact our support team at support@buyytech.com
            </p>
            <button
              onClick={() => navigate('/support')}
              className="mt-4 rounded-[12px] bg-blue-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-blue-700"
            >
              Contact Support
            </button>
          </div>
        </div>
      </main>
    </div>
  )
}
