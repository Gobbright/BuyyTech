import { useParams, useNavigate } from 'react-router-dom'
import { ChevronLeft } from 'lucide-react'
import ProductCard from '../Home/components/ProductCard'
import { categories, laptopPicks, electronicPicks } from '../Home/data/homeData'

// Sample products for each category (10 products each)
const categoryProducts = {
  'computers': laptopPicks.concat([
    { name: 'Dell Desktop PC', spec: 'Intel i7, 16GB RAM', price: '$899.00', oldPrice: '$1,199.00', rating: '4.8', reviews: 95, image: '/home/computer.png' },
    { name: 'HP Desktop Pro', spec: 'Intel i9, 32GB RAM', price: '$1,299.00', oldPrice: '$1,699.00', rating: '4.9', reviews: 112, image: '/home/computer1.png' },
    { name: 'Lenovo IdeaCentre', spec: 'Ryzen 5, 8GB RAM', price: '$549.00', oldPrice: '$699.00', rating: '4.6', reviews: 78, image: '/home/computer2.png' },
    { name: 'ASUS Vivobook', spec: 'Ryzen 7, 16GB RAM', price: '$799.00', oldPrice: '$999.00', rating: '4.7', reviews: 89, image: '/home/laptop.png' },
    { name: 'Acer Aspire', spec: 'Intel i5, 8GB RAM', price: '$649.00', oldPrice: '$849.00', rating: '4.5', reviews: 65, image: '/home/tablet.png' },
  ]),
  'laptops': laptopPicks,
  'computer-components': [
    { name: 'RTX 4090 GPU', spec: '24GB GDDR6X', price: '$1,599.00', oldPrice: '$1,999.00', rating: '4.9', reviews: 234, image: '/home/computer1.png' },
    { name: 'AMD Ryzen 9', spec: '16-Core Processor', price: '$599.00', oldPrice: '$799.00', rating: '4.8', reviews: 156, image: '/home/computer.png' },
    ...electronicPicks.slice(0, 8)
  ],
  'laptop-computer-accessories': electronicPicks.concat([
    { name: 'Laptop Stand', spec: 'Aluminum Adjustable', price: '$49.00', oldPrice: '$79.00', rating: '4.7', reviews: 89, image: '/home/computer2.png' },
    { name: 'Cooling Pad', spec: '5 Fans RGB', price: '$59.00', oldPrice: '$89.00', rating: '4.6', reviews: 76, image: '/home/storage.png' },
    { name: 'USB Hub', spec: '7-Port USB 3.0', price: '$39.00', oldPrice: '$59.00', rating: '4.5', reviews: 92, image: '/home/laptop.png' },
    { name: 'HDMI Cable', spec: '4K@60Hz', price: '$19.00', oldPrice: '$29.00', rating: '4.4', reviews: 124, image: '/home/tablet.png' },
  ]),
  'storage-devices': electronicPicks.concat([
    { name: 'SSD 1TB NVMe', spec: 'Samsung 980 Pro', price: '$149.00', oldPrice: '$199.00', rating: '4.9', reviews: 203, image: '/home/storage.png' },
    { name: 'HDD 4TB External', spec: 'Seagate Backup', price: '$99.00', oldPrice: '$139.00', rating: '4.7', reviews: 167, image: '/home/computer.png' },
    { name: 'Portable SSD 2TB', spec: 'Samsung T7', price: '$249.00', oldPrice: '$349.00', rating: '4.8', reviews: 145, image: '/home/computer1.png' },
    { name: 'Memory Card 256GB', spec: 'Kingston Canvas', price: '$49.00', oldPrice: '$69.00', rating: '4.6', reviews: 98, image: '/home/computer2.png' },
  ]),
  'networking-devices': electronicPicks.concat([
    { name: 'Wi-Fi 6 Router', spec: 'ASUS ROG', price: '$299.00', oldPrice: '$399.00', rating: '4.8', reviews: 187, image: '/home/laptop.png' },
    { name: 'Mesh Router System', spec: 'TP-Link Deco', price: '$199.00', oldPrice: '$299.00', rating: '4.7', reviews: 156, image: '/home/tablet.png' },
    { name: 'Network Switch', spec: 'Gigabit 24-Port', price: '$299.00', oldPrice: '$399.00', rating: '4.9', reviews: 134, image: '/home/computer.png' },
    { name: 'Ethernet Cable', spec: 'Cat 8 100ft', price: '$29.00', oldPrice: '$49.00', rating: '4.5', reviews: 89, image: '/home/storage.png' },
  ]),
  'monitors-displays': electronicPicks.concat([
    { name: '4K Monitor 27"', spec: 'LG UltraFine', price: '$899.00', oldPrice: '$1,199.00', rating: '4.9', reviews: 156, image: '/home/tv.png' },
    { name: 'Gaming Monitor 144Hz', spec: 'ASUS ROG', price: '$599.00', oldPrice: '$799.00', rating: '4.8', reviews: 234, image: '/home/computer1.png' },
    { name: 'Curved Monitor 34"', spec: 'Dell Ultrawide', price: '$799.00', oldPrice: '$999.00', rating: '4.7', reviews: 145, image: '/home/computer2.png' },
    { name: 'Portable Monitor 15.6"', spec: 'ASUS ProArt', price: '$449.00', oldPrice: '$599.00', rating: '4.6', reviews: 98, image: '/home/laptop.png' },
  ]),
  'printers-scanners': electronicPicks.concat([
    { name: 'Laser Printer', spec: 'HP LaserJet Pro', price: '$299.00', oldPrice: '$399.00', rating: '4.8', reviews: 123, image: '/home/computer.png' },
    { name: 'Multifunction Printer', spec: 'Canon ImageRunner', price: '$599.00', oldPrice: '$799.00', rating: '4.7', reviews: 89, image: '/home/computer1.png' },
    { name: 'Photo Printer', spec: 'Epson SureColor', price: '$399.00', oldPrice: '$599.00', rating: '4.9', reviews: 76, image: '/home/computer2.png' },
    { name: 'Document Scanner', spec: 'Fujitsu ScanSnap', price: '$449.00', oldPrice: '$599.00', rating: '4.6', reviews: 112, image: '/home/tablet.png' },
  ]),
  'cctv-security-systems': electronicPicks.concat([
    { name: 'IP Camera 4K', spec: 'Hikvision DS-2CD', price: '$199.00', oldPrice: '$299.00', rating: '4.8', reviews: 145, image: '/home/action-cam.png' },
    { name: 'DVR Security System', spec: '8-Channel 4MP', price: '$399.00', oldPrice: '$599.00', rating: '4.7', reviews: 123, image: '/home/computer.png' },
    { name: 'PTZ Camera', spec: '30x Optical Zoom', price: '$599.00', oldPrice: '$799.00', rating: '4.9', reviews: 98, image: '/home/computer1.png' },
    { name: 'Smart Doorbell Camera', spec: 'Ring Pro', price: '$249.00', oldPrice: '$349.00', rating: '4.6', reviews: 234, image: '/home/computer2.png' },
  ]),
  'mobile-tablet-accessories': electronicPicks.concat([
    { name: 'Phone Case', spec: 'iPhone 15 Pro Max', price: '$29.00', oldPrice: '$49.00', rating: '4.7', reviews: 234, image: '/home/iphone.png' },
    { name: 'Screen Protector', spec: 'Tempered Glass', price: '$9.00', oldPrice: '$19.00', rating: '4.5', reviews: 456, image: '/home/tablet.png' },
    { name: 'Phone Charger', spec: '65W Fast Charge', price: '$39.00', oldPrice: '$59.00', rating: '4.8', reviews: 189, image: '/home/computer.png' },
    { name: 'Tablet Holder', spec: 'Adjustable Mount', price: '$19.00', oldPrice: '$29.00', rating: '4.6', reviews: 123, image: '/home/computer1.png' },
  ]),
  'audio-entertainment': electronicPicks.concat([
    { name: 'Wireless Headphones', spec: 'Sony WH-1000XM5', price: '$399.00', oldPrice: '$499.00', rating: '4.9', reviews: 456, image: '/home/playstation.png' },
    { name: 'Gaming Headset', spec: 'SteelSeries Arctis', price: '$199.00', oldPrice: '$299.00', rating: '4.8', reviews: 234, image: '/home/drone.png' },
    { name: 'Earbuds Pro', spec: 'Apple AirPods Max', price: '$549.00', oldPrice: '$699.00', rating: '4.7', reviews: 345, image: '/home/storage.png' },
    { name: 'Bluetooth Speaker', spec: 'JBL Charge 5', price: '$129.00', oldPrice: '$179.00', rating: '4.6', reviews: 289, image: '/home/tv.png' },
  ]),
}

export default function CategoryDetail() {
  const { categoryName } = useParams()
  const navigate = useNavigate()

  const category = categories.find(
    (c) => c.name.toLowerCase().replace(/\s+/g, '-') === categoryName
  )

  const products = categoryProducts[categoryName] || laptopPicks
  const displayProducts = products.slice(0, 10)

  if (!category) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-[32px] font-bold text-slate-950 mb-4">Category Not Found</h1>
          <button
            onClick={() => navigate('/')}
            className="bg-blue-600 text-white px-6 py-3 rounded-[16px] font-semibold hover:bg-blue-700 transition"
          >
            Back to Home
          </button>
        </div>
      </div>
    )
  }

  return (
    <main className="min-h-screen bg-white text-slate-950">
      {/* Header with Back Button */}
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
            {category.name}
          </h1>
          <p className="mt-3 text-[14px] sm:text-[16px] text-slate-600">
            Explore our collection of {category.name.toLowerCase()}
          </p>
        </div>
      </div>

      {/* Products Section */}
      <section className="py-12">
        <div className="w-full px-4 sm:px-6 lg:px-8 xl:px-10 2xl:px-14">
          <div className="mb-8">
            <h2 className="text-[28px] sm:text-[32px] font-bold text-slate-950 mb-2">
              All {category.name}
            </h2>
            <p className="text-[14px] text-slate-600">
              Showing 10 products in {category.name.toLowerCase()}
            </p>
          </div>

          {/* Products Grid */}
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-5">
            {displayProducts.map((product) => (
              <ProductCard key={product.name} product={product} />
            ))}
          </div>

          {/* Load More */}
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
