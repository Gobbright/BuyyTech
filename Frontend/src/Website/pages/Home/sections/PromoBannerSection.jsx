import { useEffect, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import ProductCard from '../components/ProductCard'
import { electronicPicks, offerCards } from '../data/homeData'

export default function PromoBannerSection() {
  const [canScrollLeft, setCanScrollLeft] = useState(false)
  const [canScrollRight, setCanScrollRight] = useState(true)
  const productScrollRef = useRef(null)
  const movingOffers = [...offerCards, ...offerCards, ...offerCards]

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

    node.scrollBy({ left: direction * Math.max(300, node.clientWidth * 0.82), behavior: 'smooth' })
  }

  return (
    <section className="py-2">
      <div className="w-full px-4 sm:px-6 lg:px-8 xl:px-10 2xl:px-14">
        <div className="mb-10">
          <div className="mb-6 flex items-center justify-between gap-4">
            <div>
              <h2 className="text-[24px] font-bold tracking-[-0.04em] text-slate-950 sm:text-[28px]">
                Electronics <span className="text-blue-600">Spotlight</span>
              </h2>
              <p className="mt-1 text-[13px] font-medium text-slate-500">10 trending products. Use arrows to slide and view more.</p>
            </div>
          </div>

          {/* Products Section */}
          <div className="mb-8">
            <div className="relative">
              {canScrollLeft ? (
                <button
                  type="button"
                  onClick={() => scrollProducts(-1)}
                  className="absolute left-2 top-1/2 z-10 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-slate-200 bg-white/92 text-slate-500 shadow-[0_14px_30px_rgba(15,23,42,0.14)] transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-600 lg:flex"
                  aria-label="Previous electronics spotlight"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
              ) : null}

              <div
                ref={productScrollRef}
                className="flex gap-5 overflow-x-auto scroll-smooth pr-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden lg:pr-16"
              >
                {electronicPicks.map((product) => (
                  <div key={product.name} className="min-w-[245px] flex-[0_0_245px] sm:min-w-[270px] sm:flex-[0_0_270px] xl:min-w-[286px] xl:flex-[0_0_286px]">
                    <ProductCard product={{ ...product, category: 'Electronics' }} />
                  </div>
                ))}
              </div>

              {canScrollRight ? (
                <button
                  type="button"
                  onClick={() => scrollProducts(1)}
                  className="absolute right-2 top-1/2 z-10 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-slate-200 bg-white/92 text-slate-500 shadow-[0_14px_30px_rgba(15,23,42,0.14)] transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-600 lg:flex"
                  aria-label="Next electronics spotlight"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              ) : null}
            </div>

            <div className="relative left-1/2 mt-6 w-screen -translate-x-1/2 border-y border-sky-400/30 bg-[linear-gradient(135deg,rgba(7,26,47,0.98),rgba(8,47,73,0.95),rgba(3,105,161,0.88))] py-4 shadow-[0_20px_44px_rgba(2,132,199,0.18)] sm:py-5">
              <div className="promo-marquee mx-auto w-full max-w-[1680px] px-3 sm:px-5 lg:px-8">
                <div className="promo-marquee-track">
                  {movingOffers.map((card, index) => (
                    <article
                      key={`${card.title}-${index}`}
                      className="promo-marquee-card min-w-[248px] flex-[0_0_248px] overflow-hidden rounded-[22px] border border-sky-100/80 bg-[linear-gradient(135deg,rgba(255,255,255,0.98),rgba(241,248,255,0.95))] p-4 shadow-[0_16px_34px_rgba(15,23,42,0.08)] sm:min-w-[290px] sm:flex-[0_0_290px] lg:min-w-[330px] lg:flex-[0_0_330px]"
                    >
                      <div className="grid grid-cols-[1fr_76px] items-center gap-3 sm:grid-cols-[1fr_92px]">
                        <div>
                          <h3 className="text-[15px] font-black tracking-[-0.04em] text-slate-950 sm:text-[17px]">{card.title}</h3>
                          <p className="mt-2 whitespace-pre-line text-[11px] leading-5 text-slate-500 sm:text-[12px]">{card.detail}</p>
                          <button type="button" className="mt-4 text-[11px] font-black text-blue-600 transition hover:text-blue-700 sm:text-[12px]">
                            {card.action}
                          </button>
                        </div>
                        <div className="flex h-20 items-center justify-center rounded-[18px] bg-white/85 sm:h-24">
                          <img src={card.image} alt={card.title} className="max-h-14 w-auto object-contain drop-shadow-[0_12px_18px_rgba(15,23,42,0.14)] sm:max-h-16" />
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              </div>
            </div>
          </div>

        </div>
      </div>
    </section>
  )
}
