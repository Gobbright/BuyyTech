import { useEffect, useRef, useState } from 'react'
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

    node.scrollBy({ left: direction * Math.max(240, node.clientWidth * 0.7), behavior: 'smooth' })
  }

  return (
    <section className="py-3">
      <div className="mx-auto w-full max-w-[1480px] px-4 sm:px-6 lg:px-8">
        <div className="mb-3 flex items-end justify-between gap-4">
          <div>
            <p className="inline-flex items-center gap-1.5 text-[11px] font-black text-[#168fda]">
              <span className="h-3 w-3 rounded-full bg-[#168fda]" />
              Trending Laptops
            </p>
            <h2 className="mt-1 text-[22px] font-bold tracking-[-0.03em] text-slate-950">Featured Laptops</h2>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => scrollProducts(-1)}
              disabled={!canScrollLeft}
              className="flex h-8 w-8 items-center justify-center rounded-[6px] border border-sky-300 bg-white text-[#168fda] disabled:opacity-40"
              aria-label="Previous featured laptops"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => scrollProducts(1)}
              disabled={!canScrollRight}
              className="flex h-8 w-8 items-center justify-center rounded-[6px] border border-sky-300 bg-white text-[#168fda] disabled:opacity-40"
              aria-label="Next featured laptops"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div
          ref={sliderRef}
          className="grid auto-cols-[minmax(168px,1fr)] grid-flow-col gap-5 overflow-x-auto scroll-smooth pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:auto-cols-[190px] lg:auto-cols-[210px]"
        >
          {laptopPicks.map((product) => (
            <ProductCard key={product.name} product={{ ...product, category: 'Laptops' }} />
          ))}
        </div>
      </div>
    </section>
  )
}
