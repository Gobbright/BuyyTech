import { Heart, Star, Truck } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { getDiscountPercent, slugifyProductName } from '../../../utils/productHelpers'
import { useUser } from '../../../context/UserContext'

export default function ProductCard({ product }) {
  const navigate = useNavigate()
  const { user, isInWishlist, addToWishlist, removeFromWishlist } = useUser()
  const discountPercent = getDiscountPercent(product.price, product.oldPrice)
  const inWishlist = isInWishlist(product.name)

  const handleOpenProduct = () => {
    navigate(`/product/${slugifyProductName(product.name)}`, {
      state: { product },
    })
  }

  const handleWishlistToggle = (e) => {
    e.stopPropagation()
    if (inWishlist) {
      removeFromWishlist(product.name)
    } else {
      addToWishlist(product)
    }
  }

  const handleBuyNow = (event) => {
    event.stopPropagation()

    if (!user) {
      navigate('/login', {
        state: {
          from: {
            pathname: '/payment',
            state: { items: [{ ...product, quantity: 1 }] },
          },
        },
      })
      return
    }

    navigate('/payment', {
      state: { items: [{ ...product, quantity: 1 }] },
    })
  }

  return (
    <article
      role="button"
      tabIndex={0}
      onClick={handleOpenProduct}
      onKeyDown={(event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault()
          handleOpenProduct()
        }
      }}
      className="group cursor-pointer rounded-[22px] border border-slate-200/70 bg-white p-3.5 shadow-[0_16px_42px_rgba(15,23,42,0.06)] transition duration-300 hover:-translate-y-1 hover:border-blue-200 hover:shadow-[0_22px_54px_rgba(37,99,235,0.14)]"
    >
      <div className="flex items-center justify-between gap-3">
        <span className="min-w-0 truncate rounded-full bg-slate-100 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-600">
          {product.category || 'Electronics'}
        </span>
        <div className="flex items-center gap-2">
          {discountPercent ? (
            <span className="shrink-0 rounded-full bg-rose-50 px-2.5 py-1 text-[10px] font-bold text-rose-600">
              {discountPercent}% OFF
            </span>
          ) : null}
          <button
            type="button"
            onClick={handleWishlistToggle}
            aria-label={`${inWishlist ? 'Remove' : 'Add'} ${product.name} ${inWishlist ? 'from' : 'to'} wishlist`}
            className={`flex h-7.5 w-7.5 items-center justify-center rounded-full transition ${
              inWishlist
                ? 'border-rose-300 bg-rose-50 text-rose-500'
                : 'border border-slate-200 text-slate-400 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-500'
            }`}
          >
            <Heart className={`h-3.5 w-3.5 ${inWishlist ? 'fill-current' : ''}`} />
          </button>
        </div>
      </div>

      <div className="mt-3.5 flex h-36 items-center justify-center overflow-hidden rounded-[18px] border border-slate-100 bg-[radial-gradient(circle_at_top,#eef4ff,transparent_56%),linear-gradient(180deg,#ffffff,#f8fbff)] p-3.5">
        <img
          src={product.image}
          alt={product.name}
          className="max-h-full w-auto object-contain drop-shadow-[0_18px_28px_rgba(15,23,42,0.16)] transition-all duration-500 group-hover:scale-105"
          loading="lazy"
        />
      </div>

      <div className="mt-3.5">
        <h3 className="line-clamp-1 text-[14px] font-semibold leading-5 text-slate-900">{product.name}</h3>
        <p className="mt-1 line-clamp-1 text-[11px] text-slate-500">{product.spec}</p>
      </div>

      <div className="mt-2.5 flex items-center justify-between gap-2 text-[11px]">
        <span className="inline-flex items-center gap-1 font-semibold text-amber-500">
          <Star className="h-3.5 w-3.5 fill-current" />
          {product.rating || '4.7'}
          <span className="font-medium text-slate-400">({product.reviews || 40})</span>
        </span>
        <span className="inline-flex items-center gap-1 font-medium text-emerald-600">
          <Truck className="h-3.5 w-3.5" />
          Fast ship
        </span>
      </div>

      <div className="mt-3 flex items-end gap-2">
        <span className="text-[18px] font-bold text-slate-950">{product.price}</span>
        {product.oldPrice ? <span className="pb-0.5 text-[11px] text-slate-400 line-through">{product.oldPrice}</span> : null}
      </div>

      <div className="mt-4 grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={(event) => {
            event.stopPropagation()
            handleOpenProduct()
          }}
          className="rounded-[12px] border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-slate-700 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-600"
        >
          View Details
        </button>
        <button
          type="button"
          onClick={handleBuyNow}
          className="rounded-[12px] bg-slate-950 px-2.5 py-1.5 text-[11px] font-semibold text-white shadow-[0_12px_24px_rgba(15,23,42,0.18)] transition hover:bg-blue-600 active:bg-blue-800"
        >
          Buy Now
        </button>
      </div>
    </article>
  )
}
