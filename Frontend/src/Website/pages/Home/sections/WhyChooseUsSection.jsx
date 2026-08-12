import { ArrowRight, BadgePercent, ShieldCheck, Truck } from 'lucide-react'
import { flashSale } from '../data/homeData'
import fullBg from '../../../../assets/Images/full_bg.png'

const dealPerks = [
  { label: 'Bundle savings', detail: 'Audio, gadgets and accessories', icon: BadgePercent },
  { label: 'Fast delivery', detail: 'Priority dispatch on deal picks', icon: Truck },
  { label: 'Verified stock', detail: 'Original products with support', icon: ShieldCheck },
]

export default function WhyChooseUsSection() {
  return (
    <section className="py-2">
      <div className="w-full px-4 sm:px-6 lg:px-8 xl:px-10 2xl:px-14">
        <div className="relative overflow-hidden rounded-[30px] border border-slate-200 bg-white shadow-[0_22px_56px_rgba(15,23,42,0.08)]">
          <div
            className="absolute inset-0 bg-cover bg-center opacity-95"
            style={{ backgroundImage: `url(${fullBg})` }}
            aria-hidden="true"
          />
          <div className="absolute inset-y-0 left-0 w-full bg-[linear-gradient(90deg,rgba(248,252,255,0.96)_0%,rgba(248,252,255,0.88)_45%,rgba(248,252,255,0.26)_100%)] lg:w-[70%]" />

          <div className="relative grid gap-6 px-5 py-6 sm:px-7 sm:py-8 lg:grid-cols-[1fr_360px] lg:items-center lg:px-10">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-rose-200 bg-rose-50 px-4 py-2 text-[11px] font-black uppercase tracking-[0.14em] text-rose-600">
                <BadgePercent className="h-4 w-4" />
                Weekend tech deal
              </div>

              <h2 className="mt-4 max-w-[640px] text-[30px] font-black leading-[1.02] tracking-[-0.05em] text-slate-950 sm:text-[42px] lg:text-[50px]">
                Upgrade your setup without waiting for a festival sale.
              </h2>

              <p className="mt-4 max-w-[560px] text-[14px] leading-7 text-slate-600 sm:text-[15px]">
                Pick from limited-time tech bundles with clear pricing, original stock and quick checkout support.
              </p>

              <div className="mt-6 grid gap-3 sm:grid-cols-3">
                {dealPerks.map((perk) => {
                  const Icon = perk.icon
                  return (
                    <div key={perk.label} className="rounded-[18px] border border-slate-200/80 bg-white/86 p-4 shadow-[0_12px_28px_rgba(15,23,42,0.05)] backdrop-blur-sm">
                      <Icon className="h-5 w-5 text-blue-600" />
                      <p className="mt-3 text-[13px] font-black text-slate-950">{perk.label}</p>
                      <p className="mt-1 text-[11px] leading-5 text-slate-500">{perk.detail}</p>
                    </div>
                  )
                })}
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  className="inline-flex items-center gap-2 rounded-[16px] bg-slate-950 px-6 py-3 text-[13px] font-black text-white shadow-[0_16px_34px_rgba(15,23,42,0.18)] hover:bg-blue-600"
                >
                  Shop Deal Picks
                  <ArrowRight className="h-4 w-4" />
                </button>
                <span className="rounded-[16px] border border-emerald-200 bg-emerald-50 px-5 py-3 text-[13px] font-bold text-emerald-700">
                  {flashSale.productHighlight.discount}
                </span>
              </div>
            </div>

            <div className="relative">
              <div className="rounded-[26px] border border-white/70 bg-white/84 p-5 shadow-[0_20px_46px_rgba(15,23,42,0.10)] backdrop-blur-sm">
                <div className="rounded-[22px] bg-[linear-gradient(180deg,#f7fbff,#eaf4ff)] p-5">
                  <img
                    src={flashSale.productHighlight.image}
                    alt={flashSale.productHighlight.name}
                    className="mx-auto h-[190px] w-auto object-contain drop-shadow-[0_20px_28px_rgba(15,23,42,0.18)] sm:h-[230px]"
                  />
                </div>
                <div className="mt-4">
                  <p className="text-[11px] font-black uppercase tracking-[0.16em] text-blue-600">
                    Deal spotlight
                  </p>
                  <h3 className="mt-2 text-[24px] font-black tracking-[-0.04em] text-slate-950">
                    {flashSale.productHighlight.name}
                  </h3>
                  <p className="mt-1 text-[13px] font-medium text-slate-500">
                    {flashSale.productHighlight.spec}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
