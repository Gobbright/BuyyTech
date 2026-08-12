import { Link } from 'react-router-dom'
import {
  FaBoxArchive,
  FaDisplay,
  FaGamepad,
  FaHardDrive,
  FaLaptop,
  FaMicrochip,
  FaMobileScreenButton,
  FaNetworkWired,
  FaPlugCircleBolt,
  FaPrint,
  FaShieldHalved,
  FaShop,
  FaTabletScreenButton,
  FaVolumeHigh,
} from 'react-icons/fa6'
import { HiMiniSquares2X2 } from 'react-icons/hi2'

const CATEGORY_ITEMS = [
  {
    label: 'All Categories',
    slug: 'computers',
    icon: HiMiniSquares2X2,
    color: 'text-blue-600',
  },
  {
    label: 'Computers',
    slug: 'computers',
    icon: FaDisplay,
    color: 'text-sky-600',
  },
  {
    label: 'Laptops',
    slug: 'laptops',
    icon: FaLaptop,
    color: 'text-violet-600',
  },
  {
    label: 'Computer Components',
    slug: 'computer-components',
    icon: FaMicrochip,
    color: 'text-emerald-600',
  },
  {
    label: 'Laptop & Computer Accessories',
    slug: 'laptop-accessories',
    icon: FaTabletScreenButton,
    color: 'text-amber-500',
  },
  {
    label: 'Storage Devices',
    slug: 'storage-devices',
    icon: FaHardDrive,
    color: 'text-rose-500',
  },
  {
    label: 'Networking Devices',
    slug: 'networking-devices',
    icon: FaNetworkWired,
    color: 'text-cyan-600',
  },
  {
    label: 'Monitors & Displays',
    slug: 'monitors-displays',
    icon: FaDisplay,
    color: 'text-blue-600',
  },
  {
    label: 'Printers & Scanners',
    slug: 'printers-scanners',
    icon: FaPrint,
    color: 'text-slate-600',
  },
  {
    label: 'CCTV & Security Systems',
    slug: 'cctv-security-systems',
    icon: FaShieldHalved,
    color: 'text-indigo-600',
  },
  {
    label: 'Mobile & Tablet Accessories',
    slug: 'mobile-tablet-accessories',
    icon: FaMobileScreenButton,
    color: 'text-pink-600',
  },
  {
    label: 'Audio & Entertainment',
    slug: 'audio-entertainment',
    icon: FaVolumeHigh,
    color: 'text-orange-600',
  },
  {
    label: 'Gaming Accessories',
    slug: 'gaming-accessories',
    icon: FaGamepad,
    color: 'text-fuchsia-600',
  },
  {
    label: 'Smart Devices',
    slug: 'smart-devices',
    icon: FaShop,
    color: 'text-teal-600',
  },
  {
    label: 'Power & Backup',
    slug: 'power-backup',
    icon: FaPlugCircleBolt,
    color: 'text-yellow-600',
  },
  {
    label: 'Office & IT Essentials',
    slug: 'office-essentials',
    icon: FaBoxArchive,
    color: 'text-slate-700',
  },
]

export default function CategoryNavBar() {
  return (
    <section className="border-b border-white/20 bg-transparent">
      <div className="w-full py-1 pr-4 sm:pr-6 lg:pr-8 xl:pr-10 2xl:pr-14">
        <div className="flex items-start gap-1 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {CATEGORY_ITEMS.map((item, index) => {
            const Icon = item.icon
            return (
              <Link
                key={`${item.slug}-${index}`}
                to={`/categories/${item.slug}`}
                className={`flex h-8 shrink-0 items-center gap-1 rounded-[10px] px-2 text-xs text-slate-700 shadow-[0_4px_12px_rgba(15,23,42,0.04)] transition hover:-translate-y-0.5 hover:bg-white hover:text-blue-700 ${
                  index === 0 ? 'bg-blue-600 text-white' : 'bg-white/65 backdrop-blur-sm'
                }`}
              >
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-[8px] border border-slate-200 bg-[linear-gradient(180deg,#ffffff,#edf6ff)] shadow-[inset_0_1px_0_rgba(255,255,255,0.95)]">
                  <Icon className={`h-3.5 w-3.5 ${index === 0 ? 'text-blue-600' : item.color}`} />
                </span>
                <span className="whitespace-nowrap font-semibold hidden sm:inline">{item.label}</span>
              </Link>
            )
          })}
        </div>
      </div>
    </section>
  )
}
