import SupportPageShell from './sections/SupportPageShell'

const privacySections = [
  {
    title: 'Information we collect',
    points: [
      'Basic account details such as your name, email address, phone number, and login credentials when you register or sign in.',
      'Shopping activity such as cart contents, wishlist actions, order history, and payment flow information required to complete purchases.',
      'Approximate or live area details when you allow location access, so the website can personalize delivery visibility and saved location data.',
    ],
  },
  {
    title: 'How we use your information',
    points: [
      'To create and maintain your account, save preferences, and make repeat shopping faster.',
      'To process orders, calculate totals, show delivery-related information, and support post-purchase tracking.',
      'To improve site performance, understand customer behavior, and present relevant offers, inventory, and support responses.',
    ],
  },
  {
    title: 'Storage and security',
    points: [
      'Guest users may have temporary data such as location or cart details stored locally in the browser for convenience.',
      'Signed-in customers can have key shopping data associated with their account so it remains available across sessions.',
      'We aim to protect customer information through controlled access, secure application flows, and limited use of personal data for business operations.',
    ],
  },
  {
    title: 'Your choices and control',
    points: [
      'You can review saved account details, order history, and location-related information from your account experience.',
      'You may disable browser location access at any time, though some local delivery or area-based display features may become less personalized.',
      'If privacy practices change materially, this page should be updated to reflect the latest usage and protection approach.',
    ],
  },
]

export default function PrivacyPolicy() {
  return (
    <SupportPageShell
      eyebrow="Privacy Policy"
      title="How Buyy Tech collects, uses, and protects customer information"
      description="This privacy overview explains what data may be collected during browsing, account creation, checkout, and order tracking, along with how that information supports the shopping experience."
      actions={[
        { to: '/terms-conditions', label: 'Read Terms', variant: 'secondary' },
        { to: '/support', label: 'Support Center' },
      ]}
    >
      <div className="space-y-5">
        {privacySections.map((section) => (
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
