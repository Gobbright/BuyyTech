import { useNavigate } from 'react-router-dom'
import { ChevronLeft } from 'lucide-react'
import ProductCard from '../../Home/components/ProductCard'

const products = [
  { name: 'Office Chair', spec: 'Ergonomic Mesh', price: '$249.00', oldPrice: '$349.00', rating: '4.7', reviews: 234, image: '/home/computer.png' },
  { name: 'Standing Desk', spec: 'Electric Adjustable', price: '$399.00', oldPrice: '$599.00', rating: '4.8', reviews: 189, image: '/home/computer1.png' },
  { name: 'Desk Lamp', spec: 'LED Dimmable', price: '$49.00', oldPrice: '$79.00', rating: '4.6', reviews: 145, image: '/home/computer2.png' },
  { name: 'Monitor Arm', spec: 'Single Monitor', price: '$59.00', oldPrice: '$89.00', rating: '4.5', reviews: 123, image: '/home/laptop.png' },
  { name: 'Cable Management', spec: 'Desk Organizer', price: '$29.00', oldPrice: '$49.00', rating: '4.4', reviews: 98, image: '/home/tablet.png' },
  { name: 'Keyboard Wrist Rest', spec: 'Memory Foam', price: '$24.00', oldPrice: '$39.00', rating: '4.5', reviews: 112, image: '/home/storage.png' },
  { name: 'Mouse Pad', spec: 'Large Extended', price: '$19.00', oldPrice: '$29.00', rating: '4.3', reviews: 234, image: '/home/computer.png' },
  { name: 'Document Holder', spec: 'Adjustable Steel', price: '$14.00', oldPrice: '$24.00', rating: '4.2', reviews: 76, image: '/home/computer1.png' },
  { name: 'Desk Organizer', spec: 'Multi-Compartment', price: '$34.00', oldPrice: '$54.00', rating: '4.4', reviews: 89, image: '/home/computer2.png' },
  { name: 'File Cabinet', spec: '4-Drawer Metal', price: '$199.00', oldPrice: '$299.00', rating: '4.6', reviews: 145, image: '/home/laptop.png' },
]

export default function OfficeEssentials() {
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
            Office & IT Essentials
          </h1>
          <p className="mt-3 text-[14px] sm:text-[16px] text-slate-600">
            Office supplies and IT equipment
          </p>
        </div>
      </div>

      <section className="py-12">
        <div className="w-full px-4 sm:px-6 lg:px-8 xl:px-10 2xl:px-14">
          <div className="mb-8">
            <h2 className="text-[28px] sm:text-[32px] font-bold text-slate-950 mb-2">
              All Office & IT Essentials
            </h2>
            <p className="text-[14px] text-slate-600">
              Showing 10 products in office & IT essentials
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
