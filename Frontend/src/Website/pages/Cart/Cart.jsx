import { Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { useUser } from '../../context/UserContext'
import { calculateCartSummary, formatPrice, parsePrice } from '../../utils/commerce'

const cartFaqItems = [
  {
    question: 'Can I change quantity before payment?',
    answer: 'Yes. Use the plus and minus controls in your cart to update quantity instantly before continuing to checkout.',
  },
  {
    question: 'Will my cart stay saved if I leave the page?',
    answer: 'Your cart is stored in the current shopping experience, so returning users can continue from where they left off more easily.',
  },
  {
    question: 'Where can I review delivery or policy details?',
    answer: 'Use the support pages for FAQ, privacy, and terms details before placing your order if you need more clarity.',
  },
]

export default function Cart() {
  const navigate = useNavigate()
  const { cart, updateCartQuantity, removeFromCart } = useUser()
  const summary = calculateCartSummary(cart)

  if (cart.length === 0) {
    return (
      <main className="min-h-screen bg-white text-slate-950">
        <section className="px-4 py-10 sm:px-6 lg:px-8 xl:px-10 2xl:px-14">
          <div className="mx-auto max-w-4xl rounded-[32px] border border-slate-200 bg-[linear-gradient(180deg,#ffffff,#f8fbff)] px-8 py-14 text-center shadow-[0_18px_40px_rgba(15,23,42,0.05)]">
            <ShoppingBag className="mx-auto h-12 w-12 text-blue-600" />
            <h1 className="mt-5 text-[30px] font-bold tracking-[-0.04em] text-slate-950">Your cart is empty</h1>
            <p className="mx-auto mt-3 max-w-xl text-[15px] leading-7 text-slate-600">
              Add products to your cart and they will appear here with a full price summary.
            </p>
            <Link
              to="/shop"
              className="mt-7 inline-flex rounded-[16px] bg-blue-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
            >
              Continue Shopping
            </Link>
          </div>
        </section>
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-white text-slate-950">
      <section className="px-4 py-8 sm:px-6 lg:px-8 xl:px-10 2xl:px-14">
        <div className="mx-auto max-w-7xl">
          <div className="mb-8">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-blue-600">Shopping Cart</p>
            <h1 className="mt-2 text-[30px] font-bold tracking-[-0.05em] text-slate-950">Review your cart</h1>
            <p className="mt-2 text-[14px] text-slate-600">Left side-la all cart items, right side-la total price summary.</p>
          </div>

          <div className="grid gap-6 xl:grid-cols-[1.5fr_0.8fr]">
            <div className="space-y-4">
              {cart.map((item) => (
                <article
                  key={item.name}
                  className="grid gap-4 rounded-[28px] border border-slate-200 bg-white p-4 shadow-[0_14px_32px_rgba(15,23,42,0.05)] sm:grid-cols-[120px_1fr]"
                >
                  <div className="flex h-[120px] items-center justify-center rounded-[20px] bg-[radial-gradient(circle_at_top,#eef4ff,transparent_56%),linear-gradient(180deg,#ffffff,#f8fbff)] p-3">
                    <img src={item.image} alt={item.name} className="max-h-full w-auto object-contain" />
                  </div>

                  <div className="flex flex-col gap-3">
                    <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                      <div>
                        <h2 className="text-[18px] font-bold text-slate-950">{item.name}</h2>
                        <p className="mt-1 text-[13px] text-slate-500">{item.spec}</p>
                        <p className="mt-2 text-[16px] font-semibold text-blue-600">{item.category || 'Electronics'}</p>
                      </div>

                      <button
                        type="button"
                        onClick={() => removeFromCart(item.name)}
                        className="inline-flex items-center gap-2 rounded-[14px] border border-red-200 px-3 py-2 text-xs font-semibold text-red-600 transition hover:bg-red-50"
                      >
                        <Trash2 className="h-4 w-4" />
                        Remove
                      </button>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="inline-flex items-center rounded-[16px] border border-slate-200 bg-slate-50 p-1.5">
                        <button
                          type="button"
                          onClick={() => updateCartQuantity(item.name, item.quantity - 1)}
                          className="flex h-9 w-9 items-center justify-center rounded-[12px] text-slate-700 transition hover:bg-white"
                        >
                          <Minus className="h-4 w-4" />
                        </button>
                        <span className="min-w-[42px] text-center text-sm font-semibold text-slate-900">{item.quantity}</span>
                        <button
                          type="button"
                          onClick={() => updateCartQuantity(item.name, item.quantity + 1)}
                          className="flex h-9 w-9 items-center justify-center rounded-[12px] text-slate-700 transition hover:bg-white"
                        >
                          <Plus className="h-4 w-4" />
                        </button>
                      </div>

                      <div className="text-right">
                        <p className="text-[13px] text-slate-500">Item total</p>
                        <p className="text-[20px] font-bold text-slate-950">
                          {formatPrice(parsePrice(item.price) * item.quantity)}
                        </p>
                      </div>
                    </div>
                  </div>
                </article>
              ))}
            </div>

            <aside className="h-fit rounded-[30px] border border-slate-200 bg-[linear-gradient(180deg,#ffffff,#f8fbff)] p-6 shadow-[0_18px_40px_rgba(15,23,42,0.06)] xl:sticky xl:top-[120px]">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-blue-600">Price Summary</p>
              <h2 className="mt-2 text-[24px] font-bold tracking-[-0.04em] text-slate-950">Cart totals</h2>

              <div className="mt-6 space-y-4 text-[14px] text-slate-600">
                <div className="flex items-center justify-between">
                  <span>Subtotal</span>
                  <span className="font-semibold text-slate-900">{formatPrice(summary.subtotal)}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span>Shipping</span>
                  <span className="font-semibold text-emerald-600">Free</span>
                </div>
                <div className="flex items-center justify-between">
                  <span>Estimated tax</span>
                  <span className="font-semibold text-slate-900">{formatPrice(summary.tax)}</span>
                </div>
              </div>

              <div className="mt-6 border-t border-slate-200 pt-5">
                <div className="flex items-center justify-between">
                  <span className="text-[16px] font-semibold text-slate-700">Total</span>
                  <span className="text-[26px] font-bold text-slate-950">{formatPrice(summary.total)}</span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => navigate('/payment')}
                className="mt-7 w-full rounded-[16px] bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-[0_12px_24px_rgba(37,99,235,0.22)] transition hover:bg-blue-700"
              >
                Proceed to Payment
              </button>
            </aside>
          </div>

          <div className="mt-8 rounded-[30px] border border-sky-100 bg-[linear-gradient(180deg,rgba(255,255,255,0.98),rgba(237,248,255,0.9))] p-6 shadow-[0_16px_36px_rgba(15,23,42,0.04)]">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-blue-600">Cart FAQ</p>
                <h2 className="mt-2 text-[24px] font-bold tracking-[-0.04em] text-slate-950">Helpful answers before checkout</h2>
              </div>
              <Link to="/faq" className="text-sm font-semibold text-blue-700 transition hover:text-blue-600">
                View full FAQ
              </Link>
            </div>

            <div className="mt-5 grid gap-4 lg:grid-cols-3">
              {cartFaqItems.map((item) => (
                <article key={item.question} className="rounded-[22px] border border-sky-100 bg-white/85 p-4">
                  <h3 className="text-[16px] font-semibold text-slate-950">{item.question}</h3>
                  <p className="mt-2 text-[14px] leading-7 text-slate-600">{item.answer}</p>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>
    </main>
  )
}
