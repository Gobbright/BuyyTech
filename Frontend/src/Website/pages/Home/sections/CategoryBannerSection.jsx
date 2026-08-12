import { useEffect, useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import ProductCard from '../components/ProductCard'
import { dreamPcBanners } from '../data/homeData'

export default function CategoryBannerSection({ title, products, bannerIndex = 0 }) {
  const [activeIndex, setActiveIndex] = useState(bannerIndex)

  useEffect(() => {
    const intervalId = window.setInterval(() => {
      setActiveIndex((current) => (current + 1) % dreamPcBanners.length)
    }, 6000)

    return () => window.clearInterval(intervalId)
  }, [])

  const handlePrev = () => {
    setActiveIndex((current) => (current === 0 ? dreamPcBanners.length - 1 : current - 1))
  }

  const handleNext = () => {
    setActiveIndex((current) => (current + 1) % dreamPcBanners.length)
  }

  const currentBanner = dreamPcBanners[activeIndex]

  return (
    <section className="py-3">
      <div className="mx-auto w-full max-w-[1480px] px-4 sm:px-6 lg:px-8">
        <article className="relative overflow-hidden rounded-[8px] border border-sky-100 bg-[linear-gradient(100deg,#f7fbff,#edf8ff)] shadow-[0_14px_34px_rgba(14,116,144,0.08)]">
          <div className="grid min-h-[210px] items-center gap-5 px-6 py-7 sm:px-8 lg:grid-cols-[1fr_520px] lg:px-12">
            <div className="relative z-10">
              <h2 className="text-[32px] font-bold tracking-[-0.03em] text-slate-950">Build Your Dream PC</h2>
              <p className="mt-3 max-w-[430px] text-[13px] leading-6 text-slate-600">
                Custom PCs built for performance, reliability and style. Choose components. We build perfection.
              </p>
              <button type="button" className="mt-5 rounded-[6px] bg-[#168fda] px-6 py-3 text-[12px] font-black text-white shadow-[0_12px_24px_rgba(22,143,218,0.22)]">
                Start Building
              </button>
            </div>
            <div className="relative h-[210px] overflow-hidden lg:h-[250px]">
              <img
                src={currentBanner.image}
                alt={currentBanner.title}
                className="absolute inset-0 h-full w-full object-cover object-center mix-blend-multiply"
              />
              <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(247,251,255,0.45),rgba(247,251,255,0.08))]" />
            </div>
          </div>
        </article>

        {products && products.length > 0 && (
          <div className="mt-6">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-[20px] font-bold text-slate-900">Featured {title}</h3>
              <div className="flex gap-2">
                <button type="button" onClick={handlePrev} className="flex h-8 w-8 items-center justify-center rounded-[6px] border border-sky-300 bg-white text-[#168fda]">
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button type="button" onClick={handleNext} className="flex h-8 w-8 items-center justify-center rounded-[6px] border border-sky-300 bg-white text-[#168fda]">
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
              {products.map((product) => (
                <ProductCard key={product.name} product={{ ...product, category: title }} />
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  )
}
