import { useMemo, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useUser } from '../../context/UserContext'
import { calculateCartSummary, formatPrice } from '../../utils/commerce'

export default function Payment() {
  const navigate = useNavigate()
  const location = useLocation()
  const { user, cart, placeOrder, savedLocation } = useUser()
  const checkoutItems = useMemo(() => location.state?.items || cart, [cart, location.state?.items])
  const summary = calculateCartSummary(checkoutItems)
  const [paymentMethod, setPaymentMethod] = useState('UPI / Card')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [form, setForm] = useState({
    fullName: user?.name || '',
    email: user?.email || '',
    address: user?.address || savedLocation?.fullAddress || savedLocation?.label || '',
  })

  if (checkoutItems.length === 0) {
    return (
      <main className="min-h-screen bg-white text-slate-950">
        <section className="px-4 py-12 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-3xl rounded-[32px] border border-slate-200 bg-slate-50 px-8 py-14 text-center shadow-[0_18px_40px_rgba(15,23,42,0.05)]">
            <h1 className="text-[28px] font-bold tracking-[-0.04em] text-slate-950">No payment items found</h1>
            <p className="mt-3 text-[15px] text-slate-600">Add products to cart or use Buy Now to continue payment.</p>
            <button
              type="button"
              onClick={() => navigate('/shop')}
              className="mt-6 rounded-[16px] bg-blue-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
            >
              Continue Shopping
            </button>
          </div>
        </section>
      </main>
    )
  }

  const handleConfirmPayment = (event) => {
    event.preventDefault()
    if (!form.fullName.trim() || !form.email.trim() || !form.address.trim()) return

    setIsSubmitting(true)
    const order = placeOrder({
      items: checkoutItems,
      paymentMethod,
      billingName: form.fullName.trim(),
      billingEmail: form.email.trim(),
    })

    navigate('/orders', { state: { orderId: order.id } })
  }

  return (
    <main className="min-h-screen bg-white text-slate-950">
      <section className="px-4 py-8 sm:px-6 lg:px-8 xl:px-10 2xl:px-14">
        <div className="mx-auto max-w-7xl">
          <div className="mb-8">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-blue-600">Secure Payment</p>
            <h1 className="mt-2 text-[30px] font-bold tracking-[-0.05em] text-slate-950">Complete your order</h1>
          </div>

          <div className="grid gap-6 xl:grid-cols-[1.15fr_0.85fr]">
            <form onSubmit={handleConfirmPayment} className="rounded-[30px] border border-slate-200 bg-[linear-gradient(180deg,#ffffff,#f8fbff)] p-6 shadow-[0_18px_40px_rgba(15,23,42,0.06)]">
              <h2 className="text-[22px] font-bold text-slate-950">Billing details</h2>
              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">Full name</label>
                  <input
                    value={form.fullName}
                    onChange={(e) => setForm((current) => ({ ...current, fullName: e.target.value }))}
                    className="w-full rounded-[14px] border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">Email</label>
                  <input
                    value={form.email}
                    onChange={(e) => setForm((current) => ({ ...current, email: e.target.value }))}
                    className="w-full rounded-[14px] border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
                  />
                </div>
              </div>

              <div className="mt-4">
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">Delivery address / area</label>
                <textarea
                  rows="4"
                  value={form.address}
                  onChange={(e) => setForm((current) => ({ ...current, address: e.target.value }))}
                  className="w-full rounded-[14px] border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              <div className="mt-6">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-blue-600">Payment method</p>
                <div className="mt-3 grid gap-3 sm:grid-cols-3">
                  {['UPI / Card', 'Cash on Delivery', 'Net Banking'].map((method) => (
                    <button
                      key={method}
                      type="button"
                      onClick={() => setPaymentMethod(method)}
                      className={`rounded-[16px] border px-4 py-3 text-sm font-semibold transition ${
                        paymentMethod === method
                          ? 'border-blue-500 bg-blue-50 text-blue-700'
                          : 'border-slate-200 bg-white text-slate-700 hover:border-blue-200'
                      }`}
                    >
                      {method}
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="mt-8 w-full rounded-[16px] bg-slate-950 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:opacity-60"
              >
                {isSubmitting ? 'Confirming payment...' : 'Confirm Payment'}
              </button>
            </form>

            <aside className="rounded-[30px] border border-slate-200 bg-white p-6 shadow-[0_18px_40px_rgba(15,23,42,0.06)] xl:sticky xl:top-[120px] xl:h-fit">
              <h2 className="text-[22px] font-bold text-slate-950">Order summary</h2>
              <div className="mt-5 space-y-4">
                {checkoutItems.map((item) => (
                  <div key={item.name} className="flex items-center gap-3 rounded-[18px] border border-slate-200 bg-slate-50 p-3">
                    <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-[14px] bg-white">
                      <img src={item.image} alt={item.name} className="max-h-full w-auto object-contain" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-semibold text-slate-900">{item.name}</p>
                      <p className="text-xs text-slate-500">Qty: {item.quantity || 1}</p>
                    </div>
                    <p className="font-semibold text-slate-900">{item.price}</p>
                  </div>
                ))}
              </div>

              <div className="mt-6 space-y-3 border-t border-slate-200 pt-5 text-sm text-slate-600">
                <div className="flex items-center justify-between">
                  <span>Subtotal</span>
                  <span className="font-semibold text-slate-900">{formatPrice(summary.subtotal)}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span>Tax</span>
                  <span className="font-semibold text-slate-900">{formatPrice(summary.tax)}</span>
                </div>
                <div className="flex items-center justify-between text-[18px] font-bold text-slate-950">
                  <span>Total</span>
                  <span>{formatPrice(summary.total)}</span>
                </div>
              </div>
            </aside>
          </div>
        </div>
      </section>
    </main>
  )
}
