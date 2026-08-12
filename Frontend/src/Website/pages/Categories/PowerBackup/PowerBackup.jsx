import { useNavigate } from 'react-router-dom'
import { ChevronLeft } from 'lucide-react'
import ProductCard from '../../Home/components/ProductCard'

const products = [
  { name: 'UPS System', spec: '10kVA 3-Phase', price: '$3,999.00', oldPrice: '$5,199.00', rating: '4.8', reviews: 89, image: '/home/computer2.png' },
  { name: 'Power Bank', spec: '20000mAh Fast Charge', price: '$29.00', oldPrice: '$49.00', rating: '4.7', reviews: 456, image: '/home/laptop.png' },
  { name: 'Portable Power Station', spec: 'Jackery 1000', price: '$999.00', oldPrice: '$1,299.00', rating: '4.8', reviews: 178, image: '/home/tablet.png' },
  { name: 'Solar Panel', spec: '100W Foldable', price: '$299.00', oldPrice: '$399.00', rating: '4.6', reviews: 134, image: '/home/storage.png' },
  { name: 'Battery Backup', spec: '2kWh Home', price: '$6,995.00', oldPrice: '$9,195.00', rating: '4.9', reviews: 67, image: '/home/computer.png' },
  { name: 'Power Strip', spec: 'Surge Protector 6 Outlet', price: '$19.00', oldPrice: '$29.00', rating: '4.5', reviews: 234, image: '/home/computer1.png' },
  { name: 'USB Power Hub', spec: '65W 4-Port', price: '$39.00', oldPrice: '$59.00', rating: '4.6', reviews: 145, image: '/home/computer2.png' },
  { name: 'Car Power Inverter', spec: '2000W 12V', price: '$149.00', oldPrice: '$199.00', rating: '4.4', reviews: 98, image: '/home/laptop.png' },
  { name: 'Smart Power Strip', spec: 'WiFi Enabled', price: '$49.00', oldPrice: '$79.00', rating: '4.5', reviews: 112, image: '/home/tablet.png' },
  { name: 'Wireless Charging Station', spec: 'Multi-Device', price: '$79.00', oldPrice: '$119.00', rating: '4.7', reviews: 89, image: '/home/storage.png' },
]

export default function PowerBackup() {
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
            Power & Backup
          </h1>
          <p className="mt-3 text-[14px] sm:text-[16px] text-slate-600">
            UPS, power banks and backup solutions
          </p>
        </div>
      </div>

      <section className="py-12">
        <div className="w-full px-4 sm:px-6 lg:px-8 xl:px-10 2xl:px-14">
          <div className="mb-8">
            <h2 className="text-[28px] sm:text-[32px] font-bold text-slate-950 mb-2">
              All Power & Backup
            </h2>
            <p className="text-[14px] text-slate-600">
              Showing 10 products in power & backup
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
