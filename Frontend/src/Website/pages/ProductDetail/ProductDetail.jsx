import { Heart, ShieldCheck, ShoppingCart, Star, Truck } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { useLocation, useNavigate, useParams } from 'react-router-dom'
import ProductCard from '../Home/components/ProductCard'
import { electronicPicks, laptopPicks, promoBanners } from '../Home/data/homeData'
import { getDiscountPercent, slugifyProductName } from '../../utils/productHelpers'
import { useUser } from '../../context/UserContext'
import { loadCatalogProduct } from '../../utils/catalog'

const categoryCatalog = {
  Computers: [
    { name: 'Dell Desktop PC', spec: 'Intel i7, 16GB RAM', price: '$899.00', oldPrice: '$1,199.00', rating: '4.8', reviews: 95, image: '/home/computer.png', category: 'Computers' },
    { name: 'HP Desktop Pro', spec: 'Intel i9, 32GB RAM', price: '$1,299.00', oldPrice: '$1,699.00', rating: '4.9', reviews: 112, image: '/home/computer1.png', category: 'Computers' },
    { name: 'Lenovo IdeaCentre', spec: 'Ryzen 5, 8GB RAM', price: '$549.00', oldPrice: '$699.00', rating: '4.6', reviews: 78, image: '/home/computer2.png', category: 'Computers' },
    { name: 'Apple Mac Mini', spec: 'M2 Chip, 8GB RAM', price: '$699.00', oldPrice: '$899.00', rating: '4.9', reviews: 145, image: '/home/computer.png', category: 'Computers' },
    { name: 'Corsair One', spec: 'Liquid Cooled PC', price: '$2,499.00', oldPrice: '$3,199.00', rating: '4.8', reviews: 78, image: '/home/computer1.png', category: 'Computers' },
  ],
  Laptops: laptopPicks.map((product) => ({ ...product, category: 'Laptops' })),
  'Computer Components': [
    { name: 'RTX 4090 GPU', spec: '24GB GDDR6X', price: '$1,599.00', oldPrice: '$1,999.00', rating: '4.9', reviews: 234, image: '/home/computer1.png', category: 'Computer Components' },
    { name: 'AMD Ryzen 9 7950X', spec: '16-Core Processor', price: '$599.00', oldPrice: '$799.00', rating: '4.8', reviews: 156, image: '/home/computer.png', category: 'Computer Components' },
    { name: 'Intel Core i9-13900K', spec: '24-Core Processor', price: '$549.00', oldPrice: '$699.00', rating: '4.8', reviews: 145, image: '/home/computer2.png', category: 'Computer Components' },
    { name: 'DDR5 32GB RAM Kit', spec: '6000MHz', price: '$299.00', oldPrice: '$399.00', rating: '4.7', reviews: 89, image: '/home/computer1.png', category: 'Computer Components' },
    { name: 'M.2 SSD 2TB', spec: 'NVMe Gen4', price: '$179.00', oldPrice: '$249.00', rating: '4.7', reviews: 167, image: '/home/computer1.png', category: 'Computer Components' },
  ],
  'Storage Devices': [
    { name: 'SSD 1TB NVMe', spec: 'Samsung 980 Pro', price: '$149.00', oldPrice: '$199.00', rating: '4.9', reviews: 203, image: '/home/storage.png', category: 'Storage Devices' },
    { name: 'Portable SSD 2TB', spec: 'Samsung T7', price: '$249.00', oldPrice: '$349.00', rating: '4.8', reviews: 145, image: '/home/computer1.png', category: 'Storage Devices' },
    { name: 'NAS Storage 8TB', spec: 'Synology DS220+', price: '$599.00', oldPrice: '$799.00', rating: '4.8', reviews: 134, image: '/home/laptop.png', category: 'Storage Devices' },
    { name: 'SD Card 512GB', spec: 'SanDisk Extreme', price: '$89.00', oldPrice: '$129.00', rating: '4.6', reviews: 112, image: '/home/computer1.png', category: 'Storage Devices' },
    { name: 'External HDD 2TB', spec: 'Seagate Expansion', price: '$69.00', oldPrice: '$99.00', rating: '4.4', reviews: 98, image: '/home/computer2.png', category: 'Storage Devices' },
  ],
  'Networking Devices': [
    { name: 'Wi-Fi 6 Router', spec: 'ASUS ROG Rapture GT-AXE16000', price: '$499.00', oldPrice: '$699.00', rating: '4.8', reviews: 187, image: '/home/laptop.png', category: 'Networking Devices' },
    { name: 'Mesh Router System', spec: 'TP-Link Deco XE200', price: '$299.00', oldPrice: '$399.00', rating: '4.7', reviews: 156, image: '/home/tablet.png', category: 'Networking Devices' },
    { name: 'Network Switch', spec: 'Gigabit 24-Port', price: '$299.00', oldPrice: '$399.00', rating: '4.9', reviews: 134, image: '/home/computer.png', category: 'Networking Devices' },
    { name: 'Access Point', spec: 'Ubiquiti UniFi 6', price: '$189.00', oldPrice: '$279.00', rating: '4.6', reviews: 124, image: '/home/computer.png', category: 'Networking Devices' },
    { name: 'Modem', spec: 'NETGEAR Nighthawk', price: '$149.00', oldPrice: '$199.00', rating: '4.5', reviews: 89, image: '/home/storage.png', category: 'Networking Devices' },
  ],
  'CCTV & Security Systems': [
    { name: 'IP Camera 4K', spec: 'Hikvision DS-2CD', price: '$199.00', oldPrice: '$299.00', rating: '4.8', reviews: 145, image: '/home/action-cam.png', category: 'CCTV & Security Systems' },
    { name: 'DVR Security System', spec: '8-Channel 4MP', price: '$399.00', oldPrice: '$599.00', rating: '4.7', reviews: 123, image: '/home/computer.png', category: 'CCTV & Security Systems' },
    { name: 'Smart Doorbell Camera', spec: 'Ring Pro', price: '$249.00', oldPrice: '$349.00', rating: '4.6', reviews: 234, image: '/home/computer2.png', category: 'CCTV & Security Systems' },
    { name: 'Smart Lock', spec: 'Yale Assure 2', price: '$249.00', oldPrice: '$349.00', rating: '4.6', reviews: 145, image: '/home/computer1.png', category: 'CCTV & Security Systems' },
    { name: 'Motion Detector', spec: 'Wireless Sensor', price: '$79.00', oldPrice: '$119.00', rating: '4.4', reviews: 98, image: '/home/computer2.png', category: 'CCTV & Security Systems' },
  ],
  'Office & IT Essentials': [
    { name: 'Office Chair', spec: 'Ergonomic Mesh', price: '$249.00', oldPrice: '$349.00', rating: '4.7', reviews: 234, image: '/home/computer.png', category: 'Office & IT Essentials' },
    { name: 'Standing Desk', spec: 'Electric Adjustable', price: '$399.00', oldPrice: '$599.00', rating: '4.8', reviews: 189, image: '/home/computer1.png', category: 'Office & IT Essentials' },
    { name: 'Desk Lamp', spec: 'LED Dimmable', price: '$49.00', oldPrice: '$79.00', rating: '4.6', reviews: 145, image: '/home/computer2.png', category: 'Office & IT Essentials' },
    { name: 'Monitor Arm', spec: 'Single Monitor', price: '$59.00', oldPrice: '$89.00', rating: '4.5', reviews: 123, image: '/home/laptop.png', category: 'Office & IT Essentials' },
    { name: 'Cable Management', spec: 'Desk Organizer', price: '$29.00', oldPrice: '$49.00', rating: '4.4', reviews: 98, image: '/home/tablet.png', category: 'Office & IT Essentials' },
  ],
  Electronics: electronicPicks.map((product) => ({ ...product, category: 'Electronics' })),
}

const allProducts = Object.values(categoryCatalog).flat()

function normalizeCategory(category = '') {
  const aliasMap = {
    Components: 'Computer Components',
    Storage: 'Storage Devices',
    Networking: 'Networking Devices',
    Security: 'CCTV & Security Systems',
    Office: 'Office & IT Essentials',
    Electronics: 'Electronics',
  }

  const normalized = aliasMap[category] ?? category
  return normalized || 'Electronics'
}

function findProductBySlug(productSlug) {
  return allProducts.find((item) => slugifyProductName(item.name) === productSlug) ?? null
}

function buildGallery(product) {
  const categoryName = normalizeCategory(product.category)
  const categoryImages = (categoryCatalog[categoryName] ?? [])
    .map((item) => item.image)
    .filter(Boolean)

  const imagePool = [product.image, ...categoryImages, '/home/computer.png', '/home/computer1.png', '/home/computer2.png', '/home/laptop.png', '/home/tablet.png']
  const uniqueImages = [...new Set(imagePool)].slice(0, 5)

  while (uniqueImages.length < 5) {
    uniqueImages.push(product.image)
  }

  return uniqueImages.map((image, index) => ({
    image,
    caption: index === 0 ? `${product.name} hero shot` : `${product.name} view ${index + 1}`,
  }))
}

function buildHighlights(product) {
  return [
    `${product.spec} tuned for daily performance`,
    'Genuine product with brand-backed quality assurance',
    'Fast delivery and secure payment support available',
    product.oldPrice ? `Save more with current offer against ${product.oldPrice}` : 'Latest store pricing available now',
  ]
}

export default function ProductDetail() {
  const navigate = useNavigate()
  const location = useLocation()
  const { productSlug } = useParams()
  const { user, addToCart } = useUser()
  const rawStateProduct = location.state?.product ?? null
  const stateProduct = rawStateProduct
    && (rawStateProduct.slug || slugifyProductName(rawStateProduct.name)) === productSlug
    ? rawStateProduct
    : null
  const [apiState, setApiState] = useState({ slug: '', product: null, settled: false })
  const fallbackProduct = useMemo(() => findProductBySlug(productSlug), [productSlug])
  const apiProduct = apiState.slug === productSlug ? apiState.product : null
  const product = stateProduct || apiProduct || fallbackProduct
  const isLoading = !stateProduct && !fallbackProduct && (apiState.slug !== productSlug || !apiState.settled)
  const discountPercent = product ? getDiscountPercent(product.price, product.oldPrice) : null
  const [activeImageIndex, setActiveImageIndex] = useState(0)

  useEffect(() => {
    let active = true
    loadCatalogProduct(productSlug)
      .then((item) => {
        if (active) setApiState({ slug: productSlug, product: item, settled: true })
      })
      .catch(() => {
        if (active) setApiState({ slug: productSlug, product: null, settled: true })
      })
    return () => {
      active = false
    }
  }, [productSlug, stateProduct])

  const handleAddToCart = () => {
    addToCart({ ...product, category: categoryName }, 1)
    navigate('/cart')
  }

  const handleBuyNow = () => {
    if (!user) {
      navigate('/login', {
        state: {
          from: {
            pathname: '/payment',
            state: { items: [{ ...product, category: categoryName, quantity: 1 }] },
          },
        },
      })
      return
    }
    navigate('/payment', {
      state: { items: [{ ...product, category: categoryName, quantity: 1 }] },
    })
  }

  const handleProductClick = (item) => {
    navigate(`/product/${slugifyProductName(item.name)}`, { state: { product: item } })
  }

  if (isLoading && !product) {
    return <main className="min-h-[55vh] bg-white px-6 py-20 text-center text-sm font-semibold text-slate-500">Loading product...</main>
  }

  if (!product) {
    return (
      <main className="min-h-screen bg-white text-slate-950">
        <section className="px-4 py-16 sm:px-6 lg:px-8 xl:px-10 2xl:px-14">
          <div className="rounded-[32px] border border-slate-200 bg-slate-50 px-8 py-14 text-center shadow-[0_18px_40px_rgba(15,23,42,0.05)]">
            <p className="text-[12px] font-semibold uppercase tracking-[0.22em] text-blue-600">Product Page</p>
            <h1 className="mt-4 text-[32px] font-bold tracking-[-0.04em] text-slate-950">Product details unavailable</h1>
            <p className="mt-3 text-[15px] text-slate-500">
              Product card lendhu open pannina full details inga show aagum.
            </p>
          </div>
        </section>
      </main>
    )
  }

  const categoryName = normalizeCategory(product.category || 'Electronics')
  const gallery = buildGallery({ ...product, category: categoryName })
  const activeImage = gallery[activeImageIndex] ?? gallery[0]
  const highlights = buildHighlights(product)
  const relatedProducts = (categoryCatalog[categoryName] ?? [])
    .filter((item) => item.name !== product.name)
    .slice(0, 5)
  const promoBanner = promoBanners.find((item) => item.category === categoryName || item.category === 'Content Creation') ?? promoBanners[0]

  return (
    <main className="min-h-screen bg-white text-slate-950">
      <section className="px-4 pt-0 pb-4 sm:px-6 lg:px-8 xl:px-10 2xl:px-14">
        <div className="grid gap-8 rounded-[32px] border border-slate-200 bg-white p-5 shadow-[0_18px_48px_rgba(15,23,42,0.06)] lg:sticky lg:top-[110px] lg:h-[calc(100vh-132px)] lg:grid-cols-2 lg:items-stretch lg:overflow-hidden lg:p-8">
          <div className="rounded-[28px] bg-[radial-gradient(circle_at_top,#eef4ff,transparent_52%),linear-gradient(180deg,#ffffff,#f8fbff)] p-5 lg:flex lg:h-full lg:flex-col">
            <div className="mb-4 flex items-center justify-between gap-3">
              <span className="rounded-full bg-slate-100 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-600">
                {categoryName}
              </span>
              {discountPercent ? (
                <span className="rounded-full bg-rose-50 px-3 py-1 text-[11px] font-bold text-rose-600">
                  {discountPercent}% OFF
                </span>
              ) : null}
            </div>

            <div className="flex min-h-[260px] flex-1 items-center justify-center rounded-[24px] bg-white/80 p-4 lg:min-h-[320px]">
              <img
                src={activeImage.image}
                alt={activeImage.caption}
                className="max-h-[220px] w-auto object-contain drop-shadow-[0_24px_34px_rgba(15,23,42,0.18)] lg:max-h-[270px]"
              />
            </div>

            <div className="mt-5 grid grid-cols-5 gap-3">
              {gallery.map((item, index) => (
                <button
                  key={`${item.image}-${index}`}
                  type="button"
                  onClick={() => setActiveImageIndex(index)}
                  className={`overflow-hidden rounded-[18px] border p-2 transition ${
                    index === activeImageIndex
                      ? 'border-blue-500 bg-blue-50 shadow-[0_10px_24px_rgba(37,99,235,0.14)]'
                      : 'border-slate-200 bg-white hover:border-blue-200'
                  }`}
                >
                  <img src={item.image} alt={item.caption} className="h-11 w-full object-contain" />
                </button>
              ))}
            </div>

            <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:hidden">
              <button
                type="button"
                onClick={handleAddToCart}
                className="inline-flex items-center justify-center gap-2 rounded-[16px] border border-slate-200 px-5 py-3 text-[14px] font-semibold text-slate-700 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-600"
              >
                <ShoppingCart className="h-4 w-4" />
                Add to Cart
              </button>
              <button
                type="button"
                onClick={handleBuyNow}
                className="rounded-[16px] bg-blue-600 px-5 py-3 text-[14px] font-semibold text-white shadow-[0_12px_24px_rgba(37,99,235,0.22)] transition hover:bg-blue-700"
              >
                Buy Now
              </button>
            </div>
          </div>

          <div className="flex flex-col justify-start rounded-[28px] border border-slate-200 bg-slate-50 p-6 lg:h-full lg:overflow-hidden lg:p-7">
            <p className="text-[12px] font-semibold uppercase tracking-[0.18em] text-blue-600">{categoryName}</p>
            <h1 className="mt-3 text-[30px] font-bold tracking-[-0.05em] text-slate-950 sm:text-[38px]">
              {product.name}
            </h1>
            <p className="mt-3 text-[15px] leading-7 text-slate-600">{product.spec}</p>
            <p className="mt-4 text-[14px] leading-7 text-slate-600">
              {promoBanner.subtitle}. This product page gives you a clean single-view layout with image on the left and
              full caption, description, pricing, and actions on the right.
            </p>

            <div className="mt-5 flex flex-wrap items-center gap-3 text-[14px] text-slate-500">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 text-amber-700">
                <Star className="h-4 w-4 fill-[#fbbf24] text-[#fbbf24]" />
                <span className="font-semibold text-slate-800">{product.rating}</span>
              </span>
              <span>{product.reviews} verified reviews</span>
            </div>

            <div className="mt-6 flex items-end gap-3">
              <span className="text-[30px] font-bold text-slate-950">{product.price}</span>
              {product.oldPrice ? <span className="pb-1 text-[16px] text-slate-400 line-through">{product.oldPrice}</span> : null}
            </div>

            <div className="mt-6 grid gap-3 rounded-[24px] border border-slate-200 bg-slate-50 p-5">
              <div className="flex items-center gap-3 text-[14px] text-slate-700">
                <Truck className="h-4 w-4 text-blue-600" />
                Free delivery available on eligible orders
              </div>
              <div className="flex items-center gap-3 text-[14px] text-slate-700">
                <ShieldCheck className="h-4 w-4 text-emerald-600" />
                Brand warranty and secure checkout support
              </div>
              <div className="flex items-center gap-3 text-[14px] text-slate-700">
                <Heart className="h-4 w-4 text-rose-500" />
                Wishlist and quick reorder friendly product page
              </div>
            </div>

            <div className="mt-7 rounded-[24px] border border-slate-200 bg-white p-5">
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-blue-600">Caption</p>
              <h2 className="mt-3 text-[22px] font-bold tracking-[-0.04em] text-slate-950">
                {promoBanner.title.replace('\n', ' ')}
              </h2>
              <p className="mt-3 text-[14px] leading-6 text-slate-600">{activeImage.caption}</p>
            </div>

            <div className="mt-7 flex-1 overflow-hidden">
              <h2 className="text-[18px] font-bold text-slate-950">Description</h2>
              <ul className="mt-4 space-y-3 text-[14px] leading-6 text-slate-600 lg:max-h-full lg:overflow-y-auto lg:pr-2">
                {highlights.map((item) => (
                  <li key={item} className="flex gap-3">
                    <span className="mt-2 h-2 w-2 rounded-full bg-blue-600" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-8 grid gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={handleAddToCart}
                className="inline-flex items-center justify-center gap-2 rounded-[16px] border border-slate-200 px-5 py-3 text-[14px] font-semibold text-slate-700 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-600"
              >
                <ShoppingCart className="h-4 w-4" />
                Add to Cart
              </button>
              <button
                type="button"
                onClick={handleBuyNow}
                className="rounded-[16px] bg-blue-600 px-5 py-3 text-[14px] font-semibold text-white shadow-[0_12px_24px_rgba(37,99,235,0.22)] transition hover:bg-blue-700"
              >
                Buy Now
              </button>
            </div>
          </div>
        </div>
      </section>

      <section className="px-4 pb-12 sm:px-6 lg:px-8 xl:px-10 2xl:px-14">
        <div className="rounded-[32px] border border-slate-200 bg-white p-5 shadow-[0_18px_48px_rgba(15,23,42,0.05)] lg:p-8">
          <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-[12px] font-semibold uppercase tracking-[0.22em] text-blue-600">More In Category</p>
              <h2 className="mt-2 text-[28px] font-bold tracking-[-0.05em] text-slate-950">
                Other products in {categoryName}
              </h2>
            </div>
            <p className="text-[14px] text-slate-500">Similar picks from the same category.</p>
          </div>

          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-5">
            {relatedProducts.map((item) => (
              <div
                key={item.name}
                onClick={() => handleProductClick(item)}
                className="cursor-pointer transition hover:scale-105"
              >
                <ProductCard product={item} />
              </div>
            ))}
          </div>
        </div>
      </section>
    </main>
  )
}
