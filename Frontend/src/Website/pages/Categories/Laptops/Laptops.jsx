import { useNavigate } from 'react-router-dom'
import { ChevronLeft } from 'lucide-react'
import ProductCard from '../../Home/components/ProductCard'

const products = [
  { name: 'Apple MacBook Air M2', spec: '13.6-inch Liquid Retina', price: '$1,099.00', oldPrice: '$1,299.00', rating: '4.8', reviews: 128, image: '/home/laptop.png' },
  { name: 'Dell XPS 13 Plus', spec: '13.4-inch FHD+', price: '$1,199.00', oldPrice: '$1,499.00', rating: '4.7', reviews: 96, image: '/home/laptop.jpg' },
  { name: 'HP Spectre x360 14', spec: '2.8K OLED Touch', price: '$1,249.00', oldPrice: '$1,649.00', rating: '4.8', reviews: 85, image: '/home/tablet.png' },
  { name: 'Lenovo ThinkPad X1 Carbon', spec: '14" WUXGA Display', price: '$1,299.00', oldPrice: '$1,599.00', rating: '4.7', reviews: 112, image: '/home/computer2.png' },
  { name: 'Asus ZenBook 14 OLED', spec: '2.8K OLED Display', price: '$999.00', oldPrice: '$1,199.00', rating: '4.8', reviews: 78, image: '/home/computer1.png' },
  { name: 'MSI GE76 Raider', spec: 'RTX 4090, i9-13900HX', price: '$2,499.00', oldPrice: '$3,199.00', rating: '4.9', reviews: 134, image: '/home/computer.png' },
  { name: 'Razer Blade 15', spec: 'RTX 4080, i9-13900HX', price: '$2,299.00', oldPrice: '$2,999.00', rating: '4.8', reviews: 156, image: '/home/laptop.png' },
  { name: 'ASUS ROG Zephyrus', spec: 'RTX 4090, i9-13900HX', price: '$2,799.00', oldPrice: '$3,499.00', rating: '4.9', reviews: 145, image: '/home/tablet.png' },
  { name: 'Gigabyte Aorus 15', spec: 'RTX 4070 Ti, i7-13700H', price: '$1,799.00', oldPrice: '$2,299.00', rating: '4.7', reviews: 98, image: '/home/computer2.png' },
  { name: 'LG Gram 16"', spec: 'Ultra Lightweight Laptop', price: '$1,599.00', oldPrice: '$1,999.00', rating: '4.6', reviews: 89, image: '/home/computer1.png' },
]

export default function Laptops() {
  const navigate = useNavigate()

  return (
    <main className="min-h-screen bg-white text-slate-950">
      <div className="border-b border-slate-200">
        <div className="w-full px-4 sm:px-6 lg:px-8 xl:px-10 2xl:px-14 py-6">
          <button
            onClick={() => navigate('/')}
            className="flex items-center gap-2 text-blue-600 hover:text-blue-700 transition mb-4"
          >
            <ChevronLeft className="h-5 w-5" />
            Back to Home
          </button>
          <h1 className="text-[40px] sm:text-[48px] font-bold tracking-[-0.05em] text-slate-950">
            Laptops
          </h1>
          <p className="mt-3 text-[14px] sm:text-[16px] text-slate-600">
            Premium laptops for work and entertainment
          </p>
        </div>
      </div>

      <section className="py-12">
        <div className="w-full px-4 sm:px-6 lg:px-8 xl:px-10 2xl:px-14">
          <div className="mb-8">
            <h2 className="text-[28px] sm:text-[32px] font-bold text-slate-950 mb-2">
              All Laptops
            </h2>
            <p className="text-[14px] text-slate-600">
              Showing 10 products in laptops
            </p>
          </div>

          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-5">
            {products.map((product) => (
              <ProductCard key={product.name} product={product} />
            ))}
          </div>

          <div className="mt-12 text-center">
            <button
              type="button"
              className="bg-blue-600 text-white px-8 py-3 rounded-[18px] font-semibold hover:bg-blue-700 transition"
            >
              Load More Products
            </button>
          </div>
        </div>
      </section>
    </main>
  )
}
