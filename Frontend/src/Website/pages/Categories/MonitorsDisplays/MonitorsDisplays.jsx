import { useNavigate } from 'react-router-dom'
import { ChevronLeft } from 'lucide-react'
import ProductCard from '../../Home/components/ProductCard'

const products = [
  { name: '4K Monitor 27"', spec: 'LG UltraFine', price: '$899.00', oldPrice: '$1,199.00', rating: '4.9', reviews: 156, image: '/home/tv.png' },
  { name: 'Gaming Monitor 144Hz', spec: 'ASUS ROG Swift', price: '$599.00', oldPrice: '$799.00', rating: '4.8', reviews: 234, image: '/home/computer1.png' },
  { name: 'Curved Monitor 34"', spec: 'Dell Ultrawide', price: '$799.00', oldPrice: '$999.00', rating: '4.7', reviews: 145, image: '/home/computer2.png' },
  { name: 'Portable Monitor 15.6"', spec: 'ASUS ProArt', price: '$449.00', oldPrice: '$599.00', rating: '4.6', reviews: 98, image: '/home/laptop.png' },
  { name: '240Hz Gaming Monitor', spec: 'Acer Predator X27', price: '$699.00', oldPrice: '$899.00', rating: '4.8', reviews: 167, image: '/home/tablet.png' },
  { name: '1440p Monitor', spec: 'BenQ EW2880U', price: '$349.00', oldPrice: '$499.00', rating: '4.5', reviews: 89, image: '/home/computer.png' },
  { name: 'OLED Gaming Monitor', spec: '240Hz ASUS', price: '$999.00', oldPrice: '$1,299.00', rating: '4.9', reviews: 134, image: '/home/computer1.png' },
  { name: 'Professional Monitor', spec: 'Eizo ColorNavigator', price: '$1,299.00', oldPrice: '$1,699.00', rating: '4.7', reviews: 76, image: '/home/computer2.png' },
  { name: 'Ultrawide Monitor', spec: '3440x1440 LG', price: '$899.00', oldPrice: '$1,199.00', rating: '4.8', reviews: 112, image: '/home/laptop.png' },
  { name: 'Touch Screen Monitor', spec: '32" 4K', price: '$799.00', oldPrice: '$999.00', rating: '4.6', reviews: 89, image: '/home/tablet.png' },
]

export default function MonitorsDisplays() {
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
            Monitors & Displays
          </h1>
          <p className="mt-3 text-[14px] sm:text-[16px] text-slate-600">
            4K, gaming and professional displays
          </p>
        </div>
      </div>

      <section className="py-12">
        <div className="w-full px-4 sm:px-6 lg:px-8 xl:px-10 2xl:px-14">
          <div className="mb-8">
            <h2 className="text-[28px] sm:text-[32px] font-bold text-slate-950 mb-2">
              All Monitors & Displays
            </h2>
            <p className="text-[14px] text-slate-600">
              Showing 10 products in monitors & displays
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
