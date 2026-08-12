import { useEffect, useRef, useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import buyyTechLogo from '../../../assets/Images/BuyyTech_logo_removebg.png'
import { ChevronDown, ChevronLeft, ChevronRight, PanelsTopLeft, X } from 'lucide-react'
import { useUser } from '../../context/UserContext'
import {
  FaBlog,
  FaBoxArchive,
  FaCartShopping,
  FaCircleUser,
  FaDisplay,
  FaGamepad,
  FaHardDrive,
  FaHeadphonesSimple,
  FaHeart,
  FaHouse,
  FaLaptop,
  FaLocationDot,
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
import { HiBars3, HiMiniMagnifyingGlass } from 'react-icons/hi2'
import { RiMicFill } from 'react-icons/ri'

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

const ALL_MENU_ITEMS = [
  { label: 'Home', to: '/', icon: FaHouse },
  { label: 'Blog', to: '/blog', icon: FaBlog },
  { label: 'Support', to: '/support', icon: FaHeadphonesSimple },
  { label: 'Orders', to: '/orders', icon: FaBoxArchive },
  { label: 'Account', to: '/account', icon: FaCircleUser },
]

const getQuickActions = (wishlistCount, cartCount, user) => [
  { label: 'Wishlist', count: wishlistCount, icon: FaHeart, to: '/shop' },
  { label: 'Cart', count: cartCount, icon: FaCartShopping, to: '/cart' },
  {
    label: user?.name?.split(' ')?.[0] || 'Account',
    count: 0,
    icon: FaCircleUser,
    to: user ? '/account' : '/login',
  },
]

function BrandMark() {
  return (
    <Link to="/" className="inline-flex items-center">
      <img src={buyyTechLogo} alt="Buyy Tech" className="h-11 w-auto object-contain sm:h-12" />
    </Link>
  )
}

function CategoryVisual({ item, className = 'h-3.5 w-3.5' }) {
  const Icon = item.icon
  return <Icon className={`${className} ${item.color || 'text-blue-600'}`} />
}

export default function WebsiteNav() {
  const { user, logout, wishlist, cart, savedLocation, updateUserLocation } = useUser()
  const [menuDrawerOpen, setMenuDrawerOpen] = useState(false)
  const [desktopCategoriesOpen, setDesktopCategoriesOpen] = useState(false)
  const [canScrollLeft, setCanScrollLeft] = useState(false)
  const [canScrollRight, setCanScrollRight] = useState(true)
  const [compactFixedNav, setCompactFixedNav] = useState(false)
  const [hideFixedNav, setHideFixedNav] = useState(false)
  const [locationLabel, setLocationLabel] = useState(savedLocation?.label || user?.savedLocation?.label || 'Select your area')
  const categoryNavRef = useRef(null)

  useEffect(() => {
    const nextLabel = user?.savedLocation?.label || savedLocation?.label || 'Select your area'
    let active = true
    queueMicrotask(() => {
      if (active) setLocationLabel(nextLabel)
    })
    return () => {
      active = false
    }
  }, [savedLocation, user?.savedLocation?.label])

  const updateCategoryScrollState = () => {
    const node = categoryNavRef.current
    if (!node) return

    const maxScrollLeft = node.scrollWidth - node.clientWidth
    setCanScrollLeft(node.scrollLeft > 4)
    setCanScrollRight(node.scrollLeft < maxScrollLeft - 4)
  }

  useEffect(() => {
    updateCategoryScrollState()

    const handleResize = () => updateCategoryScrollState()
    window.addEventListener('resize', handleResize)

    return () => window.removeEventListener('resize', handleResize)
  }, [])

  useEffect(() => {
    const handleScroll = () => {
      const scrollTop = window.scrollY || window.pageYOffset
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight
      const scrollProgress = maxScroll > 0 ? scrollTop / maxScroll : 0

      setCompactFixedNav(scrollTop > 48)
      setHideFixedNav(scrollProgress >= 0.6)
    }

    handleScroll()
    window.addEventListener('scroll', handleScroll, { passive: true })

    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  const scrollCategoryNav = (direction) => {
    const node = categoryNavRef.current
    if (!node) return

    node.scrollBy({ left: direction * 220, behavior: 'smooth' })
    window.setTimeout(updateCategoryScrollState, 250)
  }

  const getAreaNameFromResponse = (data) => {
    const address = data?.address || {}
    return (
      address.suburb ||
      address.neighbourhood ||
      address.city_district ||
      address.city ||
      address.town ||
      address.village ||
      address.county ||
      data?.name ||
      data?.display_name?.split(',')?.[0] ||
      'Current area'
    )
  }

  const handleLocationClick = () => {
    if (!navigator.geolocation) {
      setLocationLabel('Location unavailable')
      return
    }

    setLocationLabel('Fetching current location...')
    navigator.geolocation.getCurrentPosition(
      async ({ coords }) => {
        try {
          const response = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${coords.latitude}&lon=${coords.longitude}`,
          )
          const data = await response.json()
          const areaName = getAreaNameFromResponse(data)
          const nextLocation = {
            label: areaName,
            latitude: coords.latitude,
            longitude: coords.longitude,
            fullAddress: data?.display_name || areaName,
          }

          setLocationLabel(areaName)
          updateUserLocation(nextLocation)
        } catch {
          const fallbackLabel = `${coords.latitude.toFixed(2)}, ${coords.longitude.toFixed(2)}`
          const nextLocation = {
            label: fallbackLabel,
            latitude: coords.latitude,
            longitude: coords.longitude,
            fullAddress: fallbackLabel,
          }

          setLocationLabel(fallbackLabel)
          updateUserLocation(nextLocation)
        }
      },
      () => {
        setLocationLabel('Location access denied')
      },
      { enableHighAccuracy: false, timeout: 10000 },
    )
  }

  const locationCaption = (() => {
    if (locationLabel === 'Fetching current location...') return 'Loading...'
    if (locationLabel === 'Location access denied') return 'Denied'
    if (locationLabel === 'Location unavailable') return 'Unavailable'
    if (locationLabel && locationLabel !== 'Select your area') return locationLabel.split(',')[0]
    return 'Location'
  })()

  return (
    <>
      {menuDrawerOpen ? (
        <div className="fixed inset-0 z-40 bg-slate-950/35" onClick={() => setMenuDrawerOpen(false)}>
          <aside
            className="h-full w-[min(90vw,332px)] overflow-y-auto bg-[linear-gradient(180deg,#ffffff,#f8fbff)] shadow-[18px_0_50px_rgba(15,23,42,0.18)]"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-center justify-between bg-[linear-gradient(135deg,#0f172a,#1e3a8a)] px-4 py-3.5 text-white">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white/15">
                  <FaCircleUser className="h-4.5 w-4.5" />
                </span>
                <div>
                  <p className="text-[12px] text-slate-200">{user ? 'Welcome back' : 'Hello, sign in'}</p>
                  <p className="text-[14px] font-semibold">{user ? user.name : 'Explore Buyy'}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setMenuDrawerOpen(false)}
                className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10"
                aria-label="Close all menu"
              >
                <X className="h-4.5 w-4.5" />
              </button>
            </div>

            <div className="border-b border-slate-200/80 px-4 py-4">
              <div className="mb-4 flex items-center rounded-[16px] border border-sky-200 bg-[#f4fbff] pl-3.5">
                <input
                  type="search"
                  placeholder="Search products..."
                  className="h-[44px] w-full bg-transparent text-[13px] text-slate-700 outline-none placeholder:text-slate-400"
                />
                <button
                  type="button"
                  className="flex h-[44px] w-[48px] items-center justify-center rounded-r-[16px] border-l border-sky-200 bg-[#f2f9ff] text-slate-700"
                  aria-label="Search products"
                >
                  <HiMiniMagnifyingGlass className="h-5 w-5" />
                </button>
              </div>

              {!user ? (
                <div className="mb-4 grid gap-2 sm:grid-cols-2">
                  <Link
                    to="/login"
                    onClick={() => setMenuDrawerOpen(false)}
                    className="rounded-[12px] border border-blue-200 px-3 py-2 text-center text-xs font-semibold text-blue-600 transition hover:bg-blue-50"
                  >
                    Sign In
                  </Link>
                  <Link
                    to="/register"
                    onClick={() => setMenuDrawerOpen(false)}
                    className="rounded-[12px] bg-blue-600 px-3 py-2 text-center text-xs font-semibold text-white transition hover:bg-blue-700"
                  >
                    Register
                  </Link>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    logout()
                    setMenuDrawerOpen(false)
                  }}
                  className="mb-4 w-full rounded-[12px] bg-red-50 px-3 py-2 text-xs font-semibold text-red-600 transition hover:bg-red-100"
                >
                  Sign Out
                </button>
              )}
              <h3 className="text-[12px] font-bold text-slate-950">Quick Links</h3>
              <div className="mt-3 grid gap-1">
                {ALL_MENU_ITEMS.map((item) => {
                  const Icon = item.icon
                  return (
                    <NavLink
                      key={item.label}
                      to={item.to}
                      onClick={() => setMenuDrawerOpen(false)}
                      className="flex items-center gap-2 rounded-[12px] px-2 py-1.5 text-[11px] font-medium text-slate-700 transition hover:bg-blue-50 hover:text-blue-700"
                    >
                      <span className="flex h-5 w-5 items-center justify-center text-blue-700">
                        <Icon className="h-3.5 w-3.5" />
                      </span>
                      <span>{item.label}</span>
                    </NavLink>
                  )
                })}
              </div>
            </div>

            <div className="border-t border-slate-200/80 px-4 py-4">
              <h3 className="text-[13px] font-bold text-slate-950">Shop by Category</h3>
              <div className="mt-3 grid gap-1">
                {CATEGORY_ITEMS.map((item) => {
                  return (
                    <Link
                      key={item.label}
                      to={`/categories/${item.slug}`}
                      onClick={() => setMenuDrawerOpen(false)}
                      className="flex items-center gap-2 rounded-[12px] px-2 py-1.5 text-[11px] font-medium text-slate-700 transition hover:bg-blue-50 hover:text-blue-700"
                    >
                      <span className="flex h-7 w-7 items-center justify-center rounded-[8px] border border-slate-200 bg-[linear-gradient(180deg,#ffffff,#edf6ff)] shadow-[inset_0_1px_0_rgba(255,255,255,0.95)]">
                        <CategoryVisual item={item} className="h-3.5 w-3.5" />
                      </span>
                      <span>{item.label}</span>
                    </Link>
                  )
                })}
              </div>
            </div>
          </aside>
        </div>
      ) : null}

      <section className="bg-transparent">
        <div className="w-full px-4 sm:px-6 lg:px-8 xl:px-10 2xl:px-14">
          <div className="flex flex-col gap-0 sm:gap-5 py-0 sm:py-4 lg:py-5">
            <div
              className={`fixed top-0 z-30 px-4 transition-all duration-300 sm:px-6 lg:px-8 xl:px-10 2xl:px-14 ${
                compactFixedNav
                  ? 'left-0 right-0 py-2'
                  : 'left-0 right-0 py-2.5'
              } ${
                hideFixedNav ? 'pointer-events-none -translate-y-full opacity-0' : 'translate-y-0 opacity-100'
              }`}
            >
              <div
                className={`${
                  compactFixedNav
                    ? 'rounded-[30px] border border-white/30 bg-white/6 shadow-[0_18px_40px_rgba(14,116,144,0.08)] backdrop-blur-md'
                    : 'bg-transparent'
                }`}
              >
                <div
                  className={`flex flex-col xl:flex-row xl:items-center xl:gap-4 ${
                    compactFixedNav ? 'gap-0 px-3 pb-1 pt-2 sm:px-5' : 'gap-2.5'
                  }`}
                >
                <div className="flex items-center justify-between gap-2 flex-1 xl:w-[170px] xl:shrink-0 xl:flex-none">
                  <BrandMark />
                  <div className="flex items-center gap-2 xl:hidden">
                    <button
                      type="button"
                      onClick={handleLocationClick}
                      className="flex h-9 w-9 items-center justify-center rounded-full border border-sky-200 bg-[#f2f9ff] text-slate-700 text-sm"
                      aria-label="Location"
                    >
                      <FaLocationDot className="h-4 w-4" />
                    </button>
                    <NavLink to={user ? '/account' : '/login'} className="flex h-9 w-9 items-center justify-center rounded-full border border-sky-200 bg-[#f2f9ff] text-slate-700">
                      <FaCircleUser className="h-4 w-4" />
                    </NavLink>
                    <button
                      type="button"
                      onClick={() => setMenuDrawerOpen((open) => !open)}
                      className="flex h-9 w-9 items-center justify-center rounded-full border border-sky-200 bg-[#f2f9ff] text-slate-700"
                      aria-label="Menu"
                    >
                      <HiBars3 className="h-4.5 w-4.5" />
                    </button>
                  </div>
                </div>

                <div className="relative hidden xl:block">
                  <button
                    type="button"
                    onClick={() => setDesktopCategoriesOpen((open) => !open)}
                    className="flex h-[46px] min-w-[176px] items-center justify-between rounded-[16px] border border-sky-200 bg-[#f2f9ff] px-4 text-left text-blue-600"
                  >
                    <span className="flex items-center gap-2.5">
                      <PanelsTopLeft className="h-4.5 w-4.5" />
                      <span className="text-[14px] font-semibold">All Categories</span>
                    </span>
                    <ChevronDown className={`h-3.5 w-3.5 transition ${desktopCategoriesOpen ? 'rotate-180' : ''}`} />
                  </button>

                  {desktopCategoriesOpen ? (
                    <div className="absolute left-0 top-[calc(100%+10px)] z-40 w-[320px] rounded-[22px] border border-sky-200 bg-[#f4fbff] p-3">
                      <div className="grid gap-1.5">
                        {CATEGORY_ITEMS.map((item) => {
                          return (
                            <Link
                              key={item.label}
                              to={`/categories/${item.slug}`}
                              onClick={() => setDesktopCategoriesOpen(false)}
                              className="flex items-center gap-2.5 rounded-[16px] px-2.5 py-2.5 text-[13px] font-medium text-slate-700 transition hover:bg-blue-50 hover:text-blue-700"
                            >
                              <span className="flex h-9 w-9 items-center justify-center rounded-[12px] border border-slate-200 bg-[linear-gradient(180deg,#ffffff,#edf6ff)] shadow-[inset_0_1px_0_rgba(255,255,255,0.95)]">
                                <CategoryVisual item={item} className="h-4.5 w-4.5" />
                              </span>
                              <span>{item.label}</span>
                            </Link>
                          )
                        })}
                      </div>
                    </div>
                  ) : null}
                </div>

                <div className="hidden w-full min-w-0 items-center rounded-[18px] border border-sky-200 bg-[#f4fbff] pl-3.5 md:flex lg:flex-1 xl:max-w-[620px] xl:flex-none">
                  <input
                    type="search"
                    placeholder="Search for products, brands & more..."
                    className="h-[46px] w-full bg-transparent text-[14px] text-slate-700 outline-none placeholder:text-slate-400"
                  />
                  <button
                    type="button"
                    className="flex h-[46px] w-[56px] items-center justify-center rounded-r-[18px] border-l border-sky-200 bg-[#f2f9ff] text-slate-700 transition hover:text-blue-600"
                    aria-label="Search products"
                  >
                    <HiMiniMagnifyingGlass className="h-5 w-5" />
                  </button>
                </div>

                <button
                  type="button"
                  className="hidden h-11 w-11 shrink-0 items-center justify-center rounded-full border border-sky-200 bg-[#f2f9ff] text-slate-700 transition hover:border-blue-200 hover:text-blue-600 md:flex"
                  aria-label="Voice search"
                >
                  <RiMicFill className="h-4.5 w-4.5" />
                </button>

                <div className="hidden items-center justify-end gap-2 md:flex lg:ml-auto lg:shrink-0 xl:gap-3">
                  <button
                    type="button"
                    onClick={handleLocationClick}
                    className="group relative flex flex-col items-center gap-1 text-slate-700"
                    title={locationLabel}
                  >
                    <span className="relative flex h-[44px] w-[44px] items-center justify-center rounded-full border border-sky-200 bg-[#f2f9ff] text-slate-900 transition group-hover:border-blue-200 group-hover:text-blue-600">
                      <FaLocationDot className="h-4.5 w-4.5" />
                    </span>
                    <span className="max-w-[72px] truncate text-[11px] font-medium sm:text-[10px] lg:max-w-[88px] lg:text-[11px]">
                      {locationCaption}
                    </span>
                  </button>

                  {getQuickActions(wishlist.length, cart.length, user).map((item) => {
                    const Icon = item.icon
                    return (
                      <NavLink key={item.label} to={item.to} className="group flex flex-col items-center gap-1 text-slate-700">
                        <span className="relative flex h-[44px] w-[44px] items-center justify-center rounded-full border border-sky-200 bg-[#f2f9ff] text-slate-900 transition group-hover:border-blue-200 group-hover:text-blue-600">
                          <Icon className="h-4.5 w-4.5" />
                          {item.count > 0 ? (
                            <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-blue-600 px-1 text-[11px] font-semibold text-white">
                              {item.count}
                            </span>
                          ) : null}
                        </span>
                        <span className="text-[11px] font-medium sm:text-[10px] lg:text-[11px]">{item.label}</span>
                      </NavLink>
                    )
                  })}

                  {user ? (
                    <button
                      type="button"
                      onClick={logout}
                      className="rounded-[12px] bg-red-50 px-3 py-2 text-xs font-semibold text-red-600 transition hover:bg-red-100"
                    >
                      Sign Out
                    </button>
                  ) : null}
                </div>
                </div>

                <div
                  className={`hidden items-center gap-2 xl:flex ${
                    compactFixedNav ? 'bg-transparent px-3 py-2' : 'mt-2'
                  }`}
                >
                  {canScrollLeft ? (
                    <button
                      type="button"
                      onClick={() => scrollCategoryNav(-1)}
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-slate-500 transition hover:text-blue-600 ${
                        compactFixedNav
                          ? 'bg-white/55'
                          : 'border border-sky-200 bg-[#f2f9ff]'
                      }`}
                      aria-label="Scroll categories left"
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </button>
                  ) : null}

                  <div
                    ref={categoryNavRef}
                    onScroll={updateCategoryScrollState}
                    className="flex items-start gap-2 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
                  >
                    <button
                      type="button"
                      onClick={() => setMenuDrawerOpen((open) => !open)}
                      className={`inline-flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-[12px] px-2.5 text-[11px] font-semibold text-slate-700 ${
                        compactFixedNav
                          ? 'bg-white/55'
                          : 'border border-sky-200 bg-[#f2f9ff]'
                      }`}
                    >
                      <PanelsTopLeft className="h-4.5 w-4.5 text-blue-600" />
                      Menu
                    </button>
                    {CATEGORY_ITEMS.map((item) => {
                      return (
                        <Link
                          key={item.label}
                          to={`/categories/${item.slug}`}
                          className={`flex h-9 shrink-0 items-center gap-1.5 rounded-[12px] px-2.5 text-slate-700 transition hover:text-blue-700 ${
                            compactFixedNav
                              ? 'bg-white/55'
                              : 'border border-sky-200 bg-[#f2f9ff]'
                          }`}
                        >
                          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-[10px] border border-slate-200 bg-[linear-gradient(180deg,#ffffff,#edf6ff)] shadow-[inset_0_1px_0_rgba(255,255,255,0.95)]">
                            <CategoryVisual item={item} className="h-4 w-4" />
                          </span>
                          <span className="whitespace-nowrap text-[11px] font-semibold">{item.label}</span>
                        </Link>
                      )
                    })}
                  </div>

                  {canScrollRight ? (
                    <button
                      type="button"
                      onClick={() => scrollCategoryNav(1)}
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-slate-500 transition hover:text-blue-600 ${
                        compactFixedNav
                          ? 'bg-white/55'
                          : 'border border-sky-200 bg-[#f2f9ff]'
                      }`}
                      aria-label="Scroll categories right"
                    >
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  ) : null}
                </div>
              </div>
            </div>

            <div className="h-[100px] sm:h-[110px] lg:h-[134px] xl:h-[100px]" aria-hidden="true" />
          </div>
        </div>
      </section>

      <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-sky-100 bg-white/94 px-2 pb-[calc(env(safe-area-inset-bottom)+6px)] pt-1.5 shadow-[0_-14px_36px_rgba(15,23,42,0.10)] backdrop-blur-xl xl:hidden">
        <div className="flex gap-1.5 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {CATEGORY_ITEMS.map((item) => (
            <Link
              key={`mobile-bottom-${item.slug}`}
              to={`/categories/${item.slug}`}
              className="flex min-w-[74px] shrink-0 flex-col items-center justify-center gap-0.5 rounded-[12px] border border-slate-200 bg-white px-2 py-1.5 text-slate-700 shadow-[0_4px_12px_rgba(15,23,42,0.03)]"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-[12px] border border-slate-200 bg-[linear-gradient(180deg,#ffffff,#edf6ff)] shadow-[inset_0_1px_0_rgba(255,255,255,0.95)]">
                <CategoryVisual item={item} className="h-4.5 w-4.5" />
              </span>
              <span className="max-w-[68px] truncate text-[9px] font-bold">{item.label}</span>
            </Link>
          ))}
          <NavLink
            to="/cart"
            className="group flex min-w-[65px] shrink-0 flex-col items-center justify-center gap-0.5 rounded-[12px] border border-slate-200 bg-white px-2 py-1.5 text-slate-700 shadow-[0_4px_12px_rgba(15,23,42,0.03)]"
          >
            <span className="relative flex h-4 w-4 items-center justify-center text-slate-700">
              <FaCartShopping className="h-4 w-4" />
              {cart.length > 0 ? (
                <span className="absolute -right-2 -top-2 flex h-3.5 min-w-3.5 items-center justify-center rounded-full bg-blue-600 px-0.5 text-[7px] font-bold text-white">
                  {cart.length}
                </span>
              ) : null}
            </span>
            <span className="text-[9px] font-bold">Cart</span>
          </NavLink>
          <NavLink
            to="/shop"
            className="group flex min-w-[65px] shrink-0 flex-col items-center justify-center gap-0.5 rounded-[12px] border border-slate-200 bg-white px-2 py-1.5 text-slate-700 shadow-[0_4px_12px_rgba(15,23,42,0.03)]"
          >
            <span className="relative flex h-4 w-4 items-center justify-center text-slate-700">
              <FaHeart className="h-4 w-4" />
              {wishlist.length > 0 ? (
                <span className="absolute -right-2 -top-2 flex h-3.5 min-w-3.5 items-center justify-center rounded-full bg-blue-600 px-0.5 text-[7px] font-bold text-white">
                  {wishlist.length}
                </span>
              ) : null}
            </span>
            <span className="text-[9px] font-bold">Wish</span>
          </NavLink>
        </div>
      </nav>
    </>
  )
}

