import { ChevronRight, Shield, Truck, WalletCards, Award, Headphones } from 'lucide-react'
import { brandNames, trustedBenefits } from '../data/homeData'

const icons = [Truck, WalletCards, Shield, Award, Headphones]

export default function TestimonialsSection() {
  return (
    <section className="py-4">
      <div className="w-full space-y-5 px-4 sm:px-6 lg:px-8 xl:px-10 2xl:px-14">
        <div className="grid gap-3 rounded-[28px] border border-slate-200 bg-white p-4 shadow-[0_18px_40px_rgba(15,23,42,0.05)] md:grid-cols-3 xl:grid-cols-5">
          {trustedBenefits.map((item, index) => {
            const Icon = icons[index]
            return (
              <div key={item.title} className="flex items-center gap-4 rounded-3xl px-3 py-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-600 text-white">
                  <Icon className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-[15px] font-semibold text-slate-900">{item.title}</p>
                  <p className="text-sm text-slate-500">{item.detail}</p>
                </div>
              </div>
            )
          })}
        </div>

        <div className="flex flex-col gap-3 rounded-[28px] border border-slate-200 bg-white px-5 py-4 shadow-[0_18px_40px_rgba(15,23,42,0.05)] lg:flex-row lg:items-center lg:justify-between">
          <h2 className="text-[22px] font-bold tracking-[-0.04em] text-slate-950">Our Premium Brands</h2>
          <div className="flex flex-wrap items-center gap-x-8 gap-y-3 text-[24px] font-black uppercase tracking-[-0.05em] text-slate-950">
            {brandNames.map((brand) => (
              <span key={brand}>{brand}</span>
            ))}
          </div>
          <button type="button" className="flex h-11 w-11 items-center justify-center rounded-full border border-slate-200 text-blue-600">
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>
      </div>
    </section>
  )
}
