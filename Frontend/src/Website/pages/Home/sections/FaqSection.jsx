import { blogCards } from '../data/homeData'

export default function FaqSection() {
  return (
    <section className="py-2">
      <div className="mx-auto w-full max-w-[1480px] px-4 sm:px-6 lg:px-8">
        <div className="mb-6 flex items-end justify-between gap-4">
          <h2 className="text-[24px] font-bold tracking-[-0.04em] text-slate-950">Latest From Our Blog</h2>
          <button type="button" className="text-sm font-semibold text-blue-600">View All Articles</button>
        </div>

        <div className="grid gap-5 lg:grid-cols-3">
          {blogCards.map((card) => (
            <article key={card.title} className="overflow-hidden rounded-[8px] border border-slate-200 bg-white shadow-[0_18px_42px_rgba(15,23,42,0.05)]">
              <div className="grid items-center gap-5 p-6 sm:grid-cols-[1fr_170px]">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-blue-600">{card.label}</p>
                  <h3 className="mt-4 text-[22px] font-bold leading-[1.15] tracking-[-0.04em] text-slate-950">{card.title}</h3>
                  <p className="mt-3 text-[13px] leading-6 text-slate-500">{card.detail}</p>
                  <button type="button" className="mt-5 text-sm font-semibold text-blue-600">Read More</button>
                </div>
                <div className="flex justify-center sm:justify-end">
                  <img src={card.image} alt={card.title} className="max-h-36 w-auto object-contain drop-shadow-[0_18px_26px_rgba(15,23,42,0.14)]" />
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
