import { Zap, Clock } from 'lucide-react'
import { flashSale } from '../data/homeData'

export default function FlashSaleSection() {
  return (
    <section className="py-7">
      <div className="mx-auto w-full max-w-[1480px] px-4 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-[32px] bg-gradient-to-r from-amber-400 via-red-400 to-rose-500 shadow-[0_24px_48px_rgba(244,63,94,0.25)]">
          {/* Animated background elements */}
          <div className="absolute inset-0 opacity-20">
            <div className="absolute -left-20 -top-20 h-60 w-60 rounded-full bg-white blur-3xl" />
            <div className="absolute -right-20 -bottom-20 h-60 w-60 rounded-full bg-white blur-3xl" />
          </div>

          <div className="relative grid min-h-[320px] items-center gap-8 px-6 py-8 sm:px-10 sm:py-12 lg:grid-cols-2 lg:px-14">
            {/* Left Content */}
            <div className="max-w-md">
              <div className="mb-4 flex items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/30 backdrop-blur-md px-3 py-1.5 text-[13px] font-bold text-white">
                  <Zap className="h-4 w-4" />
                  {flashSale.badge}
                </span>
              </div>

              <h2 className="text-[36px] sm:text-[42px] font-black leading-[1.1] tracking-[-0.05em] text-white">
                {flashSale.title}
              </h2>

              <p className="mt-4 text-[14px] leading-6 text-white/90">
                {flashSale.subtitle}
              </p>

              <div className="mt-6 flex items-center gap-3 rounded-[18px] bg-white/20 backdrop-blur-md px-4 py-3 border border-white/30">
                <Clock className="h-5 w-5 text-white flex-shrink-0" />
                <div>
                  <p className="text-[11px] font-medium text-white/80 uppercase tracking-[0.08em]">Ends in</p>
                  <p className="text-[16px] font-bold text-white">{flashSale.countdown}</p>
                </div>
              </div>

              <button
                type="button"
                className="mt-6 w-full rounded-[18px] bg-white px-6 py-3.5 text-[14px] font-bold text-rose-500 shadow-[0_16px_32px_rgba(255,255,255,0.3)] transition-all hover:shadow-[0_20px_40px_rgba(255,255,255,0.4)] hover:scale-105 active:scale-95"
              >
                {flashSale.cta}
              </button>
            </div>

            {/* Right Product Card */}
            <div className="relative flex items-center justify-center">
              <div className="relative w-full max-w-[300px]">
                {/* Product card background */}
                <div className="absolute inset-0 rounded-[24px] bg-gradient-to-br from-white/40 to-white/10 backdrop-blur-md border border-white/50" />

                {/* Product image section */}
                <div className="relative p-6 sm:p-8">
                  <div className="mb-4 flex items-center justify-center">
                    <img
                      src={flashSale.productHighlight.image}
                      alt={flashSale.productHighlight.name}
                      className="h-[140px] sm:h-[180px] w-auto object-contain drop-shadow-[0_16px_24px_rgba(0,0,0,0.15)]"
                    />
                  </div>

                  {/* Product details */}
                  <div className="rounded-[8px] bg-white/30 backdrop-blur-sm px-4 py-3 border border-white/40">
                    <p className="text-[13px] font-bold text-white/90 uppercase tracking-[0.08em]">
                      {flashSale.productHighlight.spec}
                    </p>
                    <h3 className="mt-1 text-[18px] font-bold text-white leading-[1.2]">
                      {flashSale.productHighlight.name}
                    </h3>
                    <div className="mt-2 inline-flex rounded-full bg-white/20 px-3 py-1 text-[12px] font-bold text-white">
                      {flashSale.productHighlight.discount}
                    </div>
                  </div>
                </div>
              </div>

              {/* Decorative badge */}
              <div className="absolute -right-4 -top-4 rounded-full bg-yellow-300 px-4 py-2 font-bold text-rose-600 shadow-lg text-[13px]">
                50% OFF
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
