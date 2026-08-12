import { useEffect, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { categories } from '../data/homeData'

const CATEGORY_ROUTE_MAP = {
  Computers: 'computers',
  Laptops: 'laptops',
  'Computer Components': 'computer-components',
  'Laptop & Computer Accessories': 'laptop-accessories',
  'Storage Devices': 'storage-devices',
  'Networking Devices': 'networking-devices',
  'Monitors & Displays': 'monitors-displays',
  'Printers & Scanners': 'printers-scanners',
  'CCTV & Security Systems': 'cctv-security-systems',
  'Mobile & Tablet Accessories': 'mobile-tablet-accessories',
  'Audio & Entertainment': 'audio-entertainment',
  'Gaming Accessories': 'gaming-accessories',
  'Smart Devices': 'smart-devices',
  'Power & Backup': 'power-backup',
  'Office & IT Essentials': 'office-essentials',
}

export default function BrandStorySection() {
  const scrollRef = useRef(null)
  const navigate = useNavigate()
  const [canScrollLeft, setCanScrollLeft] = useState(false)
  const [canScrollRight, setCanScrollRight] = useState(true)

  const updateScrollState = () => {
    const node = scrollRef.current
    if (!node) return

    const maxScrollLeft = node.scrollWidth - node.clientWidth
    setCanScrollLeft(node.scrollLeft > 4)
    setCanScrollRight(node.scrollLeft < maxScrollLeft - 4)
  }

  useEffect(() => {
    updateScrollState()

    const handleResize = () => updateScrollState()
    window.addEventListener('resize', handleResize)

    return () => window.removeEventListener('resize', handleResize)
  }, [])

  const scrollCategories = (direction) => {
    const node = scrollRef.current
    if (!node) return

    node.scrollBy({ left: direction * 280, behavior: 'smooth' })
    window.setTimeout(updateScrollState, 250)
  }

  const handleCategoryClick = (category) => {
    const categorySlug = CATEGORY_ROUTE_MAP[category.name] ?? 'computers'
    navigate(`/categories/${categorySlug}`)
  }

  return (
    <section className="py-2 pb-0">
      <div className="w-full px-4 sm:px-6 lg:px-8 xl:px-10 2xl:px-14">
        <div className="relative overflow-hidden rounded-[34px] border border-slate-200 bg-[linear-gradient(180deg,#ffffff,#f6faff)] shadow-[0_24px_60px_rgba(15,23,42,0.08)]">
          <div className="pointer-events-none absolute inset-x-8 top-0 h-px bg-[linear-gradient(90deg,transparent,rgba(37,99,235,0.28),transparent)]" />
          <h2 className="w-full py-2 text-center text-[16px] font-bold tracking-[-0.04em] text-slate-950 sm:text-[18px]">
            Shop by <span className="text-blue-600">Category</span>
          </h2>

          <div className="px-2 pb-2">
            <div
              ref={scrollRef}
              onScroll={updateScrollState}
              className="flex gap-4 overflow-x-auto px-1 py-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            >
              {categories.map((category) => (
                <button
                  key={category.name}
                  type="button"
                  onClick={() => handleCategoryClick(category)}
                  className="group flex w-[178px] shrink-0 flex-col items-center justify-center rounded-[28px] border border-slate-200 bg-white px-4 py-5 text-center shadow-[0_14px_32px_rgba(15,23,42,0.08)] transition duration-300 hover:-translate-y-1.5 hover:scale-[1.04] hover:border-blue-200 hover:shadow-[0_22px_44px_rgba(37,99,235,0.16)]"
                >
                  <div className="grid h-24 w-full place-items-center rounded-[24px] border border-slate-100 bg-[radial-gradient(circle_at_top,#ffffff,#eef4ff_72%,#e0ecff)] shadow-[inset_0_1px_0_rgba(255,255,255,0.95)] transition duration-300 group-hover:scale-[1.03] group-hover:border-blue-100">
                    <img
                      src={category.image}
                      alt={category.name}
                      className="block max-h-16 max-w-[76%] object-contain transition duration-300 group-hover:scale-110"
                    />
                  </div>
                  <span className="mt-4 text-[14px] font-semibold leading-5 text-slate-800">{category.name}</span>
                </button>
              ))}
            </div>

            {canScrollLeft ? (
              <button
                type="button"
                onClick={() => scrollCategories(-1)}
                className="absolute left-4 top-1/2 z-10 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-slate-200 bg-white/95 text-slate-500 shadow-[0_10px_24px_rgba(15,23,42,0.12)] transition hover:text-blue-600"
                aria-label="Scroll categories left"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
            ) : null}

            {canScrollRight ? (
              <button
                type="button"
                onClick={() => scrollCategories(1)}
                className="absolute right-4 top-1/2 z-10 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-slate-200 bg-white/95 text-slate-500 shadow-[0_10px_24px_rgba(15,23,42,0.12)] transition hover:text-blue-600"
                aria-label="Scroll categories right"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  )
}
