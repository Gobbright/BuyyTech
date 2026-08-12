import { Link } from 'react-router-dom'
import { ArrowRight, BadgeCheck, Headphones, Mail, PackageCheck, RotateCcw, ShieldCheck, Truck } from 'lucide-react'
import { FaFacebookF, FaInstagram, FaTwitter, FaYoutube } from 'react-icons/fa'
import { FaApple, FaCcAmex, FaCcMastercard, FaCcPaypal, FaCcVisa, FaGooglePay } from 'react-icons/fa6'
import buyyTechLogo from '../../../assets/Images/BuyyTech_logo_removebg.png'

const trustItems = [
  { title: 'Genuine Products', detail: 'Verified tech and accessories', icon: BadgeCheck },
  { title: 'Secure Payments', detail: 'Protected online checkout', icon: ShieldCheck },
  { title: 'Fast Delivery', detail: 'Reliable shipping across India', icon: Truck },
  { title: 'Easy Returns', detail: 'Simple support when needed', icon: RotateCcw },
]

const socialLinks = [
  { label: 'Facebook', href: 'https://www.facebook.com/', icon: FaFacebookF },
  { label: 'Twitter', href: 'https://twitter.com/', icon: FaTwitter },
  { label: 'Instagram', href: 'https://www.instagram.com/', icon: FaInstagram },
  { label: 'YouTube', href: 'https://www.youtube.com/', icon: FaYoutube },
]

const paymentIcons = [
  { label: 'Visa', icon: FaCcVisa },
  { label: 'Mastercard', icon: FaCcMastercard },
  { label: 'American Express', icon: FaCcAmex },
  { label: 'PayPal', icon: FaCcPaypal },
  { label: 'Apple Pay', icon: FaApple },
  { label: 'Google Pay', icon: FaGooglePay },
]

const footerGroups = [
  {
    title: 'Shop',
    items: [
      { label: 'All Products', to: '/shop' },
      { label: 'Laptops', to: '/categories/laptops' },
      { label: 'Computers', to: '/categories/computers' },
      { label: 'Components', to: '/categories/computer-components' },
      { label: 'Gaming', to: '/categories/gaming-accessories' },
      { label: 'Today\'s Deals', to: '/deals' },
    ],
  },
  {
    title: 'Customer Care',
    items: [
      { label: 'Track Your Order', to: '/track-orders' },
      { label: 'Orders', to: '/orders' },
      { label: 'Shipping & Delivery', to: '/support' },
      { label: 'Returns & Refunds', to: '/support' },
      { label: 'Frequently Asked Questions', to: '/faq' },
      { label: 'Contact Support', to: '/support' },
    ],
  },
  {
    title: 'BuyyTech',
    items: [
      { label: 'About Us', to: '/support' },
      { label: 'Our Brands', to: '/brands' },
      { label: 'Tech Blog', to: '/blog' },
      { label: 'Privacy Policy', to: '/privacy-policy' },
      { label: 'Terms & Conditions', to: '/terms-conditions' },
    ],
  },
  {
    title: 'My Account',
    items: [
      { label: 'Account Overview', to: '/account' },
      { label: 'Order History', to: '/orders' },
      { label: 'Wishlist', to: '/shop' },
      { label: 'Sign In', to: '/login' },
      { label: 'Create Account', to: '/register' },
    ],
  },
]

export default function WebsiteFooter() {
  return (
    <footer className="mt-8 w-full text-white">
      <section className="border-y border-sky-100 bg-white text-slate-900" aria-label="Shopping benefits">
        <div className="mx-auto grid w-full max-w-[1480px] grid-cols-2 gap-px bg-slate-200 px-4 sm:px-6 lg:grid-cols-4 lg:px-8">
          {trustItems.map((item) => {
            const Icon = item.icon
            return (
              <div key={item.title} className="flex min-h-[94px] items-center gap-3 bg-white px-3 py-4 sm:px-5">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[6px] bg-sky-50 text-[#0787cf]">
                  <Icon className="h-5 w-5" />
                </span>
                <span className="min-w-0">
                  <strong className="block text-[12px] font-extrabold text-slate-950 sm:text-[13px]">{item.title}</strong>
                  <span className="mt-1 block text-[10px] leading-4 text-slate-500 sm:text-[11px]">{item.detail}</span>
                </span>
              </div>
            )
          })}
        </div>
      </section>

      <div className="bg-[#062b46]">
        <div className="mx-auto w-full max-w-[1480px] px-4 sm:px-6 lg:px-8">
          <section className="flex flex-col gap-5 border-b border-white/10 py-7 md:flex-row md:items-center md:justify-between">
            <div className="flex items-center gap-4">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[6px] bg-[#0787cf] text-white">
                <Headphones className="h-6 w-6" />
              </span>
              <div>
                <h2 className="text-lg font-extrabold text-white sm:text-xl">Need help with your order?</h2>
                <p className="mt-1 text-[12px] text-sky-100/70">Our support team is ready to help with products, payments and delivery.</p>
              </div>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link to="/track-orders" className="inline-flex h-10 items-center gap-2 rounded-[6px] bg-white px-4 text-[12px] font-bold text-[#062b46] transition hover:bg-sky-50">
                <PackageCheck className="h-4 w-4" />
                Track order
              </Link>
              <Link to="/support" className="inline-flex h-10 items-center gap-2 rounded-[6px] border border-sky-300/40 px-4 text-[12px] font-bold text-white transition hover:border-sky-300 hover:bg-white/5">
                Help center
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </section>

          <div className="grid gap-10 py-10 md:grid-cols-2 lg:grid-cols-[1.35fr_repeat(4,0.8fr)]">
            <section>
              <img src={buyyTechLogo} alt="BuyyTech" className="h-12 w-auto object-contain brightness-0 invert" />
              <p className="mt-5 max-w-[320px] text-[12px] leading-6 text-sky-100/70">
                Genuine electronics, dependable service and straightforward shopping for homes, professionals and growing businesses.
              </p>

              <a href="mailto:info.buyytech@gmail.com" className="mt-5 inline-flex items-center gap-2 text-[12px] font-bold text-white transition hover:text-sky-300">
                <Mail className="h-4 w-4 text-sky-300" />
                info.buyytech@gmail.com
              </a>

              <div className="mt-6 flex gap-2">
                {socialLinks.map((item) => {
                  const Icon = item.icon
                  return (
                    <a
                      key={item.label}
                      href={item.href}
                      target="_blank"
                      rel="noreferrer"
                      aria-label={item.label}
                      className="group flex h-9 w-9 items-center justify-center rounded-[6px] border border-white/15 text-sky-100/80 transition hover:border-sky-400 hover:bg-[#0787cf] hover:text-white"
                    >
                      <Icon className="h-3.5 w-3.5 transition group-hover:scale-110" />
                    </a>
                  )
                })}
              </div>
            </section>

            {footerGroups.map((group) => (
              <section key={group.title}>
                <h3 className="text-[12px] font-extrabold uppercase text-white">{group.title}</h3>
                <span className="mt-3 block h-0.5 w-8 bg-[#0787cf]" />
                <ul className="mt-5 space-y-3">
                  {group.items.map((item) => (
                    <li key={item.label}>
                      <Link to={item.to} className="group inline-flex items-center gap-1.5 text-[12px] text-sky-100/65 transition hover:translate-x-0.5 hover:text-white">
                        <ArrowRight className="h-3 w-3 text-[#0787cf] opacity-0 transition group-hover:opacity-100" />
                        {item.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>

          <section className="flex flex-col gap-5 border-t border-white/10 py-6 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="text-[10px] font-bold uppercase text-sky-100/50">Secure payment options</p>
              <div className="mt-3 flex flex-wrap items-center gap-4">
                {paymentIcons.map((item) => {
                  const Icon = item.icon
                  return <Icon key={item.label} className="h-7 w-auto text-white" aria-label={item.label} />
                })}
              </div>
            </div>
            <div className="flex items-center gap-2 text-[11px] font-semibold text-sky-100/65">
              <ShieldCheck className="h-4 w-4 text-sky-300" />
              Payments are encrypted and securely processed
            </div>
          </section>
        </div>
      </div>

      <div className="bg-[#031d30]">
        <div className="mx-auto flex w-full max-w-[1480px] flex-col gap-3 px-4 py-4 text-[11px] text-sky-100/55 sm:px-6 md:flex-row md:items-center md:justify-between lg:px-8">
          <p>&copy; {new Date().getFullYear()} BuyyTech. All rights reserved.</p>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <Link to="/privacy-policy" className="transition hover:text-white">Privacy</Link>
            <Link to="/terms-conditions" className="transition hover:text-white">Terms</Link>
            <a href="https://gobrightglobal.com/" target="_blank" rel="noreferrer" className="font-semibold transition hover:text-white">
              Developed by <span className="text-red-500 [text-shadow:0_0_10px_rgba(239,68,68,0.55)]">GoBright</span>
            </a>
          </div>
        </div>
      </div>
    </footer>
  )
}
