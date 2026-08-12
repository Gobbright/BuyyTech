import { Heart, ShoppingCart, Star } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { getDiscountPercent, slugifyProductName } from '../../../utils/productHelpers'
import { useUser } from '../../../context/UserContext'

export default function ProductCard({ product }) {
  const navigate = useNavigate()
  const { user, isInWishlist, addToWishlist, removeFromWishlist } = useUser()
  const discountPercent = getDiscountPercent(product.price, product.oldPrice)
  const inWishlist = isInWishlist(product.name)

  const handleOpenProduct = () => {
    navigate('/product/' + (product.slug || slugifyProductName(product.name)), { state: { product } })
  }

  const handleWishlistToggle = (event) => {
    event.stopPropagation()
    if (inWishlist) removeFromWishlist(product.name)
    else addToWishlist(product)
  }

  const handleBuyNow = (event) => {
    event.stopPropagation()
    const paymentState = { items: [{ ...product, quantity: 1 }] }

    if (!user) {
      navigate('/login', { state: { from: { pathname: '/payment', state: paymentState } } })
      return
    }

    navigate('/payment', { state: paymentState })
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
      className="group relative flex min-h-[290px] cursor-pointer flex-col rounded-[8px] border border-slate-200 bg-white p-3 shadow-[0_6px_18px_rgba(15,23,42,0.04)] transition duration-200 hover:-translate-y-0.5 hover:border-sky-300 hover:shadow-[0_12px_28px_rgba(14,116,144,0.11)]"
    >
      {discountPercent ? (
        <span className="absolute right-2 top-2 z-10 rounded-[4px] bg-[#0787cf] px-2 py-1 text-[9px] font-extrabold text-white">
          {discountPercent}% OFF
        </span>
      ) : null}

      <button
        type="button"
        onClick={handleWishlistToggle}
        aria-label={`${inWishlist ? 'Remove' : 'Add'} ${product.name} ${inWishlist ? 'from' : 'to'} wishlist`}
        className={`absolute left-2 top-2 z-10 flex h-7 w-7 items-center justify-center rounded-full border bg-white transition ${
          inWishlist ? 'border-rose-200 text-rose-500' : 'border-slate-200 text-slate-500 hover:border-sky-300 hover:text-[#0787cf]'
        }`}
      >
        <Heart className={`h-3.5 w-3.5 ${inWishlist ? 'fill-current' : ''}`} />
      </button>

      <div className="flex h-40 items-center justify-center rounded-[6px] bg-[#f7fafc] p-4">
        <img src={product.image} alt={product.name} className="max-h-full max-w-full object-contain drop-shadow-[0_10px_16px_rgba(15,23,42,0.12)] transition duration-300 group-hover:scale-[1.04]" loading="lazy" />
      </div>

      <div className="mt-3 flex flex-1 flex-col">
        <div className="flex items-center gap-0.5 text-amber-400" aria-label={`${product.rating || '4.7'} star rating`}>
          {Array.from({ length: 5 }).map((_, index) => <Star key={index} className="h-3 w-3 fill-current" />)}
          <span className="ml-1 text-[10px] font-medium text-slate-400">({product.reviews || 40})</span>
        </div>
        <h3 className="mt-2 line-clamp-2 min-h-10 text-[13px] font-bold leading-5 text-slate-900">{product.name}</h3>
        <p className="mt-1 line-clamp-1 text-[10px] text-slate-500">{product.spec}</p>

        <div className="mt-auto flex items-end justify-between gap-2 pt-3">
          <div className="min-w-0">
            <span className="block text-[15px] font-extrabold text-slate-950">{product.price}</span>
            {product.oldPrice ? <span className="text-[10px] text-slate-400 line-through">{product.oldPrice}</span> : null}
          </div>
          <button type="button" onClick={handleBuyNow} className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[6px] bg-[#0787cf] text-white transition hover:bg-[#0677b6]" aria-label={`Buy ${product.name}`}>
            <ShoppingCart className="h-4 w-4" />
          </button>
        </div>
      </div>
    </article>
  )
}
