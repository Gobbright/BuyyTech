import { useEffect, useState } from 'react'
import { ChevronLeft, PackageSearch } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import ProductCard from '../Home/components/ProductCard'
import { loadCatalogCategories, loadCatalogProducts } from '../../utils/catalog'

export default function CategoryPage() {
  const { categoryName } = useParams()
  const [catalogState, setCatalogState] = useState({ key: '', category: null, products: [], error: '', settled: false })
  const [activeSubcategory, setActiveSubcategory] = useState('All')

  useEffect(() => {
    let active = true

    loadCatalogCategories()
      .then(async (categories) => {
        const matchedCategory = categories.find((item) => item.slug === categoryName)
        if (!matchedCategory) throw new Error('Category not found')
        const categoryProducts = await loadCatalogProducts(matchedCategory.name)
        if (!active) return
        setCatalogState({ key: categoryName, category: matchedCategory, products: categoryProducts, error: '', settled: true })
      })
      .catch((requestError) => {
        if (active) {
          setCatalogState({
            key: categoryName,
            category: null,
            products: [],
            error: requestError.message || 'Category products could not be loaded.',
            settled: true,
          })
        }
      })

    return () => {
      active = false
    }
  }, [categoryName])

  const isCurrentRequest = catalogState.key === categoryName
  const category = isCurrentRequest ? catalogState.category : null
  const products = isCurrentRequest ? catalogState.products : []
  const error = isCurrentRequest ? catalogState.error : ''
  const loading = !isCurrentRequest || !catalogState.settled
  const selectedSubcategory = category?.subcategories.includes(activeSubcategory) ? activeSubcategory : 'All'
  const visibleProducts = selectedSubcategory === 'All'
    ? products
    : products.filter((product) => product.subcategory === selectedSubcategory)

  if (loading) {
    return <main className="min-h-[55vh] bg-white px-6 py-20 text-center text-sm font-semibold text-slate-500">Loading products...</main>
  }

  if (error || !category) {
    return (
      <main className="min-h-[55vh] bg-white px-6 py-20 text-center">
        <h1 className="text-3xl font-bold text-slate-950">Category not found</h1>
        <p className="mt-3 text-sm text-slate-500">{error}</p>
        <Link to="/shop" className="mt-6 inline-flex rounded-xl bg-blue-600 px-5 py-3 text-sm font-bold text-white">View all products</Link>
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-white text-slate-950">
      <section className="border-b border-slate-200 bg-slate-50 px-4 py-8 sm:px-6 lg:px-8">
        <Link to="/shop" className="inline-flex items-center gap-2 text-sm font-semibold text-blue-600">
          <ChevronLeft className="h-4 w-4" /> All products
        </Link>
        <div className="mt-5 flex items-center gap-5">
          {category.image ? <img src={category.image} alt="" className="h-20 w-20 rounded-2xl object-cover" /> : null}
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-blue-600">BuyyTech category</p>
            <h1 className="mt-2 text-3xl font-bold sm:text-4xl">{category.name}</h1>
            <p className="mt-2 text-sm text-slate-500">{products.length} product{products.length === 1 ? '' : 's'} available</p>
          </div>
        </div>
      </section>

      <section className="px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-7 flex gap-2 overflow-x-auto pb-2">
          {['All', ...category.subcategories].map((subcategory) => (
            <button
              key={subcategory}
              type="button"
              onClick={() => setActiveSubcategory(subcategory)}
              className={'shrink-0 rounded-full px-4 py-2 text-xs font-bold transition ' + (
                selectedSubcategory === subcategory ? 'bg-blue-600 text-white' : 'border border-slate-200 bg-white text-slate-600 hover:border-blue-300'
              )}
            >
              {subcategory}
            </button>
          ))}
        </div>

        {visibleProducts.length ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5">
            {visibleProducts.map((product) => <ProductCard key={product._id || product.slug} product={product} />)}
          </div>
        ) : (
          <div className="rounded-3xl border border-dashed border-slate-200 bg-slate-50 px-6 py-16 text-center">
            <PackageSearch className="mx-auto h-9 w-9 text-slate-400" />
            <h2 className="mt-4 text-lg font-bold">No products yet</h2>
            <p className="mt-2 text-sm text-slate-500">Admin-la product add pannina udane inga display aagum.</p>
          </div>
        )}
      </section>
    </main>
  )
}
