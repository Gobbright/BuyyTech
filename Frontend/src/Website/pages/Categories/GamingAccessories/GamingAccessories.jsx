import { useNavigate } from 'react-router-dom'
import { ChevronLeft } from 'lucide-react'
import ProductCard from '../../Home/components/ProductCard'

const products = [
  { name: 'Gaming Mouse', spec: 'Razer DeathAdder V3', price: '$69.00', oldPrice: '$99.00', rating: '4.8', reviews: 234, image: '/home/computer.png' },
  { name: 'Mechanical Keyboard', spec: 'Corsair K70 RGB', price: '$199.00', oldPrice: '$299.00', rating: '4.9', reviews: 189, image: '/home/computer1.png' },
  { name: 'Gaming Mousepad', spec: 'SteelSeries QcK', price: '$29.00', oldPrice: '$49.00', rating: '4.7', reviews: 156, image: '/home/computer2.png' },
  { name: 'Gaming Chair', spec: 'Herman Miller', price: '$1,395.00', oldPrice: '$1,695.00', rating: '4.8', reviews: 234, image: '/home/laptop.png' },
  { name: 'Gaming Desk', spec: 'Secretlab Titan', price: '$699.00', oldPrice: '$899.00', rating: '4.7', reviews: 145, image: '/home/tablet.png' },
  { name: 'Controller', spec: 'Xbox Series X', price: '$69.00', oldPrice: '$99.00', rating: '4.6', reviews: 289, image: '/home/storage.png' },
  { name: 'Racing Wheel', spec: 'Logitech G Pro', price: '$399.00', oldPrice: '$599.00', rating: '4.8', reviews: 123, image: '/home/computer.png' },
  { name: 'VR Headset', spec: 'Meta Quest 3', price: '$499.00', oldPrice: '$699.00', rating: '4.7', reviews: 178, image: '/home/computer1.png' },
  { name: 'Gaming Laptop Stand', spec: 'Ergonomic Cooler', price: '$49.00', oldPrice: '$79.00', rating: '4.5', reviews: 98, image: '/home/computer2.png' },
  { name: 'Stream Deck', spec: 'Elgato 15 Keys', price: '$89.00', oldPrice: '$129.00', rating: '4.6', reviews: 112, image: '/home/laptop.png' },
]

export default function GamingAccessories() {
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
            Gaming Accessories
          </h1>
          <p className="mt-3 text-[14px] sm:text-[16px] text-slate-600">
            Gaming mice, keyboards and peripherals
          </p>
        </div>
      </div>

      <section className="py-12">
        <div className="w-full px-4 sm:px-6 lg:px-8 xl:px-10 2xl:px-14">
          <div className="mb-8">
            <h2 className="text-[28px] sm:text-[32px] font-bold text-slate-950 mb-2">
              All Gaming Accessories
            </h2>
            <p className="text-[14px] text-slate-600">
              Showing 10 products in gaming accessories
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
