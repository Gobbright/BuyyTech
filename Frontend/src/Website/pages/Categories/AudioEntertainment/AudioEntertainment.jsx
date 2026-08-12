import { useNavigate } from 'react-router-dom'
import { ChevronLeft } from 'lucide-react'
import ProductCard from '../../Home/components/ProductCard'

const products = [
  { name: 'Wireless Headphones', spec: 'Sony WH-1000XM5', price: '$399.00', oldPrice: '$499.00', rating: '4.9', reviews: 456, image: '/home/playstation.png' },
  { name: 'Gaming Headset', spec: 'SteelSeries Arctis', price: '$199.00', oldPrice: '$299.00', rating: '4.8', reviews: 234, image: '/home/drone.png' },
  { name: 'Earbuds Pro', spec: 'Apple AirPods Max', price: '$549.00', oldPrice: '$699.00', rating: '4.7', reviews: 345, image: '/home/storage.png' },
  { name: 'Bluetooth Speaker', spec: 'JBL Charge 5', price: '$129.00', oldPrice: '$179.00', rating: '4.6', reviews: 289, image: '/home/tv.png' },
  { name: 'Studio Headphones', spec: 'Beyerdynamic DT 990', price: '$199.00', oldPrice: '$299.00', rating: '4.8', reviews: 156, image: '/home/computer.png' },
  { name: 'Soundbar', spec: 'Samsung HW-Q950T', price: '$799.00', oldPrice: '$999.00', rating: '4.7', reviews: 145, image: '/home/computer1.png' },
  { name: 'Wireless Earbuds', spec: 'Samsung Galaxy Buds', price: '$149.00', oldPrice: '$199.00', rating: '4.5', reviews: 234, image: '/home/computer2.png' },
  { name: 'Portable Speaker', spec: 'UE Boom 3', price: '$99.00', oldPrice: '$149.00', rating: '4.6', reviews: 178, image: '/home/laptop.png' },
  { name: 'Microphone', spec: 'Blue Yeti USB', price: '$99.00', oldPrice: '$149.00', rating: '4.4', reviews: 167, image: '/home/tablet.png' },
  { name: 'Audio Interface', spec: 'Focusrite Scarlett', price: '$179.00', oldPrice: '$249.00', rating: '4.7', reviews: 89, image: '/home/storage.png' },
]

export default function AudioEntertainment() {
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
            Audio & Entertainment
          </h1>
          <p className="mt-3 text-[14px] sm:text-[16px] text-slate-600">
            Headphones, speakers and audio gear
          </p>
        </div>
      </div>

      <section className="py-12">
        <div className="w-full px-4 sm:px-6 lg:px-8 xl:px-10 2xl:px-14">
          <div className="mb-8">
            <h2 className="text-[28px] sm:text-[32px] font-bold text-slate-950 mb-2">
              All Audio & Entertainment
            </h2>
            <p className="text-[14px] text-slate-600">
              Showing 10 products in audio & entertainment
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
