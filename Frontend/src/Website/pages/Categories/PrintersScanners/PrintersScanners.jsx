import { useNavigate } from 'react-router-dom'
import { ChevronLeft } from 'lucide-react'
import ProductCard from '../../Home/components/ProductCard'

const products = [
  { name: 'Laser Printer', spec: 'HP LaserJet Pro', price: '$299.00', oldPrice: '$399.00', rating: '4.8', reviews: 123, image: '/home/computer.png' },
  { name: 'Multifunction Printer', spec: 'Canon ImageRunner', price: '$599.00', oldPrice: '$799.00', rating: '4.7', reviews: 89, image: '/home/computer1.png' },
  { name: 'Photo Printer', spec: 'Epson SureColor', price: '$399.00', oldPrice: '$599.00', rating: '4.9', reviews: 76, image: '/home/computer2.png' },
  { name: 'Document Scanner', spec: 'Fujitsu ScanSnap', price: '$449.00', oldPrice: '$599.00', rating: '4.6', reviews: 112, image: '/home/tablet.png' },
  { name: '3D Printer', spec: 'Prusa i3 MK4S', price: '$699.00', oldPrice: '$899.00', rating: '4.8', reviews: 98, image: '/home/laptop.png' },
  { name: 'Inkjet Printer', spec: 'Canon PIXMA', price: '$199.00', oldPrice: '$299.00', rating: '4.5', reviews: 134, image: '/home/storage.png' },
  { name: 'Label Printer', spec: 'Zebra LP2844', price: '$349.00', oldPrice: '$499.00', rating: '4.6', reviews: 87, image: '/home/computer.png' },
  { name: 'Portable Scanner', spec: 'Epson WorkForce', price: '$179.00', oldPrice: '$279.00', rating: '4.4', reviews: 76, image: '/home/computer1.png' },
  { name: 'Drum Scanner', spec: 'Microtek ScanMaker', price: '$1,999.00', oldPrice: '$2,599.00', rating: '4.9', reviews: 45, image: '/home/computer2.png' },
  { name: 'Network Printer', spec: 'Brother HL-L8360CDW', price: '$499.00', oldPrice: '$699.00', rating: '4.7', reviews: 102, image: '/home/tablet.png' },
]

export default function PrintersScanners() {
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
            Printers & Scanners
          </h1>
          <p className="mt-3 text-[14px] sm:text-[16px] text-slate-600">
            Laser, inkjet and document scanners
          </p>
        </div>
      </div>

      <section className="py-12">
        <div className="w-full px-4 sm:px-6 lg:px-8 xl:px-10 2xl:px-14">
          <div className="mb-8">
            <h2 className="text-[28px] sm:text-[32px] font-bold text-slate-950 mb-2">
              All Printers & Scanners
            </h2>
            <p className="text-[14px] text-slate-600">
              Showing 10 products in printers & scanners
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
