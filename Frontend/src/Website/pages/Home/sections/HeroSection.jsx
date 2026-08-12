import { useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { FaCartShopping, FaStar } from 'react-icons/fa6'
import { useNavigate } from 'react-router-dom'
import { heroSlides } from '../data/homeData'

const HERO_LINKS = {
  'premium-audio': '/categories/audio-entertainment',
  phone: '/categories/mobile-tablet-accessories',
  gaming: '/categories/gaming-accessories',
  lifestyle: '/categories/smart-devices',
  audio: '/categories/audio-entertainment',
}

const REVIEW_AVATARS = [
  'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=facearea&facepad=2&w=96&h=96&q=80',
  'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=facearea&facepad=2&w=96&h=96&q=80',
  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=facearea&facepad=2&w=96&h=96&q=80',
  'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=facearea&facepad=2&w=96&h=96&q=80',
]

export default function HeroSection() {
  const [activeSlide, setActiveSlide] = useState(0)
  const navigate = useNavigate()
  const slide = heroSlides[activeSlide]
  const isRightTextSlide = activeSlide === 1 || activeSlide === 3
  const isPremiumHeadphoneSlide = slide.id === 'premium-audio'

  const showPrevious = () => {
    setActiveSlide((current) => (current === 0 ? heroSlides.length - 1 : current - 1))
  }

  const showNext = () => {
    setActiveSlide((current) => (current === heroSlides.length - 1 ? 0 : current + 1))
  }

  const goToPrimaryAction = () => {
    navigate(HERO_LINKS[slide.id] || '/shop')
  }

  const renderSlideControls = (activeColor = 'bg-white') => (
    <div className="relative z-10 flex h-8 items-center justify-center gap-2.5">
      {heroSlides.map((item, index) => (
        <button
          key={item.id}
          type="button"
          onClick={() => setActiveSlide(index)}
          aria-label={`Go to ${item.id} slide`}
          className={`h-2 rounded-full transition ${index === activeSlide ? `w-7 ${activeColor} shadow-[0_6px_18px_rgba(236,72,153,0.32)]` : 'w-2 bg-white/70'}`}
        />
      ))}
    </div>
  )

  if (isPremiumHeadphoneSlide) {
    return (
      <section className="bg-transparent py-4">
        <div className="mx-auto w-full max-w-[1480px] px-4 sm:px-6 lg:px-8">
          <div className="pb-1 lg:pb-1">
            <div
              className="group relative min-h-[390px] overflow-hidden rounded-[8px] border border-white/80 bg-cover bg-[position:62%_center] bg-no-repeat shadow-[0_12px_34px_rgba(15,23,42,0.10)] sm:min-h-[370px] lg:min-h-[350px] lg:bg-center"
              style={{
                backgroundImage: `linear-gradient(90deg, rgba(255,255,255,0.98) 0%, rgba(255,255,255,0.94) 34%, rgba(255,255,255,0.42) 62%, rgba(255,255,255,0.04) 100%), url(${slide.image})`,
              }}
            >
              <button
                type="button"
                onClick={showPrevious}
                className="absolute left-5 top-1/2 z-20 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-slate-700 opacity-0 shadow-[0_12px_28px_rgba(15,23,42,0.14)] backdrop-blur-sm transition-opacity duration-200 group-hover:opacity-100 hover:bg-white hover:text-slate-950 lg:flex"
                aria-label="Previous hero slide"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={showNext}
                className="absolute right-5 top-1/2 z-20 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-slate-700 opacity-0 shadow-[0_12px_28px_rgba(15,23,42,0.14)] backdrop-blur-sm transition-opacity duration-200 group-hover:opacity-100 hover:bg-white hover:text-slate-950 lg:flex"
                aria-label="Next hero slide"
              >
                <ChevronRight className="h-5 w-5" />
              </button>

              <div className="relative z-10 grid min-h-[358px] items-center px-6 pb-5 pt-8 sm:min-h-[338px] sm:px-10 lg:min-h-[318px] lg:px-16 xl:px-20">
                <div className="max-w-[330px] sm:max-w-[430px] lg:max-w-[465px]">
                  <div className="inline-flex items-center gap-2 text-[12px] font-bold text-pink-500">
                    <span className="flex h-5 w-5 items-center justify-center rounded-full bg-pink-500 text-white shadow-[0_8px_20px_rgba(236,72,153,0.28)]">
                      <span className="h-1.5 w-1.5 rounded-full bg-white" />
                    </span>
                    {slide.pill}
                  </div>

                  <h1 className="mt-5 whitespace-pre-line text-[38px] font-bold leading-[1.05] text-slate-950 drop-shadow-[0_1px_0_rgba(255,255,255,0.9)] sm:text-[48px] lg:text-[54px]">
                    {slide.title}
                  </h1>

                  <div className="mt-7 flex flex-wrap items-center gap-5">
                    <button
                      type="button"
                      onClick={goToPrimaryAction}
                      className="inline-flex h-12 items-center gap-2 rounded-[6px] bg-[#1698dc] px-6 text-[14px] font-bold text-white shadow-[0_16px_30px_rgba(22,152,220,0.28)] hover:bg-[#087fbd]"
                    >
                      <FaCartShopping className="h-4 w-4" />
                      {slide.primaryAction}
                    </button>

                    <div className="flex min-w-0 items-center gap-3">
                      <div className="flex -space-x-2.5">
                        {REVIEW_AVATARS.map((avatar, index) => (
                          <img
                            key={avatar}
                            src={avatar}
                            alt={`Reviewer ${index + 1}`}
                            className="h-9 w-9 rounded-full border-2 border-white object-cover shadow-[0_8px_16px_rgba(15,23,42,0.12)]"
                          />
                        ))}
                      </div>
                      <div>
                        <div className="flex gap-0.5 text-[#168fda]" aria-label="5 star rating">
                          {Array.from({ length: 5 }).map((_, index) => (
                            <FaStar key={index} className="h-3.5 w-3.5" />
                          ))}
                        </div>
                        <p className="mt-1 text-[12px] font-bold leading-none text-slate-700">{slide.reviews}</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="absolute left-[52%] top-[18%] z-10 hidden h-[74px] w-[74px] -translate-x-1/2 items-center justify-center rounded-full bg-white text-center shadow-[0_18px_36px_rgba(15,23,42,0.12)] ring-1 ring-sky-100 md:flex xl:left-[56%]">
                <div className="text-[12px] font-black leading-tight text-[#158bc8]">
                  <span className="block">{slide.discount}</span>
                  <span className="block text-[15px]">{slide.price}</span>
                </div>
              </div>

              <div className="absolute bottom-5 left-0 right-0 z-10">
                {renderSlideControls('bg-pink-500')}
              </div>
            </div>
          </div>
        </div>
      </section>
    )
  }

  return (
    <section className="bg-transparent py-4">
      <div className="mx-auto w-full max-w-[1480px] px-4 sm:px-6 lg:px-8">
        <div className="pb-1 lg:pb-1">
          <div
            className="group relative h-[310px] overflow-hidden rounded-[8px] bg-cover bg-center bg-no-repeat shadow-[0_12px_34px_rgba(15,23,42,0.10)] ring-1 ring-white/70 sm:h-[330px] lg:h-[350px]"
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
                    onClick={goToPrimaryAction}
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

            {renderSlideControls()}
          </div>
        </div>
      </div>
    </section>
  )
}
