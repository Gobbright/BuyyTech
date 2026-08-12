import { useEffect, useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { promoBanners } from '../Home/data/homeData'

export default function Collections() {
  const [activeIndex, setActiveIndex] = useState(0)

  useEffect(() => {
    const intervalId = window.setInterval(() => {
      setActiveIndex((current) => (current + 1) % promoBanners.length)
    }, 5000)

    return () => window.clearInterval(intervalId)
  }, [])

  const handlePrev = () => {
    setActiveIndex((current) => (current === 0 ? promoBanners.length - 1 : current - 1))
  }

  const handleNext = () => {
    setActiveIndex((current) => (current + 1) % promoBanners.length)
  }

  return (
    <main className="min-h-screen bg-white">
      {/* Hero Section */}
      <section className="relative bg-gradient-to-b from-blue-50 to-white py-12">
        <div className="w-full px-4 sm:px-6 lg:px-8 xl:px-10 2xl:px-14">
          <div className="mb-8">
            <h1 className="text-[40px] sm:text-[48px] lg:text-[56px] font-black tracking-[-0.05em] text-slate-950">
              Featured <span className="text-blue-600">Collections</span>
            </h1>
            <p className="mt-4 text-[16px] sm:text-[18px] leading-7 text-slate-600 max-w-[600px]">
              Explore our curated collections of premium tech products. Discover hand-picked deals and exclusive offers updated weekly.
            </p>
          </div>
        </div>
      </section>

      {/* Collections Carousel */}
      <section className="py-8">
        <div className="w-full px-4 sm:px-6 lg:px-8 xl:px-10 2xl:px-14">
          {/* Navigation Controls */}
          <div className="mb-6 flex items-center justify-between gap-4">
            <div className="hidden sm:flex gap-2">
              <button
                type="button"
                onClick={handlePrev}
                className="flex h-11 w-11 items-center justify-center rounded-full border border-slate-200 text-slate-500 hover:border-blue-300 hover:text-blue-600 hover:bg-blue-50 transition shadow-[0_4px_12px_rgba(15,23,42,0.06)]"
                aria-label="Previous collection"
              >
                <ChevronLeft className="h-6 w-6" />
              </button>
              <button
                type="button"
                onClick={handleNext}
                className="flex h-11 w-11 items-center justify-center rounded-full border border-slate-200 text-slate-500 hover:border-blue-300 hover:text-blue-600 hover:bg-blue-50 transition shadow-[0_4px_12px_rgba(15,23,42,0.06)]"
                aria-label="Next collection"
              >
                <ChevronRight className="h-6 w-6" />
              </button>
            </div>
          </div>

          {/* Main Large Banner */}
          <article className="group relative overflow-hidden rounded-[32px] shadow-[0_24px_56px_rgba(15,23,42,0.12)] mb-8">
            {/* Background image - full clear view */}
            <div
              className="h-[350px] sm:h-[420px] lg:h-[500px] w-full bg-cover bg-center bg-no-repeat transition-transform duration-700 group-hover:scale-105"
              style={{ backgroundImage: `url(${promoBanners[activeIndex].image})` }}
              role="img"
              aria-label={promoBanners[activeIndex].title}
            />

            {/* Overlay with gradient for text */}
            <div className="absolute inset-0 bg-gradient-to-r from-black/40 via-transparent to-transparent" />

            {/* Content overlay */}
            <div className="absolute inset-0 flex flex-col justify-end px-6 py-8 sm:px-10 sm:py-12 lg:px-16 lg:py-16">
              <div className="max-w-[500px]">
                <h2 className="text-[32px] sm:text-[40px] lg:text-[48px] font-black leading-[1.1] tracking-[-0.05em] text-white drop-shadow-[0_4px_8px_rgba(0,0,0,0.5)]">
                  {promoBanners[activeIndex].title}
                </h2>

                {promoBanners[activeIndex].subtitle && (
                  <p className="mt-4 text-[14px] sm:text-[16px] leading-6 text-white/95 drop-shadow-[0_2px_4px_rgba(0,0,0,0.3)] max-w-[450px]">
                    {promoBanners[activeIndex].subtitle}
                  </p>
                )}

                <button
                  type="button"
                  className="mt-6 rounded-[18px] bg-white px-8 py-3.5 text-[14px] font-bold text-slate-950 shadow-[0_12px_32px_rgba(255,255,255,0.4)] transition-all hover:shadow-[0_16px_40px_rgba(255,255,255,0.5)] hover:scale-105 active:scale-95"
                >
                  {promoBanners[activeIndex].action}
                </button>
              </div>
            </div>
          </article>

          {/* Thumbnail Carousel */}
          <div className="mb-8">
            <p className="text-[14px] font-semibold text-slate-600 mb-4 uppercase tracking-[0.08em]">Browse Collections</p>
            <div className="overflow-x-auto pb-2">
              <div className="flex gap-4 min-w-max">
                {promoBanners.map((banner, index) => (
                  <button
                    key={index}
                    type="button"
                    onClick={() => setActiveIndex(index)}
                    className={`relative flex-shrink-0 overflow-hidden rounded-[20px] transition-all duration-300 ${
                      index === activeIndex
                        ? 'h-[160px] w-[240px] ring-2 ring-blue-600 shadow-[0_12px_32px_rgba(37,99,235,0.3)]'
                        : 'h-[140px] w-[220px] opacity-70 hover:opacity-100 shadow-[0_8px_20px_rgba(15,23,42,0.08)]'
                    }`}
                    aria-label={`View ${banner.title} collection`}
                  >
                    <div
                      className="h-full w-full bg-cover bg-center bg-no-repeat transition-transform hover:scale-110"
                      style={{ backgroundImage: `url(${banner.image})` }}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
                    <div className="absolute inset-0 flex items-end p-3">
                      <p className="text-[11px] font-bold text-white drop-shadow-[0_2px_4px_rgba(0,0,0,0.3)] line-clamp-2">
                        {banner.title.replace('\n', ' ')}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Carousel Indicators */}
          <div className="flex justify-center gap-2">
            {promoBanners.map((_, index) => (
              <button
                key={index}
                type="button"
                onClick={() => setActiveIndex(index)}
                aria-label={`Go to collection ${index + 1}`}
                className={`transition-all duration-300 ${
                  index === activeIndex
                    ? 'h-3 w-8 bg-blue-600 rounded-full shadow-[0_4px_12px_rgba(37,99,235,0.3)]'
                    : 'h-2 w-2 bg-slate-300 rounded-full hover:bg-slate-400'
                }`}
              />
            ))}
          </div>
        </div>
      </section>

      {/* Info Section */}
      <section className="py-12 bg-gradient-to-b from-white to-blue-50/30">
        <div className="w-full px-4 sm:px-6 lg:px-8 xl:px-10 2xl:px-14">
          <div className="grid gap-6 sm:grid-cols-3 rounded-[24px] bg-white border border-slate-200 p-6 sm:p-8 shadow-[0_8px_24px_rgba(15,23,42,0.06)]">
            <div className="flex gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-blue-100 flex-shrink-0">
                <span className="text-[24px]">🛍️</span>
              </div>
              <div>
                <h3 className="text-[14px] font-bold text-slate-900">Curated Collections</h3>
                <p className="mt-1 text-[13px] text-slate-600">Hand-picked deals on premium tech</p>
              </div>
            </div>

            <div className="flex gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-purple-100 flex-shrink-0">
                <span className="text-[24px]">⚡</span>
              </div>
              <div>
                <h3 className="text-[14px] font-bold text-slate-900">Updated Weekly</h3>
                <p className="mt-1 text-[13px] text-slate-600">Fresh collections and new deals</p>
              </div>
            </div>

            <div className="flex gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-rose-100 flex-shrink-0">
                <span className="text-[24px]">💝</span>
              </div>
              <div>
                <h3 className="text-[14px] font-bold text-slate-900">Exclusive Offers</h3>
                <p className="mt-1 text-[13px] text-slate-600">Special prices on featured items</p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  )
}
