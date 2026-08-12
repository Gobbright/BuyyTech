import { useNavigate } from 'react-router-dom'
import { ChevronLeft } from 'lucide-react'
import ProductCard from '../../Home/components/ProductCard'

const products = [
  { name: 'SSD 1TB NVMe', spec: 'Samsung 980 Pro', price: '$149.00', oldPrice: '$199.00', rating: '4.9', reviews: 203, image: '/home/storage.png' },
  { name: 'HDD 4TB External', spec: 'Seagate Backup', price: '$99.00', oldPrice: '$139.00', rating: '4.7', reviews: 167, image: '/home/computer.png' },
  { name: 'Portable SSD 2TB', spec: 'Samsung T7', price: '$249.00', oldPrice: '$349.00', rating: '4.8', reviews: 145, image: '/home/computer1.png' },
  { name: 'Memory Card 256GB', spec: 'Kingston Canvas', price: '$49.00', oldPrice: '$69.00', rating: '4.6', reviews: 98, image: '/home/computer2.png' },
  { name: 'NAS Storage 8TB', spec: 'Synology DS220+', price: '$599.00', oldPrice: '$799.00', rating: '4.8', reviews: 134, image: '/home/laptop.png' },
  { name: 'SSD 2TB NVMe', spec: 'WD Black SN850X', price: '$299.00', oldPrice: '$399.00', rating: '4.9', reviews: 156, image: '/home/tablet.png' },
  { name: 'HDD 8TB', spec: 'WD Red Pro', price: '$179.00', oldPrice: '$249.00', rating: '4.7', reviews: 89, image: '/home/storage.png' },
  { name: 'USB Flash Drive 256GB', spec: 'Kingston DataTraveler', price: '$59.00', oldPrice: '$89.00', rating: '4.5', reviews: 76, image: '/home/computer.png' },
  { name: 'SD Card 512GB', spec: 'SanDisk Extreme', price: '$89.00', oldPrice: '$129.00', rating: '4.6', reviews: 112, image: '/home/computer1.png' },
  { name: 'External HDD 2TB', spec: 'Seagate Expansion', price: '$69.00', oldPrice: '$99.00', rating: '4.4', reviews: 98, image: '/home/computer2.png' },
]

export default function StorageDevices() {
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
            Storage Devices
          </h1>
          <p className="mt-3 text-[14px] sm:text-[16px] text-slate-600">
            SSDs, HDDs, and memory solutions
          </p>
        </div>
      </div>

      <section className="py-12">
        <div className="w-full px-4 sm:px-6 lg:px-8 xl:px-10 2xl:px-14">
          <div className="mb-8">
            <h2 className="text-[28px] sm:text-[32px] font-bold text-slate-950 mb-2">
              All Storage Devices
            </h2>
            <p className="text-[14px] text-slate-600">
              Showing 10 products in storage devices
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
