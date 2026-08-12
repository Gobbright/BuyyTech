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
    window.addEventListener('resize', updateScrollState)

    return () => window.removeEventListener('resize', updateScrollState)
  }, [])

  const scrollCategories = (direction) => {
    const node = scrollRef.current
    if (!node) return

    node.scrollBy({ left: direction * 250, behavior: 'smooth' })
    window.setTimeout(updateScrollState, 250)
  }

  const handleCategoryClick = (category) => {
    const categorySlug = CATEGORY_ROUTE_MAP[category.name] ?? 'computers'
    navigate(`/categories/${categorySlug}`)
  }

  return (
    <section className="py-3">
      <div className="mx-auto w-full max-w-[1480px] px-4 sm:px-6 lg:px-8">
        <div className="mb-3 flex items-end justify-between gap-4">
          <div>
            <p className="inline-flex items-center gap-1.5 text-[11px] font-black text-[#168fda]">
              <span className="h-3 w-3 rounded-full bg-[#168fda]" />
              Categories
            </p>
            <h2 className="mt-1 text-[22px] font-bold tracking-[-0.03em] text-slate-950">Browse by Category</h2>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => scrollCategories(-1)}
              disabled={!canScrollLeft}
              className="flex h-8 w-8 items-center justify-center rounded-[6px] border border-sky-300 bg-white text-[#168fda] shadow-[0_8px_18px_rgba(14,165,233,0.10)] disabled:opacity-40"
              aria-label="Scroll categories left"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => scrollCategories(1)}
              disabled={!canScrollRight}
              className="flex h-8 w-8 items-center justify-center rounded-[6px] border border-sky-300 bg-white text-[#168fda] shadow-[0_8px_18px_rgba(14,165,233,0.10)] disabled:opacity-40"
              aria-label="Scroll categories right"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div
          ref={scrollRef}
          onScroll={updateScrollState}
          className="flex gap-5 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {categories.slice(0, 9).map((category) => (
            <button
              key={category.name}
              type="button"
              onClick={() => handleCategoryClick(category)}
              className="group flex min-h-[118px] w-[126px] shrink-0 flex-col items-center justify-center rounded-[8px] border border-sky-100 bg-white px-3 py-4 text-center shadow-[0_12px_28px_rgba(14,116,144,0.07)] transition hover:-translate-y-1 hover:border-sky-300 hover:shadow-[0_18px_34px_rgba(14,116,144,0.12)]"
            >
              <img
                src={category.image}
                alt={category.name}
                className="h-12 w-auto object-contain drop-shadow-[0_10px_16px_rgba(15,23,42,0.10)] transition group-hover:scale-105"
              />
              <span className="mt-3 line-clamp-1 text-[12px] font-bold text-slate-800">{category.name}</span>
            </button>
          ))}
        </div>
      </div>
    </section>
  )
}
