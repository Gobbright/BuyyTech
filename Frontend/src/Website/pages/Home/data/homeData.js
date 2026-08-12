import banner1 from '../../../../assets/Images/banner/Banner_1.png'
import banner2 from '../../../../assets/Images/banner/Banner_2.png'
import banner3 from '../../../../assets/Images/banner/Banner_3.png'
import banner4 from '../../../../assets/Images/banner/Banner_4.png'
import promoBanner1 from '../../../../assets/Images/banner_2/1.png'
import promoBanner2 from '../../../../assets/Images/banner_2/2.png'
import promoBanner3 from '../../../../assets/Images/banner_2/3.png'
import promoBanner4 from '../../../../assets/Images/banner_2/4.png'
import promoBanner5 from '../../../../assets/Images/banner_2/5.png'
import promoBanner6 from '../../../../assets/Images/banner_2/6.png'

export const heroSlides = [
  {
    id: 'premium-audio',
    pill: 'New Arrival',
    title: 'Premium Wireless\nHeadphones',
    description: 'Premium noise isolation, all-day comfort, and crisp wireless sound for work, travel, and everyday listening.',
    price: '$49.99',
    oldPrice: '$89.99',
    discount: 'Only',
    primaryAction: 'Shop Now',
    secondaryAction: 'Explore Audio',
    image: '/home/premium-headphones-hero.png',
    reviews: '200+ Reviews',
    imageSize: '48% auto',
  },
  {
    id: 'gaming',
    pill: 'FEATURED DEAL',
    title: 'Gaming Laptops & Rigs\nFor Pro & Casual Gamers',
    description: 'Build the ultimate gaming experience with high-performance RTX GPUs, Intel i9 processors, 4K gaming laptops, and 240Hz monitors. Get competitive edge with cutting-edge gaming hardware and accessories.',
    price: '$1,099',
    oldPrice: '$1,799',
    discount: '35% OFF',
    primaryAction: 'Explore Gaming Gear',
    secondaryAction: 'View All Bundles',
    image: banner2,
    imageSize: '48% auto',
  },
  {
    id: 'lifestyle',
    pill: 'SMART LIVING',
    title: 'Smart Home Devices\nAutomate Your Space',
    description: 'Transform your living space with intelligent smart speakers, security cameras, lighting systems, and IoT devices. Control everything from your phone with voice commands and automation routines.',
    price: '$149',
    oldPrice: '$249',
    discount: '40% OFF',
    primaryAction: 'Shop Smart Devices',
    secondaryAction: 'View Smart Bundles',
    image: banner3,
    imageSize: '48% auto',
  },
  {
    id: 'audio',
    pill: 'LIMITED OFFER',
    title: 'Premium Audio Equipment\nCrystal Clear Sound Quality',
    description: 'Experience studio-quality audio with premium wireless headphones, active noise cancellation, professional speakers, and audiophile-grade earbuds. Perfect for music enthusiasts and content creators.',
    price: '$89',
    oldPrice: '$149',
    discount: '40% OFF',
    primaryAction: 'Buy Premium Audio',
    secondaryAction: 'Explore All Audio',
    image: banner4,
    imageSize: '48% auto',
  },
]

export const serviceHighlights = [
  { label: '100%', detail: 'Original Products' },
  { label: 'Free', detail: 'Shipping & Returns' },
  { label: '24/7', detail: 'Customer Support' },
  { label: 'Secure', detail: 'Payment' },
]

export const categories = [
  { name: 'Computers', image: '/home/computer.png' },
  { name: 'Laptops', image: '/home/laptop.png' },
  { name: 'Computer Components', image: '/home/computer1.png' },
  { name: 'Laptop & Computer Accessories', image: '/home/computer2.png' },
  { name: 'Storage Devices', image: '/home/storage.png' },
  { name: 'Networking Devices', image: '/home/computer2.png' },
  { name: 'Monitors & Displays', image: '/home/tv.png' },
  { name: 'Printers & Scanners', image: '/home/computer1.png' },
  { name: 'CCTV & Security Systems', image: '/home/action-cam.png' },
  { name: 'Mobile & Tablet Accessories', image: '/home/tablet.png' },
  { name: 'Audio & Entertainment', image: '/home/playstation.png' },
  { name: 'Gaming Accessories', image: '/home/drone.png' },
  { name: 'Smart Devices', image: '/home/iphone.png' },
  { name: 'Power & Backup', image: '/home/power-bank.png' },
  { name: 'Office & IT Essentials', image: '/home/laptop.jpg' },
]

export const flashSale = {
  badge: 'Flash Sale! ⚡',
  title: 'Grab the Best Tech\nat Unbeatable Prices',
  subtitle: 'Limited time only - Exclusive deals on premium audio, gadgets & accessories',
  productHighlight: {
    name: 'Noise Cancelling Headphones',
    spec: 'Premium Audio Experience',
    discount: 'Up to 50% OFF',
    image: promoBanner3,
  },
  cta: 'Shop Flash Sale',
  countdown: '24 Hours Left',
}

export const promoBanners = [
  {
    category: 'Laptops & Computers',
    offerTitle: 'Workspace Deal',
    offerBadge: '40% OFF',
    title: 'Power Picks\nFor Workspaces',
    subtitle: 'Professional laptops & accessories for productivity',
    action: 'Shop Now',
    image: promoBanner1,
    tone: 'from-sky-100 via-cyan-50 to-white',
  },
  {
    category: 'Gaming Gear',
    offerTitle: 'Gaming Exclusive',
    offerBadge: '60% OFF',
    title: 'Gaming Store\nLevel Up Fast',
    subtitle: 'High-performance GPUs and gaming laptops',
    action: 'Explore Now',
    image: promoBanner2,
    tone: 'from-violet-100 via-fuchsia-50 to-white',
  },
  {
    category: 'Audio & Sound',
    offerTitle: 'Audio Premium',
    offerBadge: '80% OFF',
    title: 'Audio Gear\nFeel The Bass',
    subtitle: 'Premium wireless headphones & speakers',
    action: 'Buy Audio',
    image: promoBanner3,
    tone: 'from-amber-100 via-orange-50 to-white',
  },
  {
    category: 'Smart Devices',
    offerTitle: 'Smart Home',
    offerBadge: '20% OFF',
    title: 'Smart Living\nDaily Tech',
    subtitle: 'IoT devices for home automation',
    action: 'See More',
    image: promoBanner4,
    tone: 'from-emerald-100 via-teal-50 to-white',
  },
  {
    category: 'Content Creation',
    offerTitle: 'Creator Bundle',
    offerBadge: '50% OFF',
    title: 'Creator Setup\nReady To Go',
    subtitle: 'All-in-one streaming & content creation gear',
    action: 'View Setup',
    image: promoBanner5,
    tone: 'from-rose-100 via-pink-50 to-white',
  },
  {
    category: 'Smartphones & Tablets',
    offerTitle: 'Mobile Special',
    offerBadge: '45% OFF',
    title: 'Mobile Deals\nStay Connected',
    subtitle: 'Latest smartphones with advanced features',
    action: 'Shop Phones',
    image: promoBanner6,
    tone: 'from-indigo-100 via-blue-50 to-white',
  },
]

export const dreamPcBanners = [
  { title: 'Build Your Dream PC', image: banner1 },
  { title: 'Build Your Dream PC', image: banner2 },
  { title: 'Build Your Dream PC', image: banner3 },
  { title: 'Build Your Dream PC', image: banner4 },
]
export const laptopPicks = [
  {
    name: 'Apple MacBook Air M2',
    spec: '13.6-inch Liquid Retina',
    price: '$1,099.00',
    oldPrice: '$1,299.00',
    rating: '4.8',
    reviews: 128,
    image: '/home/laptop.png',
  },
  {
    name: 'Dell XPS 13 Plus',
    spec: '13.4-inch FHD+',
    price: '$1,199.00',
    oldPrice: '$1,499.00',
    rating: '4.7',
    reviews: 96,
    image: '/home/laptop.jpg',
  },
  {
    name: 'HP Spectre x360 14',
    spec: '2.8K OLED Touch',
    price: '$1,249.00',
    oldPrice: '$1,649.00',
    rating: '4.8',
    reviews: 85,
    image: '/home/tablet.png',
  },
  {
    name: 'Lenovo ThinkPad X1 Carbon',
    spec: '14" WUXGA Display',
    price: '$1,299.00',
    oldPrice: '$1,599.00',
    rating: '4.7',
    reviews: 112,
    image: '/home/computer2.png',
  },
  {
    name: 'Asus ZenBook 14 OLED',
    spec: '2.8K OLED Display',
    price: '$999.00',
    oldPrice: '$1,199.00',
    rating: '4.8',
    reviews: 78,
    image: '/home/computer1.png',
  },
]

export const electronicPicks = [
  {
    name: 'Aptel Camera',
    spec: 'Canon EOS 2000D',
    price: '$549.00',
    oldPrice: '$649.00',
    rating: '4.7',
    reviews: 65,
    image: '/home/action-cam.png',
  },
  {
    name: 'VR Headset',
    spec: 'Oculus Quest 2',
    price: '$349.00',
    oldPrice: '$399.00',
    rating: '4.7',
    reviews: 98,
    image: '/home/drone.png',
  },
  {
    name: 'Laptop',
    spec: 'MacBook Air M2',
    price: '$1,099.00',
    oldPrice: '$1,199.00',
    rating: '4.8',
    reviews: 128,
    image: '/home/laptop.png',
  },
  {
    name: 'AirPods Pro 2',
    spec: 'Wireless Earbuds',
    price: '$189.00',
    oldPrice: '$249.00',
    rating: '4.7',
    reviews: 102,
    image: '/home/storage.png',
  },
  {
    name: 'Bluetooth Speaker',
    spec: 'JBL Charge 5',
    price: '$129.00',
    oldPrice: '$159.00',
    rating: '4.6',
    reviews: 56,
    image: '/home/tv.png',
  },
  {
    name: 'Smart Watch Pro',
    spec: 'AMOLED Fitness Watch',
    price: '$159.00',
    oldPrice: '$219.00',
    rating: '4.6',
    reviews: 74,
    image: '/home/tablet.png',
  },
  {
    name: 'Portable SSD 1TB',
    spec: 'USB-C Fast Storage',
    price: '$119.00',
    oldPrice: '$169.00',
    rating: '4.8',
    reviews: 91,
    image: '/home/storage.png',
  },
  {
    name: 'Gaming Controller',
    spec: 'Wireless Pro Gamepad',
    price: '$69.00',
    oldPrice: '$99.00',
    rating: '4.5',
    reviews: 63,
    image: '/home/playstation.png',
  },
  {
    name: 'WiFi Mesh Router',
    spec: 'Dual Band Coverage',
    price: '$189.00',
    oldPrice: '$249.00',
    rating: '4.7',
    reviews: 88,
    image: '/home/computer2.png',
  },
  {
    name: 'Power Bank 20000mAh',
    spec: 'Fast Charging Backup',
    price: '$49.00',
    oldPrice: '$79.00',
    rating: '4.6',
    reviews: 117,
    image: '/home/power-bank.png',
  },
]

export const trustedBenefits = [
  { title: 'Free Shipping', detail: 'On all orders over $99' },
  { title: 'Easy Returns', detail: '30-day money back' },
  { title: 'Secure Payment', detail: '100% safe & secure' },
  { title: 'Best Quality', detail: 'Genuine Products' },
  { title: '24/7 Support', detail: 'Dedicated support' },
]

export const brandNames = ['Apple', 'Samsung', 'Sony', 'Dell', 'HP', 'Bose', 'JBL', 'Canon']

export const offerCards = [
  {
    title: 'Trade-in & Save',
    detail: 'Exchange your old device\nGet up to $200 off',
    action: 'Learn More',
    image: '/home/iphone.png',
  },
  {
    title: 'No Cost EMI',
    detail: 'Easy EMI options\nStarting from $49/month',
    action: 'Learn More',
    image: '/home/laptop.png',
  },
  {
    title: 'Student Discount',
    detail: 'Extra 10% Off\nVerify with Student Beans',
    action: 'Get Discount',
    image: '/home/tablet.png',
  },
]

export const blogCards = [
  {
    label: 'TECH GUIDE',
    title: 'How to Choose the Perfect Laptop',
    detail: 'Find the right laptop for your needs',
    image: '/home/laptop.png',
  },
  {
    label: 'BUYING GUIDE',
    title: 'Top 5 Smartwatches in 2024',
    detail: 'Best picks for fitness & lifestyle',
    image: '/home/tablet.png',
  },
  {
    label: 'TIPS & TRICKS',
    title: 'Improve Your Audio Experience',
    detail: 'Tips for the best sound quality',
    image: '/home/playstation.png',
  },
]
