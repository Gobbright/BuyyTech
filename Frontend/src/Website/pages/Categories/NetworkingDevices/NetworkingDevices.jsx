import { useNavigate } from 'react-router-dom'
import { ChevronLeft } from 'lucide-react'
import ProductCard from '../../Home/components/ProductCard'

const products = [
  { name: 'Wi-Fi 6 Router', spec: 'ASUS ROG Rapture GT-AXE16000', price: '$499.00', oldPrice: '$699.00', rating: '4.8', reviews: 187, image: '/home/laptop.png' },
  { name: 'Mesh Router System', spec: 'TP-Link Deco XE200', price: '$299.00', oldPrice: '$399.00', rating: '4.7', reviews: 156, image: '/home/tablet.png' },
  { name: 'Network Switch', spec: 'Gigabit 24-Port', price: '$299.00', oldPrice: '$399.00', rating: '4.9', reviews: 134, image: '/home/computer.png' },
  { name: 'Ethernet Cable', spec: 'Cat 8 100ft', price: '$29.00', oldPrice: '$49.00', rating: '4.5', reviews: 89, image: '/home/storage.png' },
  { name: 'PoE Injector', spec: '48V Gigabit', price: '$79.00', oldPrice: '$119.00', rating: '4.6', reviews: 76, image: '/home/computer1.png' },
  { name: 'WiFi 7 Router', spec: 'Next Gen Tri-band', price: '$799.00', oldPrice: '$999.00', rating: '4.9', reviews: 145, image: '/home/computer2.png' },
  { name: 'Network Cable', spec: 'Cat 6A Shielded', price: '$19.00', oldPrice: '$29.00', rating: '4.4', reviews: 98, image: '/home/laptop.png' },
  { name: 'Managed Switch', spec: 'Netgear 48-Port', price: '$599.00', oldPrice: '$799.00', rating: '4.7', reviews: 112, image: '/home/tablet.png' },
  { name: 'Access Point', spec: 'Ubiquiti UniFi 6', price: '$189.00', oldPrice: '$279.00', rating: '4.6', reviews: 124, image: '/home/computer.png' },
  { name: 'Modem', spec: 'NETGEAR Nighthawk', price: '$149.00', oldPrice: '$199.00', rating: '4.5', reviews: 89, image: '/home/storage.png' },
]

export default function NetworkingDevices() {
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
            Networking Devices
          </h1>
          <p className="mt-3 text-[14px] sm:text-[16px] text-slate-600">
            Routers, switches, and network equipment
          </p>
        </div>
      </div>

      <section className="py-12">
        <div className="w-full px-4 sm:px-6 lg:px-8 xl:px-10 2xl:px-14">
          <div className="mb-8">
            <h2 className="text-[28px] sm:text-[32px] font-bold text-slate-950 mb-2">
              All Networking Devices
            </h2>
            <p className="text-[14px] text-slate-600">
              Showing 10 products in networking devices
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
