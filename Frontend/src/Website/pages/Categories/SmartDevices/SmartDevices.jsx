import { useNavigate } from 'react-router-dom'
import { ChevronLeft } from 'lucide-react'
import ProductCard from '../../Home/components/ProductCard'

const products = [
  { name: 'Smart Speaker', spec: 'Amazon Echo Max', price: '$99.00', oldPrice: '$149.00', rating: '4.7', reviews: 234, image: '/home/iphone.png' },
  { name: 'Smart Thermostat', spec: 'Nest Learning', price: '$249.00', oldPrice: '$349.00', rating: '4.8', reviews: 189, image: '/home/tablet.png' },
  { name: 'Smart Light Bulb', spec: 'Philips Hue', price: '$19.00', oldPrice: '$29.00', rating: '4.6', reviews: 456, image: '/home/computer.png' },
  { name: 'Smart Plug', spec: 'WiFi Outlet', price: '$14.00', oldPrice: '$24.00', rating: '4.5', reviews: 234, image: '/home/computer1.png' },
  { name: 'Robot Vacuum', spec: 'iRobot Roomba', price: '$599.00', oldPrice: '$799.00', rating: '4.7', reviews: 289, image: '/home/computer2.png' },
  { name: 'Smart Lock', spec: 'August Smart', price: '$299.00', oldPrice: '$399.00', rating: '4.6', reviews: 145, image: '/home/laptop.png' },
  { name: 'Smart Doorbell', spec: 'Ring Video', price: '$99.00', oldPrice: '$149.00', rating: '4.5', reviews: 178, image: '/home/tablet.png' },
  { name: 'Smart Display', spec: 'Echo Show 15', price: '$249.00', oldPrice: '$349.00', rating: '4.7', reviews: 123, image: '/home/storage.png' },
  { name: 'Smart Garage Door', spec: 'Meross Opener', price: '$149.00', oldPrice: '$199.00', rating: '4.6', reviews: 98, image: '/home/computer.png' },
  { name: 'Smart Sprinkler', spec: 'Rachio 3', price: '$199.00', oldPrice: '$299.00', rating: '4.5', reviews: 89, image: '/home/computer1.png' },
]

export default function SmartDevices() {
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
            Smart Devices
          </h1>
          <p className="mt-3 text-[14px] sm:text-[16px] text-slate-600">
            Smart home devices and IoT gadgets
          </p>
        </div>
      </div>

      <section className="py-12">
        <div className="w-full px-4 sm:px-6 lg:px-8 xl:px-10 2xl:px-14">
          <div className="mb-8">
            <h2 className="text-[28px] sm:text-[32px] font-bold text-slate-950 mb-2">
              All Smart Devices
            </h2>
            <p className="text-[14px] text-slate-600">
              Showing 10 products in smart devices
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
