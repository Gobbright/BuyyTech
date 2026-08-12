import { useEffect, useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { promoBanners } from '../data/homeData'

export default function CategoryShowcaseSection() {
  const [activeIndex, setActiveIndex] = useState(0)

  useEffect(() => {
    const intervalId = window.setInterval(() => {
      setActiveIndex((current) => (current + 1) % promoBanners.length)
    }, 3200)

    return () => window.clearInterval(intervalId)
  }, [])

  const visibleBanners = [
    promoBanners[activeIndex],
    promoBanners[(activeIndex + 1) % promoBanners.length],
  ]

  const handlePrevious = () => {
    setActiveIndex((current) => (current === 0 ? promoBanners.length - 1 : current - 1))
  }

  const handleNext = () => {
    setActiveIndex((current) => (current + 1) % promoBanners.length)
  }

  return (
    <section className="py-2 pb-0">
      <div className="w-full px-4 sm:px-6 lg:px-8 xl:px-10 2xl:px-14">
        {/* Section Header */}
        <div className="mb-8 flex items-center justify-between gap-4">
          <h2 className="text-[20px] sm:text-[24px] font-bold tracking-[-0.04em] text-slate-950">
            Featured <span className="text-blue-600">Collections</span>
          </h2>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={handlePrevious}
              className="flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 shadow-[0_10px_24px_rgba(15,23,42,0.08)] hover:border-blue-300 hover:bg-blue-50 hover:text-blue-600"
              aria-label="Previous featured collection"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={handleNext}
              className="flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 shadow-[0_10px_24px_rgba(15,23,42,0.08)] hover:border-blue-300 hover:bg-blue-50 hover:text-blue-600"
              aria-label="Next featured collection"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>
        </div>

        <div className="grid gap-5 lg:grid-cols-2">
          {visibleBanners.map((banner) => (
          <article
            key={`${banner.title}-${activeIndex}`}
            className="relative overflow-hidden rounded-[30px] bg-white shadow-[0_20px_46px_rgba(15,23,42,0.08)] ring-1 ring-slate-200/70 transition-all duration-500"
          >
            <div
              className="absolute inset-0 bg-cover bg-center bg-no-repeat"
              style={{ backgroundImage: `url(${banner.image})` }}
              aria-hidden="true"
            />
            <div className="absolute inset-y-0 left-0 w-[72%] bg-[linear-gradient(90deg,rgba(255,255,255,0.84)_0%,rgba(255,255,255,0.48)_56%,rgba(255,255,255,0)_100%)] sm:w-[58%]" />

            <div className="relative flex min-h-[260px] items-center px-6 py-6 sm:px-8 sm:py-8">
              <div className="max-w-[340px] sm:max-w-[380px]">
                <h2 className="whitespace-pre-line text-[28px] font-bold leading-[1.15] tracking-[-0.04em] text-slate-950">
                  {banner.title}
                </h2>
                {banner.subtitle ? <p className="mt-3 text-lg text-slate-700">{banner.subtitle}</p> : null}
                <button type="button" className="mt-6 rounded-2xl bg-slate-950 px-6 py-3 text-sm font-semibold text-white shadow-[0_12px_24px_rgba(15,23,42,0.2)]">
                  {banner.action}
                </button>
              </div>
            </div>
          </article>
          ))}
        </div>

        <div className="mt-4 flex justify-center gap-2">
          {promoBanners.map((_, index) => (
            <button
              key={index}
              type="button"
              onClick={() => setActiveIndex(index)}
              aria-label={`Show promo banner ${index + 1}`}
              className={`h-2 rounded-full transition-all ${index === activeIndex ? 'w-7 bg-blue-600' : 'w-2 bg-slate-300'}`}
            />
          ))}
        </div>
      </div>
    </section>
  )
}
