import { useNavigate } from 'react-router-dom'
import { ChevronLeft } from 'lucide-react'
import ProductCard from '../../Home/components/ProductCard'

const products = [
  { name: 'Phone Case', spec: 'iPhone 15 Pro Max', price: '$29.00', oldPrice: '$49.00', rating: '4.7', reviews: 234, image: '/home/iphone.png' },
  { name: 'Screen Protector', spec: 'Tempered Glass', price: '$9.00', oldPrice: '$19.00', rating: '4.5', reviews: 456, image: '/home/tablet.png' },
  { name: 'Phone Charger', spec: '65W Fast Charge', price: '$39.00', oldPrice: '$59.00', rating: '4.8', reviews: 189, image: '/home/computer.png' },
  { name: 'Tablet Holder', spec: 'Adjustable Mount', price: '$19.00', oldPrice: '$29.00', rating: '4.6', reviews: 123, image: '/home/computer1.png' },
  { name: 'Wireless Charging Pad', spec: '15W Qi Charger', price: '$29.00', oldPrice: '$49.00', rating: '4.7', reviews: 167, image: '/home/computer2.png' },
  { name: 'Phone Stand', spec: 'Desktop Holder', price: '$14.00', oldPrice: '$24.00', rating: '4.4', reviews: 89, image: '/home/laptop.png' },
  { name: 'Cable Organizer', spec: 'Silicone Manager', price: '$12.00', oldPrice: '$19.00', rating: '4.5', reviews: 76, image: '/home/tablet.png' },
  { name: 'Pop Socket', spec: 'Expandable Grip', price: '$8.00', oldPrice: '$14.00', rating: '4.3', reviews: 234, image: '/home/storage.png' },
  { name: 'Phone Ring Light', spec: 'LED Selfie Ring', price: '$49.00', oldPrice: '$79.00', rating: '4.6', reviews: 145, image: '/home/computer.png' },
  { name: 'MagSafe Wallet', spec: 'Magnetic Card Holder', price: '$24.00', oldPrice: '$39.00', rating: '4.5', reviews: 112, image: '/home/computer1.png' },
]

export default function MobileTabletAccessories() {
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
            Mobile & Tablet Accessories
          </h1>
          <p className="mt-3 text-[14px] sm:text-[16px] text-slate-600">
            Cases, chargers, and mobile accessories
          </p>
        </div>
      </div>

      <section className="py-12">
        <div className="w-full px-4 sm:px-6 lg:px-8 xl:px-10 2xl:px-14">
          <div className="mb-8">
            <h2 className="text-[28px] sm:text-[32px] font-bold text-slate-950 mb-2">
              All Mobile & Tablet Accessories
            </h2>
            <p className="text-[14px] text-slate-600">
              Showing 10 products in mobile & tablet accessories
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
