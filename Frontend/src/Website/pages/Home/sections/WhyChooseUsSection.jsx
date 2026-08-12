import { BadgeCheck, RotateCcw, ShieldCheck, Truck } from 'lucide-react'
import { trustedBenefits } from '../data/homeData'

const icons = [BadgeCheck, ShieldCheck, Truck, RotateCcw]

export default function WhyChooseUsSection() {
  return (
    <section className="py-3">
      <div className="mx-auto w-full max-w-[1480px] px-4 sm:px-6 lg:px-8">
        <div className="mb-3">
          <p className="inline-flex items-center gap-1.5 text-[11px] font-black text-[#168fda]">
            <span className="h-3 w-3 rounded-full bg-[#168fda]" />
            Why Shop With BuyyTech
          </p>
        </div>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {trustedBenefits.slice(0, 4).map((item, index) => {
            const Icon = icons[index]
            return (
              <article key={item.title} className="flex min-h-[96px] items-center gap-4 rounded-[8px] border border-sky-100 bg-white p-4 shadow-[0_12px_28px_rgba(14,116,144,0.07)]">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#eff8ff] text-[#168fda]">
                  <Icon className="h-5 w-5" />
                </span>
                <div>
                  <h3 className="text-[13px] font-black text-slate-950">{item.title}</h3>
                  <p className="mt-1 text-[11px] leading-5 text-slate-500">{item.detail}</p>
                </div>
              </article>
            )
          })}
        </div>
      </div>
    </section>
  )
}
