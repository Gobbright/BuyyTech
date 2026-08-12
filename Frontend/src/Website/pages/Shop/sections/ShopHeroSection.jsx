import { useEffect, useMemo, useState } from 'react'
import { PackageSearch, Search, X } from 'lucide-react'
import { useSearchParams } from 'react-router-dom'
import ProductCard from '../../Home/components/ProductCard'
import { loadCatalogCategories, loadCatalogProducts } from '../../../utils/catalog'

const normalizeSearchText = (value) => String(value || '').trim().toLowerCase()

const productSearchText = (product) => [
  product.name,
  product.productCode,
  product.brand,
  product.category,
  product.subcategory,
  product.spec,
  product.description,
].map(normalizeSearchText).join(' ')

export default function ShopHeroSection() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [categories, setCategories] = useState([])
  const [products, setProducts] = useState([])
  const [activeCategory, setActiveCategory] = useState('All')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const searchQuery = (searchParams.get('search') || '').trim()


  useEffect(() => {
    let active = true
    Promise.all([loadCatalogCategories(), loadCatalogProducts()])
      .then(([categoryItems, productItems]) => {
        if (!active) return
        setCategories(categoryItems)
        setProducts(productItems)
      })
      .catch((requestError) => {
        if (active) setError(requestError.message || 'Products could not be loaded.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  const visibleProducts = useMemo(() => {
    const categoryProducts = activeCategory === 'All'
      ? products
      : products.filter((product) => product.category === activeCategory)

    const terms = normalizeSearchText(searchQuery).split(/\s+/).filter(Boolean)
    if (!terms.length) return categoryProducts

    return categoryProducts.filter((product) => {
      const haystack = productSearchText(product)
      return terms.every((term) => haystack.includes(term))
    })
  }, [activeCategory, products, searchQuery])

  const submitPageSearch = (event) => {
    event.preventDefault()
    const nextQuery = String(new FormData(event.currentTarget).get('search') || '').trim()
    const nextParams = new URLSearchParams(searchParams)

    if (nextQuery) nextParams.set('search', nextQuery)
    else nextParams.delete('search')

    setSearchParams(nextParams)
  }

  const clearSearch = () => {
    const nextParams = new URLSearchParams(searchParams)
    nextParams.delete('search')
    setSearchParams(nextParams)
  }

  return (
    <section className="px-4 py-10 sm:px-6 lg:px-8">
      <div className="mx-auto w-full max-w-[1480px]">
        <div className="flex flex-col gap-5 border-b border-slate-200 pb-7 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-xs font-bold uppercase text-[#0787cf]">BuyyTech catalog</p>
            <h1 className="mt-3 text-3xl font-bold text-slate-950 sm:text-4xl">
              {searchQuery ? 'Search Results' : 'All Products'}
            </h1>
            <p className="mt-3 text-sm text-slate-500">
              {searchQuery
                ? `${visibleProducts.length} product${visibleProducts.length === 1 ? '' : 's'} found for "${searchQuery}"`
                : 'Browse active products available from the BuyyTech catalog.'}
            </p>
          </div>

          <form onSubmit={submitPageSearch} className="flex w-full max-w-[520px] overflow-hidden rounded-[8px] border border-slate-200 bg-white shadow-sm focus-within:border-sky-400 focus-within:ring-2 focus-within:ring-sky-100">
            <Search className="ml-4 h-5 w-5 self-center text-slate-400" />
            <input
              type="search"
              key={searchQuery}
              name="search"
              defaultValue={searchQuery}
              placeholder="Search product name, brand or code"
              className="h-12 min-w-0 flex-1 bg-transparent px-3 text-sm text-slate-900 outline-none placeholder:text-slate-400"
              aria-label="Search shop products"
            />
            {searchQuery ? (
              <button type="button" onClick={clearSearch} className="flex h-12 w-10 items-center justify-center text-slate-400 hover:text-slate-700" aria-label="Clear search input">
                <X className="h-4 w-4" />
              </button>
            ) : null}
            <button type="submit" className="h-12 bg-[#0787cf] px-5 text-xs font-bold text-white hover:bg-[#0677b6]">
              Search
            </button>
          </form>
        </div>

        <div className="my-7 flex items-center gap-2 overflow-x-auto pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {['All', ...categories.map((category) => category.name)].map((category) => (
            <button
              key={category}
              type="button"
              onClick={() => setActiveCategory(category)}
              className={'h-9 shrink-0 rounded-[6px] px-4 text-xs font-bold transition ' + (
                activeCategory === category
                  ? 'bg-[#0787cf] text-white'
                  : 'border border-slate-200 bg-white text-slate-600 hover:border-sky-300 hover:text-[#0787cf]'
              )}
            >
              {category}
            </button>
          ))}
        </div>

        {searchQuery ? (
          <div className="mb-5 flex items-center gap-2 text-xs text-slate-500">
            <span className="rounded-[6px] bg-sky-50 px-3 py-2 font-semibold text-[#0787cf]">
              Search: {searchQuery}
            </span>
            <button type="button" onClick={clearSearch} className="inline-flex items-center gap-1 font-bold text-slate-500 hover:text-rose-600">
              <X className="h-3.5 w-3.5" />
              Clear
            </button>
          </div>
        ) : null}

        {loading ? <p className="py-16 text-center text-sm font-semibold text-slate-500">Loading products...</p> : null}
        {error ? <p className="rounded-[8px] bg-red-50 px-5 py-4 text-sm font-semibold text-red-700">{error}</p> : null}

        {!loading && !error && visibleProducts.length ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5">
            {visibleProducts.map((product) => (
              <ProductCard key={product._id || product.slug || product.name} product={product} />
            ))}
          </div>
        ) : null}

        {!loading && !error && !visibleProducts.length ? (
          <div className="rounded-[8px] border border-dashed border-slate-300 bg-slate-50 px-6 py-16 text-center">
            <PackageSearch className="mx-auto h-10 w-10 text-slate-400" />
            <h2 className="mt-4 text-lg font-bold text-slate-900">
              {searchQuery ? `No products found for "${searchQuery}"` : 'No products available'}
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
              {searchQuery
                ? 'Check the spelling, try a shorter product name, or browse another category.'
                : 'Products added from the admin panel will appear here.'}
            </p>
            {searchQuery ? (
              <button type="button" onClick={clearSearch} className="mt-5 h-10 rounded-[6px] bg-[#0787cf] px-5 text-xs font-bold text-white hover:bg-[#0677b6]">
                View all products
              </button>
            ) : null}
          </div>
        ) : null}
      </div>
    </section>
  )
}
