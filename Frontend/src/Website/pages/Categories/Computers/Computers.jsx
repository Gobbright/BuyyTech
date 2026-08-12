import { useNavigate } from 'react-router-dom'
import { ChevronLeft } from 'lucide-react'
import ProductCard from '../../Home/components/ProductCard'

const products = [
  { name: 'Dell Desktop PC', spec: 'Intel i7, 16GB RAM', price: '$899.00', oldPrice: '$1,199.00', rating: '4.8', reviews: 95, image: '/home/computer.png' },
  { name: 'HP Desktop Pro', spec: 'Intel i9, 32GB RAM', price: '$1,299.00', oldPrice: '$1,699.00', rating: '4.9', reviews: 112, image: '/home/computer1.png' },
  { name: 'Lenovo IdeaCentre', spec: 'Ryzen 5, 8GB RAM', price: '$549.00', oldPrice: '$699.00', rating: '4.6', reviews: 78, image: '/home/computer2.png' },
  { name: 'ASUS VivoPC', spec: 'Ryzen 7, 16GB RAM', price: '$799.00', oldPrice: '$999.00', rating: '4.7', reviews: 89, image: '/home/laptop.png' },
  { name: 'Acer Aspire M', spec: 'Intel i5, 8GB RAM', price: '$649.00', oldPrice: '$849.00', rating: '4.5', reviews: 65, image: '/home/tablet.png' },
  { name: 'Apple Mac Mini', spec: 'M2 Chip, 8GB RAM', price: '$699.00', oldPrice: '$899.00', rating: '4.9', reviews: 145, image: '/home/computer.png' },
  { name: 'Corsair One', spec: 'Liquid Cooled PC', price: '$2,499.00', oldPrice: '$3,199.00', rating: '4.8', reviews: 78, image: '/home/computer1.png' },
  { name: 'MSI Trident X', spec: 'RTX 4080, i9-13900K', price: '$3,999.00', oldPrice: '$4,999.00', rating: '4.9', reviews: 102, image: '/home/computer2.png' },
  { name: 'Alienware Aurora', spec: 'RTX 4090, i9 13900K', price: '$4,499.00', oldPrice: '$5,799.00', rating: '4.9', reviews: 156, image: '/home/laptop.png' },
  { name: 'Thermaltake Tower', spec: 'i7-13700K, RTX 4080', price: '$2,899.00', oldPrice: '$3,699.00', rating: '4.7', reviews: 89, image: '/home/tablet.png' },
]

export default function Computers() {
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
            Computers
          </h1>
          <p className="mt-3 text-[14px] sm:text-[16px] text-slate-600">
            Desktop computers for every need
          </p>
        </div>
      </div>

      <section className="py-12">
        <div className="w-full px-4 sm:px-6 lg:px-8 xl:px-10 2xl:px-14">
          <div className="mb-8">
            <h2 className="text-[28px] sm:text-[32px] font-bold text-slate-950 mb-2">
              All Computers
            </h2>
            <p className="text-[14px] text-slate-600">
              Showing 10 products in computers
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
