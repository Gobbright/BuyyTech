import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useRef } from 'react'
import ProductCard from '../components/ProductCard'
import { electronicPicks } from '../data/homeData'

export default function FeaturedProductsSection() {
  const sliderRef = useRef(null)

  const scrollProducts = (direction) => {
    sliderRef.current?.scrollBy({ left: direction * 720, behavior: 'smooth' })
  }

  return (
    <section className="py-5">
      <div className="mx-auto w-full max-w-[1480px] px-4 sm:px-6 lg:px-8">
        <div className="mb-4 flex items-end justify-between gap-4">
          <div>
            <p className="text-[10px] font-extrabold uppercase text-[#0787cf]">Customer favourites</p>
            <h2 className="mt-1 text-[22px] font-bold text-slate-950">Best Sellers</h2>
          </div>
          <div className="flex gap-2">
            <button type="button" onClick={() => scrollProducts(-1)} className="flex h-8 w-8 items-center justify-center rounded-[6px] border border-slate-200 bg-white text-slate-600 hover:border-sky-300 hover:text-[#0787cf]" aria-label="Previous best sellers">
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button type="button" onClick={() => scrollProducts(1)} className="flex h-8 w-8 items-center justify-center rounded-[6px] border border-slate-200 bg-white text-slate-600 hover:border-sky-300 hover:text-[#0787cf]" aria-label="Next best sellers">
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div ref={sliderRef} className="grid auto-cols-[minmax(190px,1fr)] grid-flow-col gap-4 overflow-x-auto scroll-smooth pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:auto-cols-[220px] xl:auto-cols-[calc((100%-112px)/8)]">
          {electronicPicks.slice(0, 8).map((product) => (
            <ProductCard key={product.name} product={{ ...product, category: 'Best Sellers' }} />
          ))}
        </div>
      </div>
    </section>
  )
}
