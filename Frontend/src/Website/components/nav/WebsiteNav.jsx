import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { ChevronDown, GitCompareArrows, LogOut, MailCheck, Menu, Mic, Search, ShieldCheck, Truck, X } from 'lucide-react'
import {
  FaBoxArchive,
  FaBlog,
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
  FaNetworkWired,
  FaPlugCircleBolt,
  FaPrint,
  FaShieldHalved,
  FaShop,
  FaTabletScreenButton,
  FaVolumeHigh,
} from 'react-icons/fa6'
import buyyTechLogo from '../../../assets/Images/BuyyTech_logo_removebg.png'
import { useUser } from '../../context/UserContext'

const categories = [
  { label: 'Computers', slug: 'computers', icon: FaDisplay },
  { label: 'Laptops', slug: 'laptops', icon: FaLaptop },
  { label: 'Components', slug: 'computer-components', icon: FaMicrochip },
  { label: 'Accessories', slug: 'laptop-accessories', icon: FaTabletScreenButton },
  { label: 'Gaming', slug: 'gaming-accessories', icon: FaGamepad },
  { label: 'Printers', slug: 'printers-scanners', icon: FaPrint },
  { label: 'Networking', slug: 'networking-devices', icon: FaNetworkWired },
  { label: 'CCTV', slug: 'cctv-security-systems', icon: FaShieldHalved },
  { label: 'Audio', slug: 'audio-entertainment', icon: FaVolumeHigh },
  { label: 'Storage', slug: 'storage-devices', icon: FaHardDrive },
  { label: 'Power', slug: 'power-backup', icon: FaPlugCircleBolt },
  { label: 'Office', slug: 'office-essentials', icon: FaBoxArchive },
]

const mobileLinks = [
  { label: 'Home', to: '/', icon: FaHouse },
  { label: 'Shop', to: '/shop', icon: FaShop },
  { label: 'Wishlist', to: '/shop', icon: FaHeart, countKey: 'wishlist' },
  { label: 'Cart', to: '/cart', icon: FaCartShopping, countKey: 'cart' },
  { label: 'Account', to: '/account', icon: FaCircleUser },
]

const menuLinks = [
  { label: 'Home', to: '/', icon: FaHouse },
  { label: 'Shop', to: '/shop', icon: FaShop },
  { label: 'Deals', to: '/deals', icon: FaHeart },
  { label: 'Brands', to: '/brands', icon: FaDisplay },
  { label: 'Blog', to: '/blog', icon: FaBlog },
  { label: 'Orders', to: '/orders', icon: FaBoxArchive },
  { label: 'Support', to: '/support', icon: FaHeadphonesSimple },
  { label: 'My Account', to: '/account', icon: FaCircleUser },
]
function CountBadge({ count }) {
  return count ? (
    <span className="absolute -right-1.5 -top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#0787cf] px-1 text-[9px] font-bold text-white">
      {count > 99 ? '99+' : count}
    </span>
  ) : null
}

function CategoryIcon({ item, className = 'h-4 w-4' }) {
  const Icon = item.icon
  return <Icon className={className} />
}

export default function WebsiteNav({ hideMobileNavigation = false }) {
  const navigate = useNavigate()
  const { user, logout, wishlist, cart, savedLocation, updateUserLocation } = useUser()
  const [menuOpen, setMenuOpen] = useState(false)
  const [desktopMenuOpen, setDesktopMenuOpen] = useState(false)
  const [accountMenuOpen, setAccountMenuOpen] = useState(false)
  const [searchValue, setSearchValue] = useState('')
  const [isListening, setIsListening] = useState(false)
  const [locating, setLocating] = useState(false)
  const recognitionRef = useRef(null)

  const location = user?.savedLocation?.label || savedLocation?.label || 'Select your location'
  const hasSavedLocation = Boolean(user?.savedLocation?.label || savedLocation?.label)
  const accountName = user?.name?.split(' ')?.[0] || 'Account'

  const handleCurrentLocation = useCallback(() => {
    if (!navigator.geolocation) {
      window.alert('Location is not supported in this browser.')
      return
    }

    setLocating(true)
    navigator.geolocation.getCurrentPosition(async (position) => {
      const { latitude, longitude } = position.coords
      try {
        const response = await fetch(`https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${latitude}&lon=${longitude}`)
        const data = await response.json()
        const address = data.address || {}
        const area = address.suburb || address.neighbourhood || address.village || address.town || address.city_district || address.city || data.name || 'Current location'
        const city = address.city || address.town || address.village || address.county || ''
        const district = address.state_district || address.county || ''
        const state = address.state || ''
        const pincode = address.postcode || ''
        const label = [area, city].filter(Boolean).filter((item, index, list) => list.indexOf(item) === index).join(', ') || data.display_name?.split(',')?.slice(0, 2).join(', ') || 'Current location'
        updateUserLocation({ label, area, city, district, state, pincode, latitude, longitude })
      } catch {
        updateUserLocation({ label: 'Current location', area: 'Current location', latitude, longitude })
      } finally {
        setLocating(false)
      }
    }, () => {
      setLocating(false)
      window.alert('Location permission not allowed. You can still select your location later.')
    }, { enableHighAccuracy: true, timeout: 10000, maximumAge: 300000 })
  }, [updateUserLocation])

  useEffect(() => {
    if (hasSavedLocation || !navigator.permissions?.query) return
    let active = true
    navigator.permissions.query({ name: 'geolocation' }).then((permission) => {
      if (active && permission.state === 'granted') handleCurrentLocation()
    }).catch(() => {})
    return () => { active = false }
  }, [hasSavedLocation, handleCurrentLocation])

  const submitSearch = (event) => {
    event.preventDefault()
    const query = searchValue.trim()
    navigate(query ? `/shop?search=${encodeURIComponent(query)}` : '/shop')
  }

  const startVoiceSearch = () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop()
      return
    }

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition

    if (!SpeechRecognition) {
      window.alert('Voice search is not supported in this browser.')
      return
    }

    const recognition = new SpeechRecognition()
    recognitionRef.current = recognition
    recognition.lang = 'en-IN'
    recognition.interimResults = true
    recognition.continuous = false

    recognition.onstart = () => setIsListening(true)
    recognition.onresult = (event) => {
      const transcript = Array.from(event.results)
        .slice(event.resultIndex)
        .map((result) => result[0]?.transcript || '')
        .join(' ')
        .trim()

      if (transcript) setSearchValue(transcript)
    }
    recognition.onend = () => {
      setIsListening(false)
      recognitionRef.current = null
    }
    recognition.onerror = () => {
      setIsListening(false)
      recognitionRef.current = null
    }

    recognition.start()
  }

  useEffect(() => {
    return () => {
      recognitionRef.current?.stop()
    }
  }, [])

  const voiceButtonClass = isListening
    ? 'border-l border-red-200 bg-red-50 text-red-600 shadow-[0_0_16px_rgba(220,38,38,0.24)]'
    : 'border-l border-slate-200 bg-white text-slate-600 hover:text-[#0787cf]'

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white shadow-[0_4px_18px_rgba(15,23,42,0.06)]">
        <div className="bg-[#078dca] text-white">
          <div className="mx-auto flex h-9 max-w-[1480px] items-center justify-center gap-8 px-4 text-[12px] font-semibold sm:px-6 lg:justify-between lg:px-8">
            <span className="inline-flex items-center gap-1.5"><ShieldCheck className="h-3.5 w-3.5" />100% Genuine Products</span>
            <span className="hidden items-center gap-1.5 sm:inline-flex"><ShieldCheck className="h-3.5 w-3.5" />Secure Online Payments</span>
            <span className="hidden items-center gap-1.5 md:inline-flex"><Truck className="h-3.5 w-3.5" />Fast Delivery Across India</span>
          </div>
        </div>

        <div className="mx-auto max-w-[1480px] px-4 sm:px-6 lg:px-8">
          <div className="flex h-[68px] items-center gap-3 lg:h-[78px] lg:gap-6">
            <Link to="/" className="shrink-0" aria-label="Buyy Tech home">
              <img src={buyyTechLogo} alt="Buyy Tech" className="h-10 w-auto object-contain lg:h-12" />
            </Link>

            <form onSubmit={submitSearch} className="hidden min-w-0 flex-1 overflow-hidden rounded-[8px] border border-slate-200 bg-[#f7f9fb] md:flex">
              <input
                type="search"
                value={searchValue}
                onChange={(event) => setSearchValue(event.target.value)}
                placeholder="Search laptops, components, accessories, and more"
                className="h-11 min-w-0 flex-1 bg-transparent px-4 text-[14px] text-slate-800 outline-none placeholder:text-slate-400"
              />
              <button type="button" onClick={startVoiceSearch} className={`flex h-11 w-12 items-center justify-center transition ${voiceButtonClass}`} aria-label={isListening ? 'Stop voice search' : 'Start voice search'} title={isListening ? 'Listening...' : 'Voice search'}>
                <Mic className="h-[18px] w-[18px]" />
              </button>
              <button type="submit" className="flex h-11 w-14 items-center justify-center bg-[#0787cf] text-white hover:bg-[#0677b6]" aria-label="Search products">
                <Search className="h-5 w-5" />
              </button>
            </form>

            <div className="ml-auto hidden items-center gap-4 lg:flex xl:gap-5">
              <button type="button" onClick={handleCurrentLocation} className="flex items-center gap-2 text-left text-slate-700" title={location}>
                <FaLocationDot className="h-5 w-5 text-[#0787cf]" />
                <span className="max-w-[92px]">
                  <span className="block text-[10px] text-slate-400">Deliver to</span>
                  <span className="block truncate text-[12px] font-bold">{locating ? 'Detecting...' : location}</span>
                </span>
              </button>
              <div className="relative">
                <button type="button" onClick={() => setAccountMenuOpen((open) => !open)} className="group flex items-center gap-2 text-left text-slate-700 transition hover:text-[#0787cf]" aria-expanded={accountMenuOpen} aria-haspopup="menu">
                  <FaCircleUser className="h-5 w-5 transition group-hover:scale-110" />
                  <span>
                    <span className="block text-[10px] text-slate-400">{user ? `Hello, ${accountName}` : 'Hello, Sign in'}</span>
                    <span className="block max-w-[105px] truncate text-[12px] font-bold">{user?.name || 'Account'}</span>
                  </span>
                  <ChevronDown className={`h-3 w-3 text-slate-400 transition ${accountMenuOpen ? 'rotate-180' : ''}`} />
                </button>

                {accountMenuOpen ? (
                  <div className="absolute right-0 top-[calc(100%+12px)] z-50 w-[280px] rounded-[8px] border border-slate-200 bg-white p-3 shadow-[0_18px_45px_rgba(15,23,42,0.16)]" role="menu">
                    {user ? (
                      <>
                        <div className="rounded-[6px] bg-sky-50 p-3">
                          <div className="flex items-start gap-3">
                            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#0787cf] text-sm font-extrabold text-white">{user.name?.trim()?.charAt(0)?.toUpperCase() || 'U'}</span>
                            <span className="min-w-0">
                              <strong className="block truncate text-sm text-slate-950">{user.name}</strong>
                              <span className="mt-0.5 block truncate text-[11px] text-slate-500">{user.email}</span>
                              <span className={`mt-2 inline-flex items-center gap-1 text-[10px] font-bold ${user.emailVerified ? 'text-emerald-600' : 'text-amber-600'}`}>
                                <MailCheck className="h-3.5 w-3.5" />
                                {user.emailVerified ? 'Email verified' : 'Verification pending'}
                              </span>
                            </span>
                          </div>
                        </div>
                        <div className="mt-2 grid gap-1">
                          <NavLink to="/account" onClick={() => setAccountMenuOpen(false)} className="rounded-[6px] px-3 py-2 text-[12px] font-semibold text-slate-700 hover:bg-sky-50 hover:text-[#0787cf]">My Account</NavLink>
                          <NavLink to="/orders" onClick={() => setAccountMenuOpen(false)} className="rounded-[6px] px-3 py-2 text-[12px] font-semibold text-slate-700 hover:bg-sky-50 hover:text-[#0787cf]">My Orders</NavLink>
                          <button type="button" onClick={() => { logout(); setAccountMenuOpen(false); navigate('/') }} className="flex items-center gap-2 rounded-[6px] px-3 py-2 text-left text-[12px] font-semibold text-rose-600 hover:bg-rose-50"><LogOut className="h-4 w-4" />Sign out</button>
                        </div>
                      </>
                    ) : (
                      <>
                        <p className="px-1 text-sm font-bold text-slate-950">Welcome to BuyyTech</p>
                        <p className="mt-1 px-1 text-[11px] leading-5 text-slate-500">Sign in to view your account, orders and saved details.</p>
                        <NavLink to="/login" onClick={() => setAccountMenuOpen(false)} className="mt-3 flex h-10 items-center justify-center rounded-[6px] bg-[#0787cf] text-[12px] font-bold text-white hover:bg-[#0677b6]">Sign in</NavLink>
                        <NavLink to="/register" onClick={() => setAccountMenuOpen(false)} className="mt-2 flex h-10 items-center justify-center rounded-[6px] border border-sky-200 text-[12px] font-bold text-[#0787cf] hover:bg-sky-50">Create account</NavLink>
                      </>
                    )}
                  </div>
                ) : null}
              </div>
              <NavLink to="/shop" className="flex flex-col items-center gap-1 text-[11px] font-semibold text-slate-600 hover:text-[#0787cf]">
                <span className="relative"><FaHeart className="h-[19px] w-[19px]" /><CountBadge count={wishlist.length} /></span>Wishlist
              </NavLink>
              <NavLink to="/shop" className="flex flex-col items-center gap-1 text-[11px] font-semibold text-slate-600 hover:text-[#0787cf]">
                <GitCompareArrows className="h-[19px] w-[19px]" />Compare
              </NavLink>
              <NavLink to="/cart" className="flex flex-col items-center gap-1 text-[11px] font-semibold text-slate-600 hover:text-[#0787cf]">
                <span className="relative"><FaCartShopping className="h-[19px] w-[19px]" /><CountBadge count={cart.length} /></span>Cart
              </NavLink>
            </div>

            <div className="ml-auto flex items-center gap-2 lg:hidden">
              <NavLink to="/cart" className="relative flex h-9 w-9 items-center justify-center rounded-[8px] border border-slate-200 text-slate-700" aria-label="Cart">
                <FaCartShopping className="h-4 w-4" /><CountBadge count={cart.length} />
              </NavLink>
              <button type="button" onClick={() => setMenuOpen(true)} className="flex h-9 w-9 items-center justify-center rounded-[8px] border border-slate-200 text-slate-700" aria-label="Open menu">
                <Menu className="h-5 w-5" />
              </button>
            </div>
          </div>

          <form onSubmit={submitSearch} className="mb-3 flex overflow-hidden rounded-[8px] border border-slate-200 bg-[#f7f9fb] md:hidden">
            <input type="search" value={searchValue} onChange={(event) => setSearchValue(event.target.value)} placeholder="Search products" className="h-10 min-w-0 flex-1 bg-transparent px-3 text-[12px] outline-none placeholder:text-slate-400" />
            <button type="button" onClick={startVoiceSearch} className={`flex h-10 w-11 items-center justify-center transition ${voiceButtonClass}`} aria-label={isListening ? 'Stop voice search' : 'Start voice search'} title={isListening ? 'Listening...' : 'Voice search'}><Mic className="h-4 w-4" /></button>
            <button type="submit" className="flex h-10 w-12 items-center justify-center bg-[#0787cf] text-white" aria-label="Search products"><Search className="h-4 w-4" /></button>
          </form>
        </div>

        <div className="hidden border-t border-slate-100 bg-white lg:block">
          <div className="mx-auto flex h-[48px] max-w-[1480px] items-center gap-5 overflow-visible px-8">
            <div className="relative shrink-0">
              <button type="button" onClick={() => setDesktopMenuOpen((open) => !open)} className="flex h-9 min-w-[142px] items-center justify-between rounded-[6px] bg-[#0787cf] px-4 text-[12px] font-bold text-white hover:bg-[#0677b6]">
                <span className="flex items-center gap-2"><Menu className="h-4 w-4" />Menu</span>
                <ChevronDown className={`h-3.5 w-3.5 transition ${desktopMenuOpen ? 'rotate-180' : ''}`} />
              </button>
              {desktopMenuOpen ? (
                <div className="absolute left-0 top-[calc(100%+8px)] z-50 grid w-[280px] grid-cols-1 gap-1 rounded-[8px] border border-slate-200 bg-white p-2 shadow-[0_18px_45px_rgba(15,23,42,0.16)]">
                  {menuLinks.map((item) => {
                    const Icon = item.icon
                    return (
                      <NavLink key={item.label} to={item.to} onClick={() => setDesktopMenuOpen(false)} className={({ isActive }) => `group flex min-h-10 items-center gap-3 rounded-[6px] px-3 py-2.5 text-[13px] font-semibold transition duration-200 hover:bg-sky-50 hover:text-[#0787cf] ${isActive ? 'bg-sky-50 text-[#0787cf]' : 'text-slate-700'}`}>
                        <Icon className="h-4 w-4 transition duration-200 group-hover:scale-110 group-hover:text-[#0787cf]" />{item.label}
                      </NavLink>
                    )
                  })}
                </div>
              ) : null}
            </div>
            <nav className="flex min-w-0 flex-1 items-center justify-between gap-3 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden" aria-label="Product categories">
              {categories.slice(0, 10).map((item) => (
                <Link key={item.slug} to={`/categories/${item.slug}`} className="group flex shrink-0 items-center gap-2 whitespace-nowrap text-[12px] font-semibold text-slate-600 transition duration-200 hover:text-[#0787cf]">
                  <CategoryIcon item={item} className="h-4 w-4 text-slate-500 transition duration-200 group-hover:scale-110 group-hover:text-[#0787cf]" />{item.label}
                </Link>
              ))}
            </nav>
          </div>
        </div>
      </header>

      {menuOpen ? (
        <div className="fixed inset-0 z-50 bg-slate-950/35" onClick={() => setMenuOpen(false)}>
          <aside className="h-full w-[min(88vw,340px)] overflow-y-auto bg-white shadow-[18px_0_50px_rgba(15,23,42,0.2)]" onClick={(event) => event.stopPropagation()}>
            <div className="flex items-center justify-between border-b border-slate-200 px-4 py-4">
              <img src={buyyTechLogo} alt="Buyy Tech" className="h-10 w-auto" />
              <button type="button" onClick={() => setMenuOpen(false)} className="flex h-9 w-9 items-center justify-center rounded-[8px] bg-slate-100 text-slate-700" aria-label="Close menu"><X className="h-5 w-5" /></button>
            </div>
            <div className="border-b border-slate-200 p-4">
              <button type="button" onClick={handleCurrentLocation} className="mb-3 flex w-full items-center gap-3 rounded-[8px] border border-sky-100 bg-sky-50 p-3 text-left text-slate-800">
                <FaLocationDot className="h-5 w-5 text-[#0787cf]" />
                <span><span className="block text-[11px] text-slate-500">Deliver to</span><span className="block text-sm font-bold">{locating ? 'Detecting...' : location}</span></span>
              </button>
              <NavLink to={user ? '/account' : '/login'} onClick={() => setMenuOpen(false)} className="flex items-center gap-3 rounded-[8px] bg-[#eef8fd] p-3 text-slate-800">
                <FaCircleUser className="h-7 w-7 text-[#0787cf]" />
                <span><span className="block text-[11px] text-slate-500">Welcome to BuyyTech</span><span className="block text-sm font-bold">{user?.name || 'Sign in / Register'}</span></span>
              </NavLink>
            </div>
            <div className="p-4">
              <p className="mb-2 text-[11px] font-bold uppercase text-slate-400">Navigation</p>
              <div className="grid gap-1">
                {menuLinks.map((item) => {
                  const Icon = item.icon
                  return (
                    <NavLink key={item.label} to={item.to} onClick={() => setMenuOpen(false)} className={({ isActive }) => `group flex min-h-11 items-center gap-3 rounded-[6px] px-2 py-2.5 text-[14px] font-semibold transition duration-200 hover:bg-sky-50 hover:text-[#0787cf] ${isActive ? 'bg-sky-50 text-[#0787cf]' : 'text-slate-700'}`}>
                      <span className="flex h-8 w-8 items-center justify-center rounded-[6px] bg-[#eef8fd] text-slate-500 transition duration-200 group-hover:bg-[#0787cf] group-hover:text-white"><Icon className="h-4 w-4" /></span>{item.label}
                    </NavLink>
                  )
                })}
              </div>
            </div>
          </aside>
        </div>
      ) : null}

      <nav className={"fixed inset-x-0 bottom-0 z-40 h-[62px] grid-cols-5 border-t border-slate-200 bg-white px-2 pb-[env(safe-area-inset-bottom)] shadow-[0_-8px_24px_rgba(15,23,42,0.08)] lg:hidden " + (hideMobileNavigation ? "hidden" : "grid")} aria-label="Mobile navigation">
        {mobileLinks.map((item) => {
          const Icon = item.icon
          const count = item.countKey === 'wishlist' ? wishlist.length : item.countKey === 'cart' ? cart.length : 0
          return (
            <NavLink key={item.label} to={item.to} className={({ isActive }) => `flex flex-col items-center justify-center gap-1 text-[9px] font-bold ${isActive ? 'text-[#0787cf]' : 'text-slate-500'}`}>
              <span className="relative"><Icon className="h-[18px] w-[18px]" /><CountBadge count={count} /></span>{item.label}
            </NavLink>
          )
        })}
      </nav>
    </>
  )
}
