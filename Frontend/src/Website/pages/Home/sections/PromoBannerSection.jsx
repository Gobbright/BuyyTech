import { useEffect, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight, Zap } from 'lucide-react'
import ProductCard from '../components/ProductCard'
import { electronicPicks, offerCards } from '../data/homeData'

export default function PromoBannerSection() {
  const [canScrollLeft, setCanScrollLeft] = useState(false)
  const [canScrollRight, setCanScrollRight] = useState(true)
  const productScrollRef = useRef(null)

  useEffect(() => {
    const node = productScrollRef.current
    if (!node) return

    const updateScrollState = () => {
      const maxScrollLeft = node.scrollWidth - node.clientWidth
      setCanScrollLeft(node.scrollLeft > 4)
      setCanScrollRight(node.scrollLeft < maxScrollLeft - 4)
    }

    updateScrollState()
    node.addEventListener('scroll', updateScrollState, { passive: true })
    window.addEventListener('resize', updateScrollState)

    return () => {
      node.removeEventListener('scroll', updateScrollState)
      window.removeEventListener('resize', updateScrollState)
    }
  }, [])

  const scrollProducts = (direction) => {
    const node = productScrollRef.current
    if (!node) return

    node.scrollBy({ left: direction * Math.max(240, node.clientWidth * 0.7), behavior: 'smooth' })
  }

  return (
    <section className="py-3">
      <div className="mx-auto w-full max-w-[1480px] px-4 sm:px-6 lg:px-8">
        <div className="mb-3 flex items-end justify-between gap-4">
          <div>
            <p className="inline-flex items-center gap-1.5 text-[11px] font-black text-[#168fda]">
              <span className="h-3 w-3 rounded-full bg-[#168fda]" />
              Top Products
            </p>
            <h2 className="mt-1 text-[22px] font-bold tracking-[-0.03em] text-slate-950">Explore Our Products</h2>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => scrollProducts(-1)}
              disabled={!canScrollLeft}
              className="flex h-8 w-8 items-center justify-center rounded-[6px] border border-sky-300 bg-white text-[#168fda] shadow-[0_8px_18px_rgba(14,165,233,0.10)] disabled:opacity-40"
              aria-label="Previous products"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => scrollProducts(1)}
              disabled={!canScrollRight}
              className="flex h-8 w-8 items-center justify-center rounded-[6px] border border-sky-300 bg-white text-[#168fda] shadow-[0_8px_18px_rgba(14,165,233,0.10)] disabled:opacity-40"
              aria-label="Next products"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="relative">
          <div
            ref={productScrollRef}
            className="grid auto-cols-[minmax(168px,1fr)] grid-flow-col grid-rows-2 gap-5 overflow-x-auto scroll-smooth pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:auto-cols-[180px] lg:auto-cols-[190px]"
          >
            {electronicPicks.slice(0, 8).map((product) => (
              <ProductCard key={product.name} product={{ ...product, category: 'Electronics' }} />
            ))}
          </div>
        </div>

        <div className="mt-4 flex justify-center">
          <button type="button" className="rounded-[6px] bg-[#eef7ff] px-10 py-3 text-[12px] font-black text-[#168fda] transition hover:bg-sky-100">
            View All Products
          </button>
        </div>

        <div className="mt-8 rounded-[8px] border border-sky-100 bg-[linear-gradient(100deg,#effaff,#f8fcff)] p-5 shadow-[0_14px_34px_rgba(14,116,144,0.08)]">
          <div className="grid gap-5 lg:grid-cols-[240px_1fr] lg:items-center">
            <div>
              <p className="inline-flex items-center gap-2 text-[13px] font-black text-[#168fda]">
                <Zap className="h-4 w-4 fill-current" />
                Flash Deals
              </p>
              <h3 className="mt-3 text-[24px] font-bold text-slate-950">Limited Time Offers!</h3>
              <div className="mt-4 grid max-w-[210px] grid-cols-4 gap-2 text-center">
                {['02', '18', '34', '59'].map((value, index) => (
                  <div key={value}>
                    <p className="text-[20px] font-black text-slate-950">{value}</p>
                    <p className="text-[9px] font-bold text-slate-500">{['Days', 'Hours', 'Mins', 'Secs'][index]}</p>
                  </div>
                ))}
              </div>
              <button type="button" className="mt-5 rounded-[6px] bg-[#168fda] px-6 py-3 text-[12px] font-black text-white">
                Shop Now
              </button>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {offerCards.concat(offerCards.slice(0, 1)).map((card, index) => (
                <article key={`${card.title}-${index}`} className="rounded-[8px] border border-sky-100 bg-white p-3 shadow-[0_10px_24px_rgba(14,116,144,0.06)]">
                  <span className="float-right rounded-[4px] bg-[#168fda] px-2 py-1 text-[9px] font-black text-white">30% OFF</span>
                  <img src={card.image} alt={card.title} className="mx-auto h-24 w-auto object-contain" />
                  <h4 className="mt-2 line-clamp-1 text-[12px] font-bold text-slate-950">{card.title}</h4>
                  <p className="mt-1 text-[11px] font-black text-slate-950">$19.99 <span className="font-medium text-slate-400 line-through">$34.99</span></p>
                </article>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
