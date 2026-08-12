import { useNavigate } from 'react-router-dom'
import { ChevronLeft } from 'lucide-react'
import ProductCard from '../../Home/components/ProductCard'

const products = [
  { name: 'IP Camera 4K', spec: 'Hikvision DS-2CD', price: '$199.00', oldPrice: '$299.00', rating: '4.8', reviews: 145, image: '/home/action-cam.png' },
  { name: 'DVR Security System', spec: '8-Channel 4MP', price: '$399.00', oldPrice: '$599.00', rating: '4.7', reviews: 123, image: '/home/computer.png' },
  { name: 'PTZ Camera', spec: '30x Optical Zoom', price: '$599.00', oldPrice: '$799.00', rating: '4.9', reviews: 98, image: '/home/computer1.png' },
  { name: 'Smart Doorbell Camera', spec: 'Ring Pro', price: '$249.00', oldPrice: '$349.00', rating: '4.6', reviews: 234, image: '/home/computer2.png' },
  { name: 'Thermal Camera', spec: 'FLIR A50', price: '$899.00', oldPrice: '$1,199.00', rating: '4.8', reviews: 67, image: '/home/laptop.png' },
  { name: 'Wireless Camera', spec: 'Arlo Ultra', price: '$349.00', oldPrice: '$499.00', rating: '4.5', reviews: 189, image: '/home/tablet.png' },
  { name: 'NVR System', spec: '16-Channel 8MP', price: '$799.00', oldPrice: '$999.00', rating: '4.7', reviews: 112, image: '/home/storage.png' },
  { name: 'License Plate Camera', spec: 'Dahua LPR', price: '$449.00', oldPrice: '$599.00', rating: '4.8', reviews: 76, image: '/home/computer.png' },
  { name: 'Smart Lock', spec: 'Yale Assure 2', price: '$249.00', oldPrice: '$349.00', rating: '4.6', reviews: 145, image: '/home/computer1.png' },
  { name: 'Motion Detector', spec: 'Wireless Sensor', price: '$79.00', oldPrice: '$119.00', rating: '4.4', reviews: 98, image: '/home/computer2.png' },
]

export default function CCTVSecuritySystems() {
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
            CCTV & Security Systems
          </h1>
          <p className="mt-3 text-[14px] sm:text-[16px] text-slate-600">
            Surveillance cameras and security systems
          </p>
        </div>
      </div>

      <section className="py-12">
        <div className="w-full px-4 sm:px-6 lg:px-8 xl:px-10 2xl:px-14">
          <div className="mb-8">
            <h2 className="text-[28px] sm:text-[32px] font-bold text-slate-950 mb-2">
              All CCTV & Security Systems
            </h2>
            <p className="text-[14px] text-slate-600">
              Showing 10 products in CCTV & security systems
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
