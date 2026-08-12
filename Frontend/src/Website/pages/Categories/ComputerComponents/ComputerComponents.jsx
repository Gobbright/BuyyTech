import { useNavigate } from 'react-router-dom'
import { ChevronLeft } from 'lucide-react'
import ProductCard from '../../Home/components/ProductCard'

const products = [
  { name: 'RTX 4090 GPU', spec: '24GB GDDR6X', price: '$1,599.00', oldPrice: '$1,999.00', rating: '4.9', reviews: 234, image: '/home/computer1.png' },
  { name: 'AMD Ryzen 9 7950X', spec: '16-Core Processor', price: '$599.00', oldPrice: '$799.00', rating: '4.8', reviews: 156, image: '/home/computer.png' },
  { name: 'Intel Core i9-13900K', spec: '24-Core Processor', price: '$549.00', oldPrice: '$699.00', rating: '4.8', reviews: 145, image: '/home/computer2.png' },
  { name: 'RTX 4080 GPU', spec: '16GB GDDR6X', price: '$1,199.00', oldPrice: '$1,499.00', rating: '4.8', reviews: 178, image: '/home/tablet.png' },
  { name: 'DDR5 32GB RAM Kit', spec: '6000MHz', price: '$299.00', oldPrice: '$399.00', rating: '4.7', reviews: 89, image: '/home/computer1.png' },
  { name: 'RTX 4070 Ti GPU', spec: '12GB GDDR6X', price: '$799.00', oldPrice: '$999.00', rating: '4.7', reviews: 124, image: '/home/computer.png' },
  { name: 'AMD Ryzen 7 7700X', spec: '8-Core Processor', price: '$299.00', oldPrice: '$399.00', rating: '4.6', reviews: 92, image: '/home/computer2.png' },
  { name: 'RTX 4060 Ti GPU', spec: '8GB GDDR6', price: '$499.00', oldPrice: '$599.00', rating: '4.5', reviews: 76, image: '/home/laptop.png' },
  { name: 'DDR5 16GB RAM', spec: '5600MHz', price: '$149.00', oldPrice: '$199.00', rating: '4.6', reviews: 134, image: '/home/tablet.png' },
  { name: 'M.2 SSD 2TB', spec: 'NVMe Gen4', price: '$179.00', oldPrice: '$249.00', rating: '4.7', reviews: 167, image: '/home/computer1.png' },
]

export default function ComputerComponents() {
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
            Computer Components
          </h1>
          <p className="mt-3 text-[14px] sm:text-[16px] text-slate-600">
            CPUs, GPUs, RAM and other components
          </p>
        </div>
      </div>

      <section className="py-12">
        <div className="w-full px-4 sm:px-6 lg:px-8 xl:px-10 2xl:px-14">
          <div className="mb-8">
            <h2 className="text-[28px] sm:text-[32px] font-bold text-slate-950 mb-2">
              All Computer Components
            </h2>
            <p className="text-[14px] text-slate-600">
              Showing 10 products in computer components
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
