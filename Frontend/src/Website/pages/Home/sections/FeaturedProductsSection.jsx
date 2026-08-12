import { useEffect, useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { promoBanners } from '../data/homeData'

export default function FeaturedProductsSection() {
  const [activeIndex, setActiveIndex] = useState(1)

  useEffect(() => {
    const intervalId = window.setInterval(() => {
      setActiveIndex((current) => (current + 1) % promoBanners.length)
    }, 6000)

    return () => window.clearInterval(intervalId)
  }, [])

  const handlePrev = () => {
    setActiveIndex((current) => (current === 0 ? promoBanners.length - 1 : current - 1))
  }

  const handleNext = () => {
    setActiveIndex((current) => (current + 1) % promoBanners.length)
  }

  const currentBanner = promoBanners[activeIndex]

  return (
    <section className="py-2">
      <div className="w-full px-4 sm:px-6 lg:px-8 xl:px-10 2xl:px-14">
        {/* Banner Section */}
        <div className="mb-10">
          {/* Navigation Controls */}
          <div className="mb-4 flex items-center justify-between gap-4">
            <h2 className="text-[24px] sm:text-[28px] font-bold tracking-[-0.04em] text-slate-950">
              Trending <span className="text-blue-600">Collections</span>
            </h2>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={handlePrev}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 text-slate-500 hover:border-blue-300 hover:text-blue-600 hover:bg-blue-50 transition"
                aria-label="Previous banner"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={handleNext}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 text-slate-500 hover:border-blue-300 hover:text-blue-600 hover:bg-blue-50 transition"
                aria-label="Next banner"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </div>
          </div>

          {/* Full Banner Image */}
          <article className="group relative overflow-hidden rounded-[28px] shadow-[0_24px_56px_rgba(15,23,42,0.12)] mb-6">
            {/* Background image - clear view */}
            <div
              className="h-[280px] w-full bg-cover bg-center bg-no-repeat transition-transform duration-700 group-hover:scale-[1.02] sm:h-[340px] lg:h-[400px]"
              style={{ backgroundImage: `url(${currentBanner.image})` }}
              role="img"
              aria-label={currentBanner.title}
            />

            {/* Overlay - minimal for clear image view */}
            <div className="absolute inset-0 bg-gradient-to-r from-white/20 via-transparent to-transparent" />
            <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(15,23,42,0.08)_0%,rgba(15,23,42,0.04)_45%,rgba(15,23,42,0.18)_100%)]" />

            {/* Offer Badge - Top Right */}
            <div className="absolute top-4 right-4 sm:top-6 sm:right-6 z-10">
              <div className="rounded-[12px] bg-gradient-to-r from-rose-500 to-red-500 px-4 py-2 shadow-[0_8px_20px_rgba(244,63,94,0.3)]">
                <p className="text-[11px] sm:text-[12px] font-bold text-white uppercase tracking-[0.08em]">
                  {currentBanner.offerBadge}
                </p>
              </div>
            </div>

            {/* Offer Title - Top Left */}
            <div className="absolute top-4 left-4 sm:top-6 sm:left-6 z-10">
              <span className="inline-flex rounded-full bg-white/20 backdrop-blur-md px-3 py-1.5 text-[11px] font-bold text-white uppercase tracking-[0.08em] border border-white/40">
                {currentBanner.offerTitle}
              </span>
            </div>

            {/* Content overlay */}
            <div className="absolute inset-0 flex flex-col justify-end px-6 py-8 sm:px-10 sm:py-10 lg:px-14 lg:py-12">
              <div className="max-w-[440px]">
                {currentBanner.category && (
                  <p className="mb-2 text-[12px] font-bold uppercase tracking-[0.12em] text-white/90 drop-shadow-[0_2px_4px_rgba(0,0,0,0.22)] sm:text-[13px]">
                    {currentBanner.category}
                  </p>
                )}
                <h3 className="text-[28px] font-black leading-[1.1] tracking-[-0.05em] text-white drop-shadow-[0_4px_10px_rgba(15,23,42,0.28)] sm:text-[36px] lg:text-[40px]">
                  {currentBanner.title}
                </h3>

                {currentBanner.subtitle && (
                  <p className="mt-3 text-[13px] leading-5 text-white sm:text-[15px] drop-shadow-[0_2px_4px_rgba(15,23,42,0.2)]">
                    {currentBanner.subtitle}
                  </p>
                )}

                <button
                  type="button"
                  className="mt-6 rounded-[16px] bg-white px-7 py-2.5 text-[13px] font-bold text-slate-950 shadow-[0_12px_28px_rgba(255,255,255,0.4)] transition-all hover:shadow-[0_16px_36px_rgba(255,255,255,0.5)] hover:scale-105 active:scale-95"
                >
                  {currentBanner.action}
                </button>
              </div>
            </div>
          </article>

          {/* Banner Info Card */}
          <div className="rounded-[20px] bg-gradient-to-r from-blue-50 to-purple-50 border border-blue-200/50 p-5 sm:p-6">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
              <div>
                <p className="text-[11px] font-bold text-blue-700 uppercase tracking-[0.08em]">Category</p>
                <p className="mt-1.5 text-[13px] font-bold text-slate-900">{currentBanner.category}</p>
              </div>
              <div>
                <p className="text-[11px] font-bold text-blue-700 uppercase tracking-[0.08em]">Discount</p>
                <p className="mt-1.5 text-[14px] font-black text-rose-600">{currentBanner.offerBadge}</p>
              </div>
              <div>
                <p className="text-[11px] font-bold text-blue-700 uppercase tracking-[0.08em]">Offer Type</p>
                <p className="mt-1.5 text-[13px] font-bold text-slate-900">{currentBanner.offerTitle}</p>
              </div>
              <div>
                <p className="text-[11px] font-bold text-blue-700 uppercase tracking-[0.08em]">Description</p>
                <p className="mt-1.5 text-[13px] text-slate-700 line-clamp-2">{currentBanner.subtitle}</p>
              </div>
              <div>
                <p className="text-[11px] font-bold text-blue-700 uppercase tracking-[0.08em]">Action</p>
                <button type="button" className="mt-1.5 text-[13px] font-bold text-blue-600 hover:text-blue-700 transition">
                  {currentBanner.action} →
                </button>
              </div>
            </div>
          </div>

          {/* Carousel Indicators */}
          <div className="mt-5 flex justify-center gap-2">
            {promoBanners.map((_, index) => (
              <button
                key={index}
                type="button"
                onClick={() => setActiveIndex(index)}
                aria-label={`Go to banner ${index + 1}`}
                className={`transition-all duration-300 ${
                  index === activeIndex
                    ? 'h-2.5 w-8 bg-blue-600 rounded-full shadow-[0_4px_12px_rgba(37,99,235,0.3)]'
                    : 'h-2 w-2 bg-slate-300 rounded-full hover:bg-slate-400'
                }`}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
