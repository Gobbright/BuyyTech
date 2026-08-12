import { useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import {
  FaBoxArchive,
  FaDisplay,
  FaGamepad,
  FaHardDrive,
  FaCircleUser,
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
import { X } from 'lucide-react'
import { useUser } from '../context/UserContext'

export default function SideNavBar() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const { user, logout } = useUser()

  const handleLogout = () => {
    logout()
    setSidebarOpen(false)
  }

  return (
    <>
      {/* Sidebar Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/20 backdrop-blur-sm"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      {sidebarOpen && (
        <aside className="fixed right-0 top-0 z-50 h-screen w-[min(90vw,360px)] overflow-y-auto bg-white/95 shadow-[-18px_0_50px_rgba(15,23,42,0.18)] backdrop-blur-md">
          <div className="flex items-center justify-between bg-[linear-gradient(135deg,#0f172a,#1e3a8a)] px-4 py-4 text-white">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white/15">
                <FaCircleUser className="h-5 w-5" />
              </span>
              <div>
                <p className="text-[12px] text-slate-200">
                  {user ? 'Welcome back' : 'Hello, sign in'}
                </p>
                <p className="text-[14px] font-semibold">{user ? user.name : 'Guest'}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 transition hover:bg-white/20"
              aria-label="Close sidebar"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="border-b border-slate-200/80 px-4 py-4">
            {!user ? (
              <div className="grid gap-2 sm:grid-cols-2">
                <Link
                  to="/login"
                  onClick={() => setSidebarOpen(false)}
                  className="rounded-[12px] border border-blue-200 px-3 py-2 text-center text-xs font-semibold text-blue-600 transition hover:bg-blue-50"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  onClick={() => setSidebarOpen(false)}
                  className="rounded-[12px] bg-blue-600 px-3 py-2 text-center text-xs font-semibold text-white transition hover:bg-blue-700"
                >
                  Register
                </Link>
              </div>
            ) : (
              <button
                type="button"
                onClick={handleLogout}
                className="w-full rounded-[12px] bg-red-50 px-3 py-2 text-xs font-semibold text-red-600 transition hover:bg-red-100"
              >
                Sign Out
              </button>
            )}
          </div>

          <div className="border-b border-slate-200/80 px-4 py-4">
            <h3 className="mb-3 text-[15px] font-bold text-slate-950">My Account</h3>
            <div className="grid gap-2">
              <NavLink
                to="/account"
                onClick={() => setSidebarOpen(false)}
                className="rounded-[12px] border border-blue-200 bg-blue-50 px-3 py-2 text-center text-xs font-semibold text-blue-600 transition hover:bg-blue-100"
              >
                Account
              </NavLink>
              <NavLink
                to="/orders"
                onClick={() => setSidebarOpen(false)}
                className="rounded-[12px] border border-slate-200 bg-white px-3 py-2 text-center text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
              >
                Orders
              </NavLink>
              <NavLink
                to="/track-orders"
                onClick={() => setSidebarOpen(false)}
                className="rounded-[12px] border border-slate-200 bg-white px-3 py-2 text-center text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
              >
                Track Orders
              </NavLink>
            </div>
          </div>

          <div className="border-t border-slate-200/80 px-4 py-4">
            <h3 className="mb-4 text-[16px] font-bold text-slate-950">Shop by Category</h3>
            <div className="grid gap-3">
              {CATEGORY_ITEMS.map((item) => (
                <Link
                  key={item.label}
                  to={`/categories/${item.slug}`}
                  onClick={() => setSidebarOpen(false)}
                  className="flex items-center gap-4 rounded-[18px] px-4 py-3.5 text-[15px] font-medium text-slate-700 transition hover:bg-blue-50 hover:text-blue-700"
                >
                  <span className="flex h-10 w-10 items-center justify-center rounded-[14px] border border-slate-200 bg-[linear-gradient(180deg,#ffffff,#edf6ff)] shadow-[inset_0_1px_0_rgba(255,255,255,0.95)]">
                    {(() => {
                      const Icon = item.icon
                      return <Icon className={`h-5 w-5 ${item.color}`} />
                    })()}
                  </span>
                  <span className="truncate">{item.label}</span>
                </Link>
              ))}
            </div>
          </div>
        </aside>
      )}

    </>
  )
}

const CATEGORY_ITEMS = [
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


