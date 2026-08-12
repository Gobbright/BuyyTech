import { useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { heroSlides } from '../data/homeData'

const HERO_LINKS = {
  phone: '/categories/mobile-tablet-accessories',
  gaming: '/categories/gaming-accessories',
  lifestyle: '/categories/smart-devices',
  audio: '/categories/audio-entertainment',
}

export default function HeroSection() {
  const [activeSlide, setActiveSlide] = useState(0)
  const navigate = useNavigate()
  const slide = heroSlides[activeSlide]
  const isRightTextSlide = activeSlide === 1 || activeSlide === 3

  const showPrevious = () => {
    setActiveSlide((current) => (current === 0 ? heroSlides.length - 1 : current - 1))
  }

  const showNext = () => {
    setActiveSlide((current) => (current === heroSlides.length - 1 ? 0 : current + 1))
  }

  return (
    <section className="bg-transparent">
      <div className="w-full px-4 sm:px-6 lg:px-8 xl:px-10 2xl:px-14">
        <div className="pb-1 lg:pb-1">
          <div
            className="group relative h-[310px] overflow-hidden rounded-[30px] bg-cover bg-center bg-no-repeat shadow-[0_24px_60px_rgba(15,23,42,0.14)] ring-1 ring-white/70 sm:h-[330px] lg:h-[350px]"
            style={{ backgroundImage: `url(${slide.image})` }}
          >
            <div className="absolute inset-y-0 left-0 w-full bg-[linear-gradient(90deg,rgba(255,255,255,0.24)_0%,rgba(255,255,255,0.08)_34%,rgba(255,255,255,0)_68%)] lg:w-[58%]" />
            <button
              type="button"
              onClick={showPrevious}
              className="absolute left-6 top-1/2 z-10 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-slate-700 opacity-0 shadow-[0_12px_28px_rgba(15,23,42,0.16)] backdrop-blur-sm transition-opacity duration-200 group-hover:opacity-100 hover:bg-white hover:text-slate-900 lg:flex"
              aria-label="Previous hero slide"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={showNext}
              className="absolute right-6 top-1/2 z-10 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-slate-700 opacity-0 shadow-[0_12px_28px_rgba(15,23,42,0.16)] backdrop-blur-sm transition-opacity duration-200 group-hover:opacity-100 hover:bg-white hover:text-slate-900 lg:flex"
              aria-label="Next hero slide"
            >
              <ChevronRight className="h-5 w-5" />
            </button>

            <div className="relative grid h-[calc(100%-32px)] items-center gap-4 px-5 py-5 sm:px-8 sm:py-6 lg:px-16 xl:px-20">
              <div
                className={`relative z-10 max-w-[270px] sm:max-w-[560px] lg:max-w-[64%] ${
                  isRightTextSlide ? 'lg:justify-self-end lg:pr-3' : 'lg:pl-3'
                }`}
              >
                <span className="inline-flex rounded-full border border-white/35 bg-white/18 px-3.5 py-1 text-[10px] font-semibold tracking-[0.08em] text-slate-950 shadow-[0_10px_24px_rgba(255,255,255,0.14)] backdrop-blur-[2px]">
                  {slide.pill}
                </span>
                <h1 className="mt-3 max-w-[520px] whitespace-pre-line text-[28px] font-bold leading-[1.02] tracking-[-0.05em] text-slate-950 drop-shadow-[0_1px_0_rgba(255,255,255,0.7)] sm:text-[34px] lg:text-[38px]">
                  {slide.title}
                </h1>
                <p className="mt-2.5 max-w-[250px] text-[13px] leading-5 text-slate-700/90 sm:max-w-[560px]">{slide.description}</p>
                <div className="mt-5 flex flex-wrap gap-2.5">
                  <button
                    type="button"
                    onClick={() => navigate(HERO_LINKS[slide.id] || '/shop')}
                    className="rounded-xl bg-blue-600 px-4 py-2.5 text-[12px] font-semibold text-white shadow-[0_12px_24px_rgba(37,99,235,0.24)] hover:bg-blue-700"
                  >
                    {slide.primaryAction}
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate('/deals')}
                    className="rounded-xl border border-white/35 bg-white/20 px-4 py-2.5 text-[12px] font-semibold text-slate-950 shadow-[0_10px_20px_rgba(255,255,255,0.14)] backdrop-blur-[2px] hover:bg-white/30"
                  >
                    {slide.secondaryAction}
                  </button>
                </div>
              </div>
            </div>

            <div className="relative z-10 flex h-8 items-center justify-center gap-2.5">
              {heroSlides.map((item, index) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveSlide(index)}
                  aria-label={`Go to ${item.id} slide`}
                  className={`h-2 rounded-full transition ${index === activeSlide ? 'w-7 bg-white shadow-[0_6px_18px_rgba(255,255,255,0.6)]' : 'w-2 bg-white/70'}`}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
