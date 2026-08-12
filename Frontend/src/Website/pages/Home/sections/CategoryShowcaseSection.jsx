import { useEffect, useState } from 'react'
import { BadgePercent, ChevronLeft, ChevronRight } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import bestDealOne from '../../../../assets/Images/Home/Best Deal/Best-Deal-1.png'
import bestDealTwo from '../../../../assets/Images/Home/Best Deal/Best-Deal-2.png'
import bestDealThree from '../../../../assets/Images/Home/Best Deal/Best-Deal-3.png'
import bestDealFour from '../../../../assets/Images/Home/Best Deal/Best-Deal-4.png'
import bestDealFive from '../../../../assets/Images/Home/Best Deal/Best-Deal-5.png'

const timerParts = [
  { value: '15', label: 'Days' },
  { value: '10', label: 'Hours' },
  { value: '56', label: 'Mins' },
  { value: '54', label: 'Secs' },
]

const dealSlides = [
  {
    id: 'premium-audio',
    eyebrow: 'Best Deal',
    title: 'Premium Audio for Every Beat',
    description: 'Shop high-quality headphones and audio essentials with immersive sound, all-day comfort and exceptional savings.',
    image: bestDealOne,
    imageAlt: 'Premium headphones and audio accessories on special offer',
    background: '#eaf7ff',
    accent: '#0787cf',
    href: '/categories/audio-entertainment',
    cta: 'Shop Audio Deals',
  },
  {
    id: 'performance-pc',
    eyebrow: 'Computer Deals',
    title: 'Powerful Computers Built to Perform',
    description: 'Discover reliable desktop computers for business, creative work and everyday productivity at competitive prices.',
    image: bestDealTwo,
    imageAlt: 'High-performance desktop computer available at BuyyTech',
    background: '#eef3ff',
    accent: '#3157c8',
    href: '/categories/computers',
    cta: 'Shop Computers',
  },
  {
    id: 'gaming-deal',
    eyebrow: 'Gaming Essentials',
    title: 'Upgrade Your Complete Gaming Setup',
    description: 'Find responsive gaming accessories designed for accurate control, immersive play and dependable performance.',
    image: bestDealThree,
    imageAlt: 'Gaming accessories and equipment featured in a limited-time deal',
    background: '#fff4e8',
    accent: '#d85c18',
    href: '/categories/gaming-accessories',
    cta: 'Explore Gaming Gear',
  },
  {
    id: 'smart-devices',
    eyebrow: 'Smart Technology',
    title: 'Smart Devices for Modern Living',
    description: 'Make every day easier with connected smart devices combining useful features, dependable quality and great value.',
    image: bestDealFour,
    imageAlt: 'Latest smart devices and connected technology on sale',
    background: '#eafaf5',
    accent: '#087f6b',
    href: '/categories/smart-devices',
    cta: 'Shop Smart Devices',
  },
  {
    id: 'tech-accessories',
    eyebrow: 'Accessory Offers',
    title: 'Essential Accessories for Your Tech',
    description: 'Complete your setup with quality computer and laptop accessories chosen for convenience, compatibility and lasting use.',
    image: bestDealFive,
    imageAlt: 'Computer and laptop accessories available at special prices',
    background: '#fff0f5',
    accent: '#c92f6f',
    href: '/categories/laptop-accessories',
    cta: 'Shop Accessories',
  },
]

export default function CategoryShowcaseSection() {
  const navigate = useNavigate()
  const [activeSlide, setActiveSlide] = useState(0)
  const [paused, setPaused] = useState(false)
  const slide = dealSlides[activeSlide]

  useEffect(() => {
    if (paused) return undefined

    const intervalId = window.setInterval(() => {
      setActiveSlide((current) => (current + 1) % dealSlides.length)
    }, 3800)

    return () => window.clearInterval(intervalId)
  }, [paused])

  const showPrevious = () => {
    setActiveSlide((current) => (current === 0 ? dealSlides.length - 1 : current - 1))
  }

  const showNext = () => {
    setActiveSlide((current) => (current + 1) % dealSlides.length)
  }

  return (
    <section className="py-4">
      <div className="mx-auto w-full max-w-[1480px] px-4 sm:px-6 lg:px-8">
        <article
          className="group relative overflow-hidden rounded-[8px] border border-slate-200 shadow-[0_14px_34px_rgba(15,23,42,0.08)] transition-colors duration-500"
          style={{ backgroundColor: slide.background }}
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          onFocusCapture={() => setPaused(true)}
          onBlurCapture={() => setPaused(false)}
          aria-roledescription="carousel"
          aria-label="Best deals"
        >
          <div className="grid min-h-[350px] items-center gap-5 px-5 py-8 sm:px-9 lg:min-h-[390px] lg:grid-cols-[minmax(0,0.9fr)_minmax(440px,1.1fr)] lg:px-14 lg:py-7">
            <div className="relative z-10 max-w-[560px]" aria-live="polite">
              <p className="inline-flex items-center gap-2 text-[13px] font-extrabold uppercase" style={{ color: slide.accent }}>
                <span className="flex h-6 w-6 items-center justify-center rounded-full text-white" style={{ backgroundColor: slide.accent }}>
                  <BadgePercent className="h-3.5 w-3.5" />
                </span>
                {slide.eyebrow}
              </p>

              <h2 className="mt-4 max-w-[560px] text-[34px] font-bold leading-[1.1] text-slate-950 sm:text-[42px] lg:text-[48px]">
                {slide.title}
              </h2>
              <p className="mt-4 max-w-[520px] text-[15px] leading-7 text-slate-600 sm:text-[16px]">{slide.description}</p>

              <div className="mt-5 flex flex-wrap gap-2">
                {timerParts.map((part) => (
                  <div key={part.label} className="min-w-[58px] rounded-[6px] border border-white bg-white/90 px-3 py-2 text-center shadow-[0_6px_16px_rgba(15,23,42,0.06)]">
                    <p className="text-[20px] font-extrabold leading-none text-slate-950">{part.value}</p>
                    <p className="mt-1 text-[10px] font-bold text-slate-500">{part.label}</p>
                  </div>
                ))}
              </div>

              <button
                type="button"
                onClick={() => navigate(slide.href)}
                className="mt-6 min-h-12 rounded-[6px] px-7 text-[14px] font-extrabold text-white shadow-[0_10px_22px_rgba(15,23,42,0.14)] transition hover:-translate-y-0.5"
                style={{ backgroundColor: slide.accent }}
              >
                {slide.cta}
              </button>
            </div>

            <div className="relative flex min-h-[290px] w-full items-start justify-center self-start sm:min-h-[340px] lg:min-h-[370px]">
              <img
                key={slide.id}
                src={slide.image}
                alt={slide.imageAlt}
                className="h-[290px] w-full object-contain object-top drop-shadow-[0_24px_34px_rgba(15,23,42,0.18)] sm:h-[340px] lg:h-[390px]"
              />
            </div>
          </div>

          <button
            type="button"
            onClick={showPrevious}
            className="absolute left-3 top-1/2 hidden h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-slate-200 bg-white/90 text-slate-700 shadow-sm transition hover:bg-white hover:text-[#0787cf] lg:flex"
            aria-label="Previous best deal"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={showNext}
            className="absolute right-3 top-1/2 hidden h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-slate-200 bg-white/90 text-slate-700 shadow-sm transition hover:bg-white hover:text-[#0787cf] lg:flex"
            aria-label="Next best deal"
          >
            <ChevronRight className="h-4 w-4" />
          </button>

          <div className="absolute bottom-4 left-1/2 flex -translate-x-1/2 items-center gap-2">
            {dealSlides.map((item, index) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveSlide(index)}
                className={`h-2 rounded-full transition-all ${index === activeSlide ? 'w-7' : 'w-2 bg-slate-400/45'}`}
                style={index === activeSlide ? { backgroundColor: slide.accent } : undefined}
                aria-label={`Show deal ${index + 1}: ${item.title}`}
                aria-current={index === activeSlide ? 'true' : undefined}
              />
            ))}
          </div>
        </article>
      </div>
    </section>
  )
}
