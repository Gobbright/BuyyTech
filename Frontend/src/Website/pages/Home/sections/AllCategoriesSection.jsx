import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import {
  FaBoxArchive,
  FaDisplay,
  FaHardDrive,
  FaLaptop,
  FaMicrochip,
  FaNetworkWired,
  FaShieldHalved,
} from 'react-icons/fa6'
import { HiMiniSquares2X2 } from 'react-icons/hi2'

const categorySections = [
  {
    slug: 'all',
    name: 'All',
    icon: HiMiniSquares2X2,
    accent: 'from-blue-500 to-cyan-400',
    iconClassName: 'text-blue-600',
  },
  {
    slug: 'computers',
    name: 'Computers',
    icon: FaDisplay,
    accent: 'from-sky-500 to-blue-500',
    iconClassName: 'text-sky-600',
    products: [
      { name: 'Dell Desktop PC', spec: 'Intel i7, 16GB RAM', price: '$899.00', oldPrice: '$1,199.00', rating: '4.8', reviews: 95, image: '/home/computer.png' },
      { name: 'HP Desktop Pro', spec: 'Intel i9, 32GB RAM', price: '$1,299.00', oldPrice: '$1,699.00', rating: '4.9', reviews: 112, image: '/home/computer1.png' },
      { name: 'Lenovo IdeaCentre', spec: 'Ryzen 5, 8GB RAM', price: '$549.00', oldPrice: '$699.00', rating: '4.6', reviews: 78, image: '/home/computer2.png' },
      { name: 'Apple Mac Mini', spec: 'M2 Chip, 8GB RAM', price: '$699.00', oldPrice: '$899.00', rating: '4.9', reviews: 145, image: '/home/computer.png' },
      { name: 'Corsair One', spec: 'Liquid Cooled PC', price: '$2,499.00', oldPrice: '$3,199.00', rating: '4.8', reviews: 78, image: '/home/computer1.png' },
    ],
  },
  {
    slug: 'laptops',
    name: 'Laptops',
    icon: FaLaptop,
    accent: 'from-violet-500 to-fuchsia-400',
    iconClassName: 'text-violet-600',
    products: [
      { name: 'Apple MacBook Air M2', spec: '13.6-inch Liquid Retina', price: '$1,099.00', oldPrice: '$1,299.00', rating: '4.8', reviews: 128, image: '/home/laptop.png' },
      { name: 'Dell XPS 13 Plus', spec: '13.4-inch FHD+', price: '$1,199.00', oldPrice: '$1,499.00', rating: '4.7', reviews: 96, image: '/home/laptop.jpg' },
      { name: 'HP Spectre x360 14', spec: '2.8K OLED Touch', price: '$1,249.00', oldPrice: '$1,649.00', rating: '4.8', reviews: 85, image: '/home/tablet.png' },
      { name: 'Lenovo ThinkPad X1 Carbon', spec: '14-inch WUXGA Display', price: '$1,299.00', oldPrice: '$1,599.00', rating: '4.7', reviews: 112, image: '/home/computer2.png' },
      { name: 'Asus ZenBook 14 OLED', spec: '2.8K OLED Display', price: '$999.00', oldPrice: '$1,199.00', rating: '4.8', reviews: 78, image: '/home/computer1.png' },
    ],
  },
  {
    slug: 'computer-components',
    name: 'Components',
    icon: FaMicrochip,
    accent: 'from-emerald-500 to-teal-400',
    iconClassName: 'text-emerald-600',
    products: [
      { name: 'RTX 4090 GPU', spec: '24GB GDDR6X', price: '$1,599.00', oldPrice: '$1,999.00', rating: '4.9', reviews: 234, image: '/home/computer1.png' },
      { name: 'AMD Ryzen 9 7950X', spec: '16-Core Processor', price: '$599.00', oldPrice: '$799.00', rating: '4.8', reviews: 156, image: '/home/computer.png' },
      { name: 'Intel Core i9-13900K', spec: '24-Core Processor', price: '$549.00', oldPrice: '$699.00', rating: '4.8', reviews: 145, image: '/home/computer2.png' },
      { name: 'DDR5 32GB RAM Kit', spec: '6000MHz', price: '$299.00', oldPrice: '$399.00', rating: '4.7', reviews: 89, image: '/home/computer1.png' },
      { name: 'M.2 SSD 2TB', spec: 'NVMe Gen4', price: '$179.00', oldPrice: '$249.00', rating: '4.7', reviews: 167, image: '/home/computer1.png' },
    ],
  },
  {
    slug: 'storage-devices',
    name: 'Storage',
    icon: FaHardDrive,
    accent: 'from-pink-500 to-rose-400',
    iconClassName: 'text-pink-600',
    products: [
      { name: 'SSD 1TB NVMe', spec: 'Samsung 980 Pro', price: '$149.00', oldPrice: '$199.00', rating: '4.9', reviews: 203, image: '/home/storage.png' },
      { name: 'Portable SSD 2TB', spec: 'Samsung T7', price: '$249.00', oldPrice: '$349.00', rating: '4.8', reviews: 145, image: '/home/computer1.png' },
      { name: 'NAS Storage 8TB', spec: 'Synology DS220+', price: '$599.00', oldPrice: '$799.00', rating: '4.8', reviews: 134, image: '/home/laptop.png' },
      { name: 'SD Card 512GB', spec: 'SanDisk Extreme', price: '$89.00', oldPrice: '$129.00', rating: '4.6', reviews: 112, image: '/home/computer1.png' },
      { name: 'External HDD 2TB', spec: 'Seagate Expansion', price: '$69.00', oldPrice: '$99.00', rating: '4.4', reviews: 98, image: '/home/computer2.png' },
    ],
  },
  {
    slug: 'networking-devices',
    name: 'Networking',
    icon: FaNetworkWired,
    accent: 'from-cyan-500 to-sky-400',
    iconClassName: 'text-cyan-600',
    products: [
      { name: 'Wi-Fi 6 Router', spec: 'ASUS ROG Rapture GT-AXE16000', price: '$499.00', oldPrice: '$699.00', rating: '4.8', reviews: 187, image: '/home/laptop.png' },
      { name: 'Mesh Router System', spec: 'TP-Link Deco XE200', price: '$299.00', oldPrice: '$399.00', rating: '4.7', reviews: 156, image: '/home/tablet.png' },
      { name: 'Network Switch', spec: 'Gigabit 24-Port', price: '$299.00', oldPrice: '$399.00', rating: '4.9', reviews: 134, image: '/home/computer.png' },
      { name: 'Access Point', spec: 'Ubiquiti UniFi 6', price: '$189.00', oldPrice: '$279.00', rating: '4.6', reviews: 124, image: '/home/computer.png' },
      { name: 'Modem', spec: 'NETGEAR Nighthawk', price: '$149.00', oldPrice: '$199.00', rating: '4.5', reviews: 89, image: '/home/storage.png' },
    ],
  },
  {
    slug: 'cctv-security-systems',
    name: 'Security',
    icon: FaShieldHalved,
    accent: 'from-indigo-500 to-blue-400',
    iconClassName: 'text-indigo-600',
    products: [
      { name: 'IP Camera 4K', spec: 'Hikvision DS-2CD', price: '$199.00', oldPrice: '$299.00', rating: '4.8', reviews: 145, image: '/home/action-cam.png' },
      { name: 'DVR Security System', spec: '8-Channel 4MP', price: '$399.00', oldPrice: '$599.00', rating: '4.7', reviews: 123, image: '/home/computer.png' },
      { name: 'Smart Doorbell Camera', spec: 'Ring Pro', price: '$249.00', oldPrice: '$349.00', rating: '4.6', reviews: 234, image: '/home/computer2.png' },
      { name: 'Smart Lock', spec: 'Yale Assure 2', price: '$249.00', oldPrice: '$349.00', rating: '4.6', reviews: 145, image: '/home/computer1.png' },
      { name: 'Motion Detector', spec: 'Wireless Sensor', price: '$79.00', oldPrice: '$119.00', rating: '4.4', reviews: 98, image: '/home/computer2.png' },
    ],
  },
  {
    slug: 'office-essentials',
    name: 'Office',
    icon: FaBoxArchive,
    accent: 'from-amber-500 to-orange-400',
    iconClassName: 'text-amber-600',
    products: [
      { name: 'Office Chair', spec: 'Ergonomic Mesh', price: '$249.00', oldPrice: '$349.00', rating: '4.7', reviews: 234, image: '/home/computer.png' },
      { name: 'Standing Desk', spec: 'Electric Adjustable', price: '$399.00', oldPrice: '$599.00', rating: '4.8', reviews: 189, image: '/home/computer1.png' },
      { name: 'Desk Lamp', spec: 'LED Dimmable', price: '$49.00', oldPrice: '$79.00', rating: '4.6', reviews: 145, image: '/home/computer2.png' },
      { name: 'Monitor Arm', spec: 'Single Monitor', price: '$59.00', oldPrice: '$89.00', rating: '4.5', reviews: 123, image: '/home/laptop.png' },
      { name: 'Cable Management', spec: 'Desk Organizer', price: '$29.00', oldPrice: '$49.00', rating: '4.4', reviews: 98, image: '/home/tablet.png' },
    ],
  },
]

export default function AllCategoriesSection() {
  return (
    <section className="bg-transparent py-12">
      <div className="w-full px-4 sm:px-6 lg:px-8 xl:px-10 2xl:px-14">
        <div className="mb-8 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-[12px] font-semibold uppercase tracking-[0.28em] text-blue-600">Shop by Category</p>
            <h2 className="mt-2 text-[24px] font-bold tracking-[-0.04em] text-slate-950 sm:text-[28px]">
              Pick a category and go directly
            </h2>
            <p className="mt-3 max-w-[700px] text-[13px] text-slate-600 sm:text-[14px]">
              Category click pannina antha category page direct-a open aagum. All option use pannina full shop page-ku poga mudiyum.
            </p>
          </div>

          <Link
            to="/shop"
            className="inline-flex items-center gap-2 self-start rounded-full border border-blue-200 bg-white px-4 py-2 text-[13px] font-semibold text-blue-600 transition hover:border-blue-300 hover:bg-blue-50"
          >
            Browse All Products
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="rounded-[28px] border border-white/30 bg-white/10 p-3 shadow-[0_20px_60px_rgba(15,23,42,0.06)] backdrop-blur-sm">
          <div className="overflow-x-auto overflow-y-hidden [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            <div className="flex min-w-max gap-3 pb-1">
              {categorySections.map((category) => {
                const Icon = category.icon
                const targetPath = category.slug === 'all' ? '/shop' : `/categories/${category.slug}`

                return (
                  <Link
                    key={category.slug}
                    to={targetPath}
                    className="group flex items-center gap-3 rounded-[20px] bg-white/65 px-4 py-3 text-left text-slate-700 transition hover:bg-white"
                  >
                    <span
                      className={`flex h-11 w-11 items-center justify-center rounded-[16px] bg-gradient-to-br ${category.accent} shadow-[0_10px_24px_rgba(37,99,235,0.18)]`}
                    >
                      <Icon className={`h-5 w-5 ${category.iconClassName}`} />
                    </span>
                    <span className="min-w-0">
                      <span className="block text-[14px] font-semibold text-slate-900">
                        {category.slug === 'all' ? (
                          <span className="inline-flex items-center gap-1.5">
                            <HiMiniSquares2X2 className="h-3.5 w-3.5 text-blue-600" />
                            <span>{category.name}</span>
                          </span>
                        ) : (
                          category.name
                        )}
                      </span>
                      <span className="block text-[12px] text-slate-500">
                        {category.slug === 'all' ? 'Browse everything' : 'Open category page'}
                      </span>
                    </span>
                  </Link>
                )
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
