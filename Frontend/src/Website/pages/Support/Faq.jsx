import { Link } from 'react-router-dom'
import SupportPageShell from './sections/SupportPageShell'

const faqGroups = [
  {
    title: 'Orders and payments',
    items: [
      {
        question: 'How do I place an order on Buyy Tech?',
        answer:
          'Choose your product, add it to cart, review quantities, and continue to payment. After payment is confirmed, the order appears in My Orders and Track Orders.',
      },
      {
        question: 'Which payment methods do you support?',
        answer:
          'We are currently set up for secure card, UPI, and cash-on-delivery style flows in the UI. Final live gateway support can be connected later without changing the shopping experience.',
      },
      {
        question: 'Will I receive an order confirmation?',
        answer:
          'Yes. Once payment is confirmed, the order is saved to your profile, and you can review the order ID, delivery area, and item summary from the orders page.',
      },
    ],
  },
  {
    title: 'Shipping and delivery',
    items: [
      {
        question: 'Do you provide free shipping?',
        answer:
          'Most featured orders show free standard shipping in the current storefront experience. Delivery timelines can vary based on product category, inventory, and your selected area.',
      },
      {
        question: 'Can I track my package after checkout?',
        answer:
          'Yes. The Track Orders page is designed to show progress from order confirmation to dispatch and final delivery, so customers can stay updated without contacting support each time.',
      },
      {
        question: 'What happens if my area is not detected automatically?',
        answer:
          'You can allow location access from your browser. If the app cannot fetch it live, your latest available saved area is shown, and that value can still be used during browsing.',
      },
    ],
  },
  {
    title: 'Accounts and product support',
    items: [
      {
        question: 'Do I need an account to start shopping?',
        answer:
          'No. Guests can browse and even keep temporary preferences like location in local storage. Creating an account helps save your details, track orders, and keep shopping history connected.',
      },
      {
        question: 'Can I save my location after signing in?',
        answer:
          'Yes. Signed-in users can keep their saved location with their account session, while guest users can retain a temporary version in local storage for convenience.',
      },
      {
        question: 'How can I get help with a product after purchase?',
        answer:
          'Visit the support section, review warranty or returns guidance, and keep your order ID ready. This helps the team quickly verify the item and assist with the next step.',
      },
    ],
  },
]

export default function Faq() {
  return (
    <SupportPageShell
      eyebrow="Help Center"
      title="Frequently asked questions for shopping, delivery, and account support"
      description="Clear answers for the most common Buyy Tech questions, from placing an order to tracking delivery and managing your saved location."
      actions={[
        { to: '/support', label: 'Back to Support', variant: 'secondary' },
        { to: '/shop', label: 'Continue Shopping' },
      ]}
    >
      <div className="grid gap-5 lg:grid-cols-3">
        {faqGroups.map((group) => (
          <article
            key={group.title}
            className="rounded-[26px] border border-sky-100 bg-[linear-gradient(180deg,rgba(255,255,255,0.96),rgba(241,249,255,0.88))] p-5 shadow-[0_14px_34px_rgba(15,23,42,0.04)]"
          >
            <h2 className="text-[22px] font-bold tracking-[-0.03em] text-slate-950">{group.title}</h2>
            <div className="mt-5 space-y-4">
              {group.items.map((item) => (
                <div key={item.question} className="rounded-[20px] border border-sky-50 bg-white/80 p-4">
                  <h3 className="text-[16px] font-semibold text-slate-900">{item.question}</h3>
                  <p className="mt-2 text-[14px] leading-7 text-slate-600">{item.answer}</p>
                </div>
              ))}
            </div>
          </article>
        ))}
      </div>

      <div className="mt-6 rounded-[26px] border border-sky-100 bg-[linear-gradient(180deg,rgba(229,246,255,0.7),rgba(255,255,255,0.92))] p-6">
        <h2 className="text-[22px] font-bold tracking-[-0.03em] text-slate-950">Need a quicker answer?</h2>
        <p className="mt-3 max-w-3xl text-[14px] leading-7 text-slate-600">
          Start with your order ID, area name, and product name before contacting support. Those three details usually help resolve most delivery, payment, or warranty questions faster.
        </p>
        <Link
          to="/support"
          className="mt-5 inline-flex rounded-[15px] border border-sky-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-blue-300 hover:text-blue-700"
        >
          Visit Support Center
        </Link>
      </div>
    </SupportPageShell>
  )
}
