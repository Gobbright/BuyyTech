import { useEffect, useState } from 'react'
import { FolderTree, LayoutGrid } from 'lucide-react'
import { Link } from 'react-router-dom'
import { loadCatalogCategories } from '../utils/catalog'

export default function CategoryNavBar() {
  const [categories, setCategories] = useState([])

  useEffect(() => {
    let active = true
    const load = () => {
      loadCatalogCategories()
        .then((items) => {
          if (active) setCategories(items)
        })
        .catch(() => {})
    }
    load()
    window.addEventListener('svfs-categories-change', load)
    return () => {
      active = false
      window.removeEventListener('svfs-categories-change', load)
    }
  }, [])

  return (
    <section className="border-b border-white/20 bg-transparent">
      <div className="w-full py-1 pr-4 sm:pr-6 lg:pr-8 xl:pr-10 2xl:pr-14">
        <div className="flex items-start gap-1 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          <Link
            to="/shop"
            className="flex h-8 shrink-0 items-center gap-1 rounded-[10px] bg-blue-600 px-2 text-xs text-white"
          >
            <span className="flex h-6 w-6 items-center justify-center rounded-[8px] bg-white">
              <LayoutGrid className="h-3.5 w-3.5 text-blue-600" />
            </span>
            <span className="hidden whitespace-nowrap font-semibold sm:inline">All Categories</span>
          </Link>
          {categories.map((category) => (
            <Link
              key={category._id || category.name}
              to={'/categories/' + category.slug}
              className="flex h-8 shrink-0 items-center gap-1 rounded-[10px] bg-white/65 px-2 text-xs text-slate-700 backdrop-blur-sm transition hover:-translate-y-0.5 hover:bg-white hover:text-blue-700"
            >
              <span className="flex h-6 w-6 shrink-0 items-center justify-center overflow-hidden rounded-[8px] border border-slate-200 bg-white">
                {category.image
                  ? <img src={category.image} alt="" className="h-full w-full object-cover" />
                  : <FolderTree className="h-3.5 w-3.5 text-blue-600" />}
              </span>
              <span className="hidden whitespace-nowrap font-semibold sm:inline">{category.name}</span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}
