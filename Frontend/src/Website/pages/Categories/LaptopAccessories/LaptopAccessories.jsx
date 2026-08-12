import { useNavigate } from 'react-router-dom'
import { ChevronLeft } from 'lucide-react'
import ProductCard from '../../Home/components/ProductCard'

const products = [
  { name: 'Laptop Stand', spec: 'Aluminum Adjustable', price: '$49.00', oldPrice: '$79.00', rating: '4.7', reviews: 89, image: '/home/computer2.png' },
  { name: 'Cooling Pad', spec: '5 Fans RGB', price: '$59.00', oldPrice: '$89.00', rating: '4.6', reviews: 76, image: '/home/storage.png' },
  { name: 'USB Hub', spec: '7-Port USB 3.0', price: '$39.00', oldPrice: '$59.00', rating: '4.5', reviews: 92, image: '/home/laptop.png' },
  { name: 'HDMI Cable', spec: '4K@60Hz', price: '$19.00', oldPrice: '$29.00', rating: '4.4', reviews: 124, image: '/home/tablet.png' },
  { name: 'Laptop Sleeve', spec: 'Neoprene 15.6"', price: '$29.00', oldPrice: '$39.00', rating: '4.6', reviews: 156, image: '/home/computer.png' },
  { name: 'USB-C Hub', spec: '8-in-1 Multiport', price: '$59.00', oldPrice: '$89.00', rating: '4.7', reviews: 145, image: '/home/computer1.png' },
  { name: 'Laptop Backpack', spec: 'Water-resistant', price: '$79.00', oldPrice: '$119.00', rating: '4.8', reviews: 178, image: '/home/computer2.png' },
  { name: 'Wireless Mouse', spec: '2.4GHz Ergonomic', price: '$29.00', oldPrice: '$49.00', rating: '4.5', reviews: 89, image: '/home/laptop.png' },
  { name: 'Mechanical Keyboard', spec: 'RGB Backlit', price: '$129.00', oldPrice: '$179.00', rating: '4.7', reviews: 134, image: '/home/tablet.png' },
  { name: 'External SSD', spec: '1TB Portable', price: '$99.00', oldPrice: '$149.00', rating: '4.6', reviews: 112, image: '/home/storage.png' },
]

export default function LaptopAccessories() {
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
            Laptop & Computer Accessories
          </h1>
          <p className="mt-3 text-[14px] sm:text-[16px] text-slate-600">
            Stands, cases, chargers and more
          </p>
        </div>
      </div>

      <section className="py-12">
        <div className="w-full px-4 sm:px-6 lg:px-8 xl:px-10 2xl:px-14">
          <div className="mb-8">
            <h2 className="text-[28px] sm:text-[32px] font-bold text-slate-950 mb-2">
              All Laptop & Computer Accessories
            </h2>
            <p className="text-[14px] text-slate-600">
              Showing 10 products in laptop & computer accessories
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
