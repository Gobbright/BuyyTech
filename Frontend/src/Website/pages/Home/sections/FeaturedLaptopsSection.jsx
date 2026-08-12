import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import ProductCard from '../components/ProductCard'
import { laptopPicks } from '../data/homeData'

export default function FeaturedLaptopsSection() {
  const sliderRef = useRef(null)
  const [canScrollLeft, setCanScrollLeft] = useState(false)
  const [canScrollRight, setCanScrollRight] = useState(true)

  useEffect(() => {
    const node = sliderRef.current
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
    const node = sliderRef.current
    if (!node) return

    node.scrollBy({ left: direction * Math.max(300, node.clientWidth * 0.82), behavior: 'smooth' })
  }

  return (
    <section className="pb-2">
      <div className="w-full px-4 sm:px-6 lg:px-8 xl:px-10 2xl:px-14">
        <div className="rounded-[24px] border border-slate-200/70 bg-white p-4 shadow-[0_18px_48px_rgba(15,23,42,0.05)] sm:p-5">
          <div className="mb-4 flex items-end justify-between gap-3">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-blue-600">Top picks</p>
              <h3 className="mt-1 text-[20px] font-bold text-slate-900">Featured Laptops</h3>
            </div>
            <Link to="/categories/laptops" className="rounded-full border border-blue-200 bg-blue-50 px-4 py-2 text-[13px] font-semibold text-blue-600 transition hover:border-blue-300 hover:text-blue-700">
              View All
            </Link>
          </div>

          <div className="relative">
            {canScrollLeft ? (
              <button
                type="button"
                onClick={() => scrollProducts(-1)}
                className="absolute left-2 top-1/2 z-10 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-slate-200 bg-white/92 text-slate-500 shadow-[0_14px_30px_rgba(15,23,42,0.14)] transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-600 lg:flex"
                aria-label="Previous featured laptops"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
            ) : null}

            <div
              ref={sliderRef}
              className="flex gap-5 overflow-x-auto scroll-smooth [scrollbar-width:none] [&::-webkit-scrollbar]:hidden lg:pr-16"
            >
              {laptopPicks.map((product) => (
                <div key={product.name} className="min-w-[270px] flex-[0_0_270px] sm:min-w-[300px] sm:flex-[0_0_300px] xl:min-w-[320px] xl:flex-[0_0_320px]">
                  <ProductCard product={{ ...product, category: 'Laptops' }} />
                </div>
              ))}
            </div>

            {canScrollRight ? (
              <button
                type="button"
                onClick={() => scrollProducts(1)}
                className="absolute right-2 top-1/2 z-10 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-slate-200 bg-white/92 text-slate-500 shadow-[0_14px_30px_rgba(15,23,42,0.14)] transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-600 lg:flex"
                aria-label="Next featured laptops"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  )
}
