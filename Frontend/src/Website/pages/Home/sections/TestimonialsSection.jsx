import { Mail } from 'lucide-react'
import { brandNames } from '../data/homeData'

const reviews = [
  {
    name: 'Daniel Kim',
    text: 'Amazing experience! The product quality is excellent and delivery was super fast.',
    image: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=facearea&facepad=2&w=96&h=96&q=80',
  },
  {
    name: 'Sarah Johnson',
    text: 'BuyyTech offers the best prices and genuine products. Highly recommended!',
    image: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=facearea&facepad=2&w=96&h=96&q=80',
  },
  {
    name: 'Michael Brown',
    text: 'Great customer service and easy returns. I will definitely shop here again.',
    image: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=facearea&facepad=2&w=96&h=96&q=80',
  },
]

export default function TestimonialsSection() {
  return (
    <section className="py-3">
      <div className="mx-auto w-full max-w-[1480px] space-y-8 px-4 sm:px-6 lg:px-8">
        <div>
          <p className="inline-flex items-center gap-1.5 text-[11px] font-black text-[#168fda]">
            <span className="h-3 w-3 rounded-full bg-[#168fda]" />
            Shop by Brand
          </p>
          <div className="mt-3 grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-8">
            {brandNames.map((brand) => (
              <div key={brand} className="flex h-16 items-center justify-center rounded-[8px] border border-sky-100 bg-white px-4 text-[18px] font-black uppercase tracking-[-0.03em] text-[#1679bd] shadow-[0_10px_24px_rgba(14,116,144,0.06)]">
                {brand}
              </div>
            ))}
          </div>
        </div>

        <div>
          <p className="inline-flex items-center gap-1.5 text-[11px] font-black text-[#168fda]">
            <span className="h-3 w-3 rounded-full bg-[#168fda]" />
            Customer Reviews
          </p>
          <div className="mt-3 grid gap-5 lg:grid-cols-3">
            {reviews.map((review) => (
              <article key={review.name} className="rounded-[8px] border border-sky-100 bg-white p-5 shadow-[0_12px_28px_rgba(14,116,144,0.07)]">
                <div className="text-[14px] font-black tracking-[0.08em] text-amber-400">*****</div>
                <p className="mt-3 text-[13px] leading-6 text-slate-700">{review.text}</p>
                <div className="mt-4 flex items-center gap-3">
                  <img src={review.image} alt={review.name} className="h-9 w-9 rounded-full object-cover" />
                  <span className="text-[12px] font-bold text-slate-700">- {review.name}</span>
                </div>
              </article>
            ))}
          </div>
        </div>

        <div className="rounded-[8px] border border-sky-100 bg-[linear-gradient(100deg,#eaf7ff,#f8fcff)] p-5 shadow-[0_14px_34px_rgba(14,116,144,0.08)] sm:p-6">
          <div className="grid gap-5 lg:grid-cols-[1fr_520px] lg:items-center">
            <div className="flex items-center gap-4">
              <span className="flex h-14 w-14 items-center justify-center rounded-[8px] bg-[#168fda] text-white shadow-[0_12px_24px_rgba(22,143,218,0.22)]">
                <Mail className="h-7 w-7" />
              </span>
              <div>
                <h2 className="text-[24px] font-bold tracking-[-0.03em] text-slate-950">Stay Updated with BuyyTech</h2>
                <p className="mt-1 text-[13px] leading-6 text-slate-600">Subscribe to our newsletter for the latest deals, new arrivals and tech updates.</p>
              </div>
            </div>
            <form className="flex gap-3">
              <input
                type="email"
                placeholder="Enter your email"
                className="h-12 min-w-0 flex-1 rounded-[6px] border border-sky-100 bg-white px-4 text-[13px] outline-none focus:border-sky-300"
              />
              <button type="submit" className="rounded-[6px] bg-[#168fda] px-6 text-[13px] font-black text-white">
                Subscribe
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
  )
}
