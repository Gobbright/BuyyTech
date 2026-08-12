import { Link } from 'react-router-dom'
import { FaFacebookF, FaInstagram, FaTwitter, FaYoutube } from 'react-icons/fa'
import { FaDisplay, FaHeadphonesSimple, FaShieldHalved } from 'react-icons/fa6'
import { serviceHighlights } from '../../pages/Home/data/homeData'
import buyyTechLogo from '../../../assets/Images/BuyyTech_logo_removebg.png'

const socialIcons = [FaFacebookF, FaTwitter, FaInstagram, FaYoutube]
const serviceIcons = [FaShieldHalved, FaDisplay, FaHeadphonesSimple, FaShieldHalved]
const footerGroups = [
  {
    title: 'Shop',
    items: [
      { label: 'Shop All', to: '/shop' },
      { label: 'Collections', to: '/collections' },
      { label: 'Deals', to: '/deals' },
      { label: 'Brands', to: '/brands' },
    ],
  },
  {
    title: 'Customer Service',
    items: [
      { label: 'FAQ', to: '/faq' },
      { label: 'Track Orders', to: '/track-orders' },
      { label: 'Cart', to: '/cart' },
      { label: 'Support Center', to: '/support' },
    ],
  },
  {
    title: 'Policies',
    items: [
      { label: 'Privacy Policy', to: '/privacy-policy' },
      { label: 'Terms & Conditions', to: '/terms-conditions' },
      { label: 'My Orders', to: '/orders' },
      { label: 'My Account', to: '/account' },
    ],
  },
  {
    title: 'Account',
    items: [
      { label: 'Sign In', to: '/login' },
      { label: 'Register', to: '/register' },
      { label: 'Payment', to: '/payment' },
      { label: 'Blog', to: '/blog' },
    ],
  },
]

function BrandMark() {
  return (
    <div className="inline-flex items-center gap-2">
      <img src={buyyTechLogo} alt="Buyy Tech" className="h-12 w-auto object-contain" />
    </div>
  )
}

export default function WebsiteFooter() {
  return (
    <footer className="w-full border-t border-sky-100 bg-[linear-gradient(180deg,rgba(240,249,255,0.92),rgba(224,242,254,0.82))] pb-4 pt-8 sm:pt-3">
      <div className="w-full">
        <div className="mb-3 grid gap-3 px-4 py-0 sm:grid-cols-2 sm:px-6 lg:grid-cols-4 lg:px-8 xl:px-10 2xl:px-14">
          {serviceHighlights.map((item, index) => {
            const Icon = serviceIcons[index]
            return (
              <div
                key={item.label}
                className="group flex min-h-[86px] items-center gap-3 rounded-[18px] border border-sky-100 bg-white/78 px-4 py-3 text-left shadow-[0_14px_34px_rgba(15,23,42,0.06)] backdrop-blur-sm transition duration-300 hover:-translate-y-1 hover:border-blue-200 hover:bg-white hover:shadow-[0_20px_44px_rgba(14,116,144,0.12)]"
              >
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[15px] border border-blue-100 bg-[linear-gradient(180deg,#f8fcff,#e5f4ff)] text-blue-600 shadow-[inset_0_1px_0_rgba(255,255,255,0.95)] transition group-hover:scale-105">
                  <Icon className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <p className="text-[18px] font-black leading-none tracking-[-0.03em] text-slate-950">{item.label}</p>
                  <p className="mt-1.5 text-[12px] font-semibold leading-4 text-slate-500">{item.detail}</p>
                </div>
              </div>
            )
          })}
        </div>

        <div className="w-full border-t border-sky-200 bg-[linear-gradient(180deg,rgba(230,245,255,0.92),rgba(244,251,255,0.88))] px-6 py-4 text-slate-900 backdrop-blur-md sm:px-6 lg:px-8 xl:px-10 2xl:px-14">
          <div className="grid gap-8 lg:grid-cols-[1.2fr_repeat(4,0.8fr)_1fr]">
            <div>
              <BrandMark />
              <p className="mt-4 max-w-[260px] font-body text-[15px] leading-7 text-slate-600">
                Your one-stop destination for the best tech products and accessories.
              </p>
              <div className="mt-5 flex gap-3 text-slate-600">
                {socialIcons.map((Icon, index) => (
                  <span key={index} className="flex h-10 w-10 items-center justify-center rounded-full border border-sky-100 bg-white/50 transition duration-300 hover:-translate-y-1 hover:scale-105 hover:bg-sky-100 hover:text-blue-700">
                    <Icon className="h-4 w-4" />
                  </span>
                ))}
              </div>
            </div>

            {footerGroups.map((group) => (
              <div key={group.title}>
                <h3 className="text-[18px] font-semibold">{group.title}</h3>
                <ul className="mt-4 space-y-2.5 font-body text-[15px] text-slate-600">
                  {group.items.map((item) => (
                    <li key={item.label}>
                      <Link className="transition hover:text-blue-700" to={item.to}>
                        {item.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}

            <div>
              <h3 className="text-[18px] font-semibold">Download Our App</h3>
              <div className="mt-4 space-y-3">
                <div className="rounded-2xl border border-sky-100 bg-white/55 px-4 py-3 text-sm font-semibold">Coming Soon</div>
                <p className="font-body text-[13px] leading-6 text-slate-600">Our mobile app experience is on the way for Android and iPhone users.</p>
              </div>
            </div>
          </div>

          <div className="mt-4 flex flex-col gap-2 border-t border-sky-100 pt-3 font-body text-sm text-slate-500 lg:flex-row lg:items-center lg:justify-between">
            <p>&copy; 2024 Buyy Tech. All rights reserved.</p>
            <div className="flex flex-wrap gap-5">
              <Link className="transition hover:text-blue-700" to="/privacy-policy">
                Privacy Policy
              </Link>
              <Link className="transition hover:text-blue-700" to="/terms-conditions">
                Terms & Conditions
              </Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  )
}
