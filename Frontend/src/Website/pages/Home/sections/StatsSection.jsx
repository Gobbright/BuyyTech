import { useEffect, useRef } from 'react'
import { offerCards } from '../data/homeData'

export default function StatsSection() {
  const sliderRef = useRef(null)
  const cards = [...offerCards, ...offerCards]

  useEffect(() => {
    const node = sliderRef.current
    if (!node) return

    let frameId
    let paused = false

    const tick = () => {
      if (!paused) {
        const maxScrollLeft = node.scrollWidth - node.clientWidth
        if (node.scrollLeft >= maxScrollLeft - 2) {
          node.scrollTo({ left: 0, behavior: 'auto' })
        } else {
          node.scrollLeft += 2
        }
      }

      frameId = window.setTimeout(tick, 12)
    }

    const handleEnter = () => {
      paused = true
    }

    const handleLeave = () => {
      paused = false
    }

    tick()
    node.addEventListener('mouseenter', handleEnter)
    node.addEventListener('mouseleave', handleLeave)

    return () => {
      window.clearTimeout(frameId)
      node.removeEventListener('mouseenter', handleEnter)
      node.removeEventListener('mouseleave', handleLeave)
    }
  }, [])

  return (
    <section className="py-2">
      <div className="mx-auto w-full max-w-[1480px] px-4 sm:px-6 lg:px-8">
        <div className="mb-5">
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-blue-600">Special Benefits</p>
          <h3 className="mt-1 text-[20px] font-bold text-slate-900 sm:text-[24px]">Exclusive Offers For You</h3>
        </div>

        <div
          ref={sliderRef}
          className="flex gap-5 overflow-x-auto scroll-smooth [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {cards.map((card, index) => (
            <article key={`${card.title}-${index}`} className="min-w-[290px] flex-[0_0_290px] overflow-hidden rounded-[8px] border border-slate-200 bg-[linear-gradient(135deg,#ffffff,#f3f7ff)] px-7 py-7 shadow-[0_18px_42px_rgba(15,23,42,0.05)]">
              <div className="grid items-center gap-4 sm:grid-cols-[1fr_130px]">
                <div>
                  <h2 className="text-[24px] font-bold tracking-[-0.04em] text-slate-950">{card.title}</h2>
                  <p className="mt-3 whitespace-pre-line text-[13px] leading-6 text-slate-500">{card.detail}</p>
                  <button type="button" className="mt-5 text-sm font-semibold text-blue-600">
                    {card.action}
                  </button>
                </div>
                <div className="flex justify-center sm:justify-end">
                  <img src={card.image} alt={card.title} className="max-h-32 w-auto object-contain drop-shadow-[0_16px_22px_rgba(15,23,42,0.14)]" />
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
