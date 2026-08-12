import { useEffect, useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import BlogHeroSection from './sections/BlogHeroSection'
import { promoBanners } from '../Home/data/homeData'

export default function Blog() {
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
    <main className="min-h-screen bg-white text-slate-950">
      <BlogHeroSection />

      {/* Featured Collections Section with Sidebar */}
      <section className="py-12 bg-gradient-to-b from-white to-blue-50/30">
        <div className="w-full px-4 sm:px-6 lg:px-8 xl:px-10 2xl:px-14">
          {/* Section Header */}
          <div className="mb-8">
            <h2 className="text-[32px] sm:text-[40px] font-bold tracking-[-0.04em] text-slate-950">
              Featured <span className="text-blue-600">Collections</span>
            </h2>
            <p className="mt-3 text-[14px] sm:text-[16px] text-slate-600 max-w-[600px]">
              Explore our curated collections of premium tech products. Discover hand-picked deals and exclusive offers updated weekly.
            </p>
          </div>

          <div className="grid gap-6 lg:grid-cols-[1fr,280px]">
            {/* Main Content */}
            <div>
              {/* Navigation Controls */}
              <div className="mb-6 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={handlePrev}
                  className="flex h-11 w-11 items-center justify-center rounded-full border border-slate-200 text-slate-500 hover:border-blue-300 hover:text-blue-600 hover:bg-blue-50 transition shadow-[0_4px_12px_rgba(15,23,42,0.06)]"
                  aria-label="Previous collection"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <button
                  type="button"
                  onClick={handleNext}
                  className="flex h-11 w-11 items-center justify-center rounded-full border border-slate-200 text-slate-500 hover:border-blue-300 hover:text-blue-600 hover:bg-blue-50 transition shadow-[0_4px_12px_rgba(15,23,42,0.06)]"
                  aria-label="Next collection"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              </div>

              {/* Main Large Banner */}
              <article className="group relative overflow-hidden rounded-[32px] shadow-[0_24px_56px_rgba(15,23,42,0.12)] mb-6">
                {/* Background image - full clear view */}
                <div
                  className="h-[320px] sm:h-[380px] lg:h-[420px] w-full bg-cover bg-center bg-no-repeat transition-transform duration-700 group-hover:scale-105"
                  style={{ backgroundImage: `url(${promoBanners[activeIndex].image})` }}
                  role="img"
                  aria-label={promoBanners[activeIndex].title}
                />

                {/* Overlay with gradient for text */}
                <div className="absolute inset-0 bg-gradient-to-r from-black/40 via-transparent to-transparent" />

                {/* Content overlay */}
                <div className="absolute inset-0 flex flex-col justify-end px-6 py-8 sm:px-10 sm:py-12">
                  <div className="max-w-[420px]">
                    <h3 className="text-[28px] sm:text-[34px] font-black leading-[1.1] tracking-[-0.05em] text-white drop-shadow-[0_4px_8px_rgba(0,0,0,0.5)]">
                      {promoBanners[activeIndex].title}
                    </h3>

                    {promoBanners[activeIndex].subtitle && (
                      <p className="mt-3 text-[13px] sm:text-[14px] leading-6 text-white/95 drop-shadow-[0_2px_4px_rgba(0,0,0,0.3)]">
                        {promoBanners[activeIndex].subtitle}
                      </p>
                    )}

                    <button
                      type="button"
                      className="mt-5 rounded-[16px] bg-white px-6 py-2.5 text-[13px] font-bold text-slate-950 shadow-[0_12px_32px_rgba(255,255,255,0.4)] transition-all hover:shadow-[0_16px_40px_rgba(255,255,255,0.5)] hover:scale-105 active:scale-95"
                    >
                      {promoBanners[activeIndex].action}
                    </button>
                  </div>
                </div>
              </article>

              {/* Category Label Below Banner */}
              <div className="mb-6">
                <h4 className="text-[18px] font-bold text-slate-900">
                  {promoBanners[activeIndex].title.split('\n')[0]}
                </h4>
                <p className="mt-1 text-[13px] text-slate-600">
                  {promoBanners[activeIndex].subtitle}
                </p>
              </div>

              {/* Info Badges */}
              <div className="grid gap-4 sm:grid-cols-3 rounded-[20px] bg-white border border-slate-200 p-5 sm:p-6 shadow-[0_8px_24px_rgba(15,23,42,0.06)]">
                <div className="flex items-center gap-3">
                  <span className="text-[24px] flex-shrink-0">🛍️</span>
                  <div>
                    <p className="text-[12px] font-semibold text-slate-600">Curated</p>
                    <p className="text-[12px] font-bold text-slate-900">Hand-picked deals</p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <span className="text-[24px] flex-shrink-0">⚡</span>
                  <div>
                    <p className="text-[12px] font-semibold text-slate-600">Updated</p>
                    <p className="text-[12px] font-bold text-slate-900">Fresh collections</p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <span className="text-[24px] flex-shrink-0">💝</span>
                  <div>
                    <p className="text-[12px] font-semibold text-slate-600">Exclusive</p>
                    <p className="text-[12px] font-bold text-slate-900">Special prices</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Sidebar Navigation */}
            <aside className="lg:sticky lg:top-20 lg:h-fit">
              <div className="rounded-[24px] border border-slate-200 bg-white p-5 shadow-[0_8px_24px_rgba(15,23,42,0.06)]">
                <h3 className="text-[14px] font-bold text-slate-950 mb-4 uppercase tracking-[0.08em]">
                  Collections
                </h3>

                <div className="space-y-2">
                  {promoBanners.map((banner, index) => (
                    <button
                      key={index}
                      type="button"
                      onClick={() => setActiveIndex(index)}
                      className={`w-full text-left transition-all duration-300 ${
                        index === activeIndex
                          ? 'bg-blue-50 border-l-4 border-blue-600'
                          : 'border-l-4 border-transparent hover:bg-slate-50'
                      } px-3 py-3 rounded-[8px]`}
                    >
                      <p className={`text-[13px] font-semibold leading-[1.3] ${
                        index === activeIndex ? 'text-blue-700' : 'text-slate-900'
                      }`}>
                        {banner.title.replace('\n', ' ')}
                      </p>
                      <p className={`text-[11px] mt-1 ${
                        index === activeIndex ? 'text-blue-600' : 'text-slate-500'
                      }`}>
                        {banner.subtitle}
                      </p>
                    </button>
                  ))}
                </div>

                {/* Carousel Indicators */}
                <div className="mt-5 pt-5 border-t border-slate-200 flex justify-center gap-1.5">
                  {promoBanners.map((_, index) => (
                    <button
                      key={index}
                      type="button"
                      onClick={() => setActiveIndex(index)}
                      aria-label={`Go to collection ${index + 1}`}
                      className={`transition-all duration-300 ${
                        index === activeIndex
                          ? 'h-2.5 w-6 bg-blue-600 rounded-full'
                          : 'h-1.5 w-1.5 bg-slate-300 rounded-full hover:bg-slate-400'
                      }`}
                    />
                  ))}
                </div>
              </div>
            </aside>
          </div>

          {/* Thumbnail Carousel Below */}
          <div className="mt-8">
            <p className="text-[12px] font-semibold text-slate-600 mb-3 uppercase tracking-[0.08em]">More Collections</p>
            <div className="overflow-x-auto pb-2">
              <div className="flex gap-3 min-w-max">
                {promoBanners.map((banner, index) => (
                  <button
                    key={index}
                    type="button"
                    onClick={() => setActiveIndex(index)}
                    className={`relative flex-shrink-0 overflow-hidden rounded-[16px] transition-all duration-300 ${
                      index === activeIndex
                        ? 'h-[140px] w-[220px] ring-2 ring-blue-600 shadow-[0_12px_28px_rgba(37,99,235,0.3)]'
                        : 'h-[120px] w-[200px] opacity-70 hover:opacity-100 shadow-[0_6px_16px_rgba(15,23,42,0.06)]'
                    }`}
                    aria-label={`View ${banner.title} collection`}
                  >
                    <div
                      className="h-full w-full bg-cover bg-center bg-no-repeat transition-transform hover:scale-110"
                      style={{ backgroundImage: `url(${banner.image})` }}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  )
}
