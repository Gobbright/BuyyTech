import SupportPageShell from './sections/SupportPageShell'

const termsSections = [
  {
    title: 'Using the website',
    points: [
      'Buyy Tech is intended for lawful browsing, product discovery, account access, and ecommerce-related transactions.',
      'Customers should provide accurate information during registration, checkout, and support requests so orders can be processed correctly.',
      'We may update product details, pricing, offers, or availability as inventory and business needs change.',
    ],
  },
  {
    title: 'Orders and payments',
    points: [
      'An order is considered confirmed only after the payment step or accepted checkout flow is completed successfully.',
      'Cart pricing, taxes, and displayed shipping benefits may change if inventory, region, or promotional conditions are updated before confirmation.',
      'If any payment, pricing, or product mismatch is identified, the order may be reviewed before fulfillment continues.',
    ],
  },
  {
    title: 'Returns, support, and service expectations',
    points: [
      'Support decisions can depend on product condition, order history, warranty scope, and the issue reported by the customer.',
      'Customers should keep order confirmation details available when requesting return, replacement, or delivery help.',
      'Response times can vary based on the request type, but the platform is designed to make support paths easier through saved orders and tracking.',
    ],
  },
  {
    title: 'Platform rights and updates',
    points: [
      'The site layout, branding, content, and customer experience flows belong to Buyy Tech and may not be copied or misused without permission.',
      'We may revise these terms to reflect business, operational, or legal updates, and revised versions should replace earlier wording on this page.',
      'Continued use of the website after updates indicates acceptance of the current published terms.',
    ],
  },
]

export default function TermsConditions() {
  return (
    <SupportPageShell
      eyebrow="Terms and Conditions"
      title="Guidelines for using Buyy Tech, placing orders, and accessing support"
      description="These terms set expectations for browsing, account creation, checkout, delivery-related communication, and the way Buyy Tech manages product and platform usage."
      actions={[
        { to: '/privacy-policy', label: 'View Privacy Policy', variant: 'secondary' },
        { to: '/support', label: 'Support Center' },
      ]}
    >
      <div className="space-y-5">
        {termsSections.map((section) => (
          <article
            key={section.title}
            className="rounded-[26px] border border-sky-100 bg-[linear-gradient(180deg,rgba(255,255,255,0.98),rgba(241,249,255,0.9))] p-6 shadow-[0_14px_34px_rgba(15,23,42,0.04)]"
          >
            <h2 className="text-[22px] font-bold tracking-[-0.03em] text-slate-950">{section.title}</h2>
            <div className="mt-4 space-y-3">
              {section.points.map((point) => (
                <div key={point} className="rounded-[18px] border border-sky-50 bg-white/85 px-4 py-3">
                  <p className="text-[14px] leading-7 text-slate-600">{point}</p>
                </div>
              ))}
            </div>
          </article>
        ))}
      </div>
    </SupportPageShell>
  )
}
