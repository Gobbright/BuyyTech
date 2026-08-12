import { Link } from 'react-router-dom'

const supportCards = [
  {
    title: 'Frequently Asked Questions',
    description: 'Quick answers for shopping, delivery, payments, and account help.',
    to: '/faq',
    cta: 'Open FAQ',
  },
  {
    title: 'Privacy Policy',
    description: 'Understand how customer data, saved location, and shopping information are handled.',
    to: '/privacy-policy',
    cta: 'Read Policy',
  },
  {
    title: 'Terms and Conditions',
    description: 'Review the key guidelines for using Buyy Tech, ordering, and support access.',
    to: '/terms-conditions',
    cta: 'View Terms',
  },
]

export default function SupportHeroSection() {
  return (
    <section className="px-4 py-8 sm:px-6 lg:px-8 xl:px-10 2xl:px-14">
      <div className="mx-auto max-w-6xl overflow-hidden rounded-[34px] border border-sky-100 bg-[linear-gradient(135deg,rgba(255,255,255,0.96),rgba(235,248,255,0.95))] shadow-[0_22px_55px_rgba(14,116,144,0.08)]">
        <div className="border-b border-sky-100 px-6 py-10 sm:px-8 lg:px-10">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-blue-600">Support Center</p>
          <h1 className="mt-3 max-w-3xl text-[32px] font-bold tracking-[-0.05em] text-slate-950 sm:text-[38px]">
            Customer help, shopping guidance, and policy details in one place
          </h1>
          <p className="mt-4 max-w-3xl text-[15px] leading-7 text-slate-600">
            Browse answers for common questions, review privacy and terms content, and move through your Buyy Tech shopping journey with clearer support information.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              to="/faq"
              className="inline-flex rounded-[16px] bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-[0_12px_24px_rgba(37,99,235,0.18)] transition hover:bg-blue-700"
            >
              Open FAQ
            </Link>
            <Link
              to="/orders"
              className="inline-flex rounded-[16px] border border-sky-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:border-blue-300 hover:text-blue-700"
            >
              View My Orders
            </Link>
          </div>
        </div>

        <div className="grid gap-5 px-6 py-8 sm:px-8 lg:grid-cols-3 lg:px-10">
          {supportCards.map((card) => (
            <article
              key={card.title}
              className="rounded-[26px] border border-sky-100 bg-[linear-gradient(180deg,rgba(255,255,255,0.98),rgba(241,249,255,0.9))] p-5 shadow-[0_14px_34px_rgba(15,23,42,0.04)]"
            >
              <h2 className="text-[22px] font-bold tracking-[-0.03em] text-slate-950">{card.title}</h2>
              <p className="mt-3 text-[14px] leading-7 text-slate-600">{card.description}</p>
              <Link
                to={card.to}
                className="mt-5 inline-flex rounded-[15px] border border-sky-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-blue-300 hover:text-blue-700"
              >
                {card.cta}
              </Link>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
