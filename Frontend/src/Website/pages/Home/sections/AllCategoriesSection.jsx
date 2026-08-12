import { useEffect, useState } from 'react'
import { ArrowRight, FolderTree, LayoutGrid } from 'lucide-react'
import { Link } from 'react-router-dom'
import { loadCatalogCategories } from '../../../utils/catalog'

export default function AllCategoriesSection() {
  const [categories, setCategories] = useState([])

  useEffect(() => {
    let active = true
    loadCatalogCategories()
      .then((items) => {
        if (active) setCategories(items)
      })
      .catch(() => {})
    return () => {
      active = false
    }
  }, [])

  return (
    <section className="bg-transparent py-12">
      <div className="mx-auto w-full max-w-[1480px] px-4 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-[12px] font-semibold uppercase tracking-[0.28em] text-blue-600">Shop by Category</p>
            <h2 className="mt-2 text-[24px] font-bold tracking-[-0.04em] text-slate-950 sm:text-[28px]">Explore BuyyTech categories</h2>
            <p className="mt-3 max-w-[700px] text-[14px] text-slate-600">
              Admin-la active-a irukkura categories and subcategories inga automatic-a update aagum.
            </p>
          </div>
          <Link to="/shop" className="inline-flex items-center gap-2 self-start rounded-full border border-blue-200 bg-white px-4 py-2 text-[13px] font-semibold text-blue-600">
            Browse All Products <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5">
          <Link to="/shop" className="flex items-center gap-3 rounded-2xl border border-blue-100 bg-blue-600 px-4 py-4 text-white">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/15"><LayoutGrid className="h-5 w-5" /></span>
            <span><span className="block text-sm font-bold">All Products</span><span className="text-xs text-blue-100">Browse everything</span></span>
          </Link>
          {categories.map((category) => (
            <Link
              key={category._id || category.name}
              to={'/categories/' + category.slug}
              className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-4 transition hover:-translate-y-0.5 hover:border-blue-300"
            >
              <span className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-blue-50">
                {category.image
                  ? <img src={category.image} alt="" className="h-full w-full object-cover" />
                  : <FolderTree className="h-5 w-5 text-blue-600" />}
              </span>
              <span className="min-w-0">
                <span className="block truncate text-sm font-bold text-slate-900">{category.name}</span>
                <span className="block text-xs text-slate-500">{category.subcategories.length} subcategories</span>
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}
