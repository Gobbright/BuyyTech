import { useParams, useNavigate } from 'react-router-dom'
import ProductCard from '../Home/components/ProductCard'

// Category configurations with product data
const categoriesData = {
  'computers': {
    name: 'Computers',
    description: 'Desktop computers for every need',
    products: [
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
  },
  'laptops': {
    name: 'Laptops',
    description: 'Premium laptops for work and entertainment',
    products: [
      { name: 'Apple MacBook Air M2', spec: '13.6-inch Liquid Retina', price: '$1,099.00', oldPrice: '$1,299.00', rating: '4.8', reviews: 128, image: '/home/laptop.png' },
      { name: 'Dell XPS 13 Plus', spec: '13.4-inch FHD+', price: '$1,199.00', oldPrice: '$1,499.00', rating: '4.7', reviews: 96, image: '/home/laptop.jpg' },
      { name: 'HP Spectre x360 14', spec: '2.8K OLED Touch', price: '$1,249.00', oldPrice: '$1,649.00', rating: '4.8', reviews: 85, image: '/home/tablet.png' },
      { name: 'Lenovo ThinkPad X1 Carbon', spec: '14" WUXGA Display', price: '$1,299.00', oldPrice: '$1,599.00', rating: '4.7', reviews: 112, image: '/home/computer2.png' },
      { name: 'Asus ZenBook 14 OLED', spec: '2.8K OLED Display', price: '$999.00', oldPrice: '$1,199.00', rating: '4.8', reviews: 78, image: '/home/computer1.png' },
      { name: 'MSI GE76 Raider', spec: 'RTX 4090, i9-13900HX', price: '$2,499.00', oldPrice: '$3,199.00', rating: '4.9', reviews: 134, image: '/home/computer.png' },
      { name: 'Razer Blade 15', spec: 'RTX 4080, i9-13900HX', price: '$2,299.00', oldPrice: '$2,999.00', rating: '4.8', reviews: 156, image: '/home/laptop.png' },
      { name: 'ASUS ROG Zephyrus', spec: 'RTX 4090, i9-13900HX', price: '$2,799.00', oldPrice: '$3,499.00', rating: '4.9', reviews: 145, image: '/home/tablet.png' },
      { name: 'Gigabyte Aorus 15', spec: 'RTX 4070 Ti, i7-13700H', price: '$1,799.00', oldPrice: '$2,299.00', rating: '4.7', reviews: 98, image: '/home/computer2.png' },
      { name: 'LG Gram 16"', spec: 'Ultra Lightweight Laptop', price: '$1,599.00', oldPrice: '$1,999.00', rating: '4.6', reviews: 89, image: '/home/computer1.png' },
    ]
  },
  'computer-components': {
    name: 'Computer Components',
    description: 'CPUs, GPUs, RAM and other components',
    products: [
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
  },
  'laptop-accessories': {
    name: 'Laptop & Computer Accessories',
    description: 'Stands, cases, chargers and more',
    products: [
      { name: 'Laptop Stand', spec: 'Aluminum Adjustable', price: '$49.00', oldPrice: '$79.00', rating: '4.7', reviews: 89, image: '/home/computer2.png' },
      { name: 'Cooling Pad', spec: '5 Fans RGB', price: '$59.00', oldPrice: '$89.00', rating: '4.6', reviews: 76, image: '/home/storage.png' },
      { name: 'USB Hub', spec: '7-Port USB 3.0', price: '$39.00', oldPrice: '$59.00', rating: '4.5', reviews: 92, image: '/home/laptop.png' },
      { name: 'HDMI Cable', spec: '4K@60Hz', price: '$19.00', oldPrice: '$29.00', rating: '4.4', reviews: 124, image: '/home/tablet.png' },
      { name: 'Laptop Sleeve', spec: 'Neoprene 15.6"', price: '$29.00', oldPrice: '$39.00', rating: '4.6', reviews: 156, image: '/home/computer.png' },
      { name: 'USB-C Hub', spec: '8-in-1 Multiport', price: '$59.00', oldPrice: '$89.00', rating: '4.7', reviews: 145, image: '/home/computer1.png' },
      { name: 'Laptop Backpack', spec: 'Water-resistant', price: '$79.00', oldPrice: '$119.00', rating: '4.8', reviews: 178, image: '/home/computer2.png' },
      { name: 'Wireless Mouse', spec: '2.4GHz Ergonomic', price: '$29.00', oldPrice: '$49.00', rating: '4.5', reviews: 89, image: '/home/laptop.png' },
      { name: 'Mechanical Keyboard', spec: 'RGB Backlit', price: '$129.00', oldPrice: '$179.00', rating: '4.7', reviews: 134, image: '/home/tablet.png' },
      { name: 'External SSD', spec: '1TB Portable', price: '$99.00', oldPrice: '$149.00', rating: '4.6', reviews: 112, image: '/home/storage.png' },
    ]
  },
  'storage-devices': {
    name: 'Storage Devices',
    description: 'SSDs, HDDs, and memory solutions',
    products: [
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
  },
  'networking-devices': {
    name: 'Networking Devices',
    description: 'Routers, switches, and network equipment',
    products: [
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
  },
  'monitors-displays': {
    name: 'Monitors & Displays',
    description: '4K, gaming and professional displays',
    products: [
      { name: '4K Monitor 27"', spec: 'LG UltraFine', price: '$899.00', oldPrice: '$1,199.00', rating: '4.9', reviews: 156, image: '/home/tv.png' },
      { name: 'Gaming Monitor 144Hz', spec: 'ASUS ROG Swift', price: '$599.00', oldPrice: '$799.00', rating: '4.8', reviews: 234, image: '/home/computer1.png' },
      { name: 'Curved Monitor 34"', spec: 'Dell Ultrawide', price: '$799.00', oldPrice: '$999.00', rating: '4.7', reviews: 145, image: '/home/computer2.png' },
      { name: 'Portable Monitor 15.6"', spec: 'ASUS ProArt', price: '$449.00', oldPrice: '$599.00', rating: '4.6', reviews: 98, image: '/home/laptop.png' },
      { name: '240Hz Gaming Monitor', spec: 'Acer Predator X27', price: '$699.00', oldPrice: '$899.00', rating: '4.8', reviews: 167, image: '/home/tablet.png' },
      { name: '1440p Monitor', spec: 'BenQ EW2880U', price: '$349.00', oldPrice: '$499.00', rating: '4.5', reviews: 89, image: '/home/computer.png' },
      { name: 'OLED Gaming Monitor', spec: '240Hz ASUS', price: '$999.00', oldPrice: '$1,299.00', rating: '4.9', reviews: 134, image: '/home/computer1.png' },
      { name: 'Professional Monitor', spec: 'Eizo ColorNavigator', price: '$1,299.00', oldPrice: '$1,699.00', rating: '4.7', reviews: 76, image: '/home/computer2.png' },
      { name: 'Ultrawide Monitor', spec: '3440x1440 LG', price: '$899.00', oldPrice: '$1,199.00', rating: '4.8', reviews: 112, image: '/home/laptop.png' },
      { name: 'Touch Screen Monitor', spec: '32" 4K', price: '$799.00', oldPrice: '$999.00', rating: '4.6', reviews: 89, image: '/home/tablet.png' },
    ]
  },
  'printers-scanners': {
    name: 'Printers & Scanners',
    description: 'Laser, inkjet and document scanners',
    products: [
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
  },
  'cctv-security-systems': {
    name: 'CCTV & Security Systems',
    description: 'Surveillance cameras and security systems',
    products: [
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
  },
  'mobile-tablet-accessories': {
    name: 'Mobile & Tablet Accessories',
    description: 'Cases, chargers, and mobile accessories',
    products: [
      { name: 'Phone Case', spec: 'iPhone 15 Pro Max', price: '$29.00', oldPrice: '$49.00', rating: '4.7', reviews: 234, image: '/home/iphone.png' },
      { name: 'Screen Protector', spec: 'Tempered Glass', price: '$9.00', oldPrice: '$19.00', rating: '4.5', reviews: 456, image: '/home/tablet.png' },
      { name: 'Phone Charger', spec: '65W Fast Charge', price: '$39.00', oldPrice: '$59.00', rating: '4.8', reviews: 189, image: '/home/computer.png' },
      { name: 'Tablet Holder', spec: 'Adjustable Mount', price: '$19.00', oldPrice: '$29.00', rating: '4.6', reviews: 123, image: '/home/computer1.png' },
      { name: 'Wireless Charging Pad', spec: '15W Qi Charger', price: '$29.00', oldPrice: '$49.00', rating: '4.7', reviews: 167, image: '/home/computer2.png' },
      { name: 'Phone Stand', spec: 'Desktop Holder', price: '$14.00', oldPrice: '$24.00', rating: '4.4', reviews: 89, image: '/home/laptop.png' },
      { name: 'Cable Organizer', spec: 'Silicone Manager', price: '$12.00', oldPrice: '$19.00', rating: '4.5', reviews: 76, image: '/home/tablet.png' },
      { name: 'Pop Socket', spec: 'Expandable Grip', price: '$8.00', oldPrice: '$14.00', rating: '4.3', reviews: 234, image: '/home/storage.png' },
      { name: 'Phone Ring Light', spec: 'LED Selfie Ring', price: '$49.00', oldPrice: '$79.00', rating: '4.6', reviews: 145, image: '/home/computer.png' },
      { name: 'MagSafe Wallet', spec: 'Magnetic Card Holder', price: '$24.00', oldPrice: '$39.00', rating: '4.5', reviews: 112, image: '/home/computer1.png' },
    ]
  },
  'audio-entertainment': {
    name: 'Audio & Entertainment',
    description: 'Headphones, speakers and audio gear',
    products: [
      { name: 'Wireless Headphones', spec: 'Sony WH-1000XM5', price: '$399.00', oldPrice: '$499.00', rating: '4.9', reviews: 456, image: '/home/playstation.png' },
      { name: 'Gaming Headset', spec: 'SteelSeries Arctis', price: '$199.00', oldPrice: '$299.00', rating: '4.8', reviews: 234, image: '/home/drone.png' },
      { name: 'Earbuds Pro', spec: 'Apple AirPods Max', price: '$549.00', oldPrice: '$699.00', rating: '4.7', reviews: 345, image: '/home/storage.png' },
      { name: 'Bluetooth Speaker', spec: 'JBL Charge 5', price: '$129.00', oldPrice: '$179.00', rating: '4.6', reviews: 289, image: '/home/tv.png' },
      { name: 'Studio Headphones', spec: 'Beyerdynamic DT 990', price: '$199.00', oldPrice: '$299.00', rating: '4.8', reviews: 156, image: '/home/computer.png' },
      { name: 'Soundbar', spec: 'Samsung HW-Q950T', price: '$799.00', oldPrice: '$999.00', rating: '4.7', reviews: 145, image: '/home/computer1.png' },
      { name: 'Wireless Earbuds', spec: 'Samsung Galaxy Buds', price: '$149.00', oldPrice: '$199.00', rating: '4.5', reviews: 234, image: '/home/computer2.png' },
      { name: 'Portable Speaker', spec: 'UE Boom 3', price: '$99.00', oldPrice: '$149.00', rating: '4.6', reviews: 178, image: '/home/laptop.png' },
      { name: 'Microphone', spec: 'Blue Yeti USB', price: '$99.00', oldPrice: '$149.00', rating: '4.4', reviews: 167, image: '/home/tablet.png' },
      { name: 'Audio Interface', spec: 'Focusrite Scarlett', price: '$179.00', oldPrice: '$249.00', rating: '4.7', reviews: 89, image: '/home/storage.png' },
    ]
  },
  'gaming-accessories': {
    name: 'Gaming Accessories',
    description: 'Gaming mice, keyboards and peripherals',
    products: [
      { name: 'Gaming Mouse', spec: 'Razer DeathAdder V3', price: '$69.00', oldPrice: '$99.00', rating: '4.8', reviews: 234, image: '/home/computer.png' },
      { name: 'Mechanical Keyboard', spec: 'Corsair K70 RGB', price: '$199.00', oldPrice: '$299.00', rating: '4.9', reviews: 189, image: '/home/computer1.png' },
      { name: 'Gaming Mousepad', spec: 'SteelSeries QcK', price: '$29.00', oldPrice: '$49.00', rating: '4.7', reviews: 156, image: '/home/computer2.png' },
      { name: 'Gaming Chair', spec: 'Herman Miller', price: '$1,395.00', oldPrice: '$1,695.00', rating: '4.8', reviews: 234, image: '/home/laptop.png' },
      { name: 'Gaming Desk', spec: 'Secretlab Titan', price: '$699.00', oldPrice: '$899.00', rating: '4.7', reviews: 145, image: '/home/tablet.png' },
      { name: 'Controller', spec: 'Xbox Series X', price: '$69.00', oldPrice: '$99.00', rating: '4.6', reviews: 289, image: '/home/storage.png' },
      { name: 'Racing Wheel', spec: 'Logitech G Pro', price: '$399.00', oldPrice: '$599.00', rating: '4.8', reviews: 123, image: '/home/computer.png' },
      { name: 'VR Headset', spec: 'Meta Quest 3', price: '$499.00', oldPrice: '$699.00', rating: '4.7', reviews: 178, image: '/home/computer1.png' },
      { name: 'Gaming Laptop Stand', spec: 'Ergonomic Cooler', price: '$49.00', oldPrice: '$79.00', rating: '4.5', reviews: 98, image: '/home/computer2.png' },
      { name: 'Stream Deck', spec: 'Elgato 15 Keys', price: '$89.00', oldPrice: '$129.00', rating: '4.6', reviews: 112, image: '/home/laptop.png' },
    ]
  },
  'smart-devices': {
    name: 'Smart Devices',
    description: 'Smart home devices and IoT gadgets',
    products: [
      { name: 'Smart Speaker', spec: 'Amazon Echo Max', price: '$99.00', oldPrice: '$149.00', rating: '4.7', reviews: 234, image: '/home/iphone.png' },
      { name: 'Smart Thermostat', spec: 'Nest Learning', price: '$249.00', oldPrice: '$349.00', rating: '4.8', reviews: 189, image: '/home/tablet.png' },
      { name: 'Smart Light Bulb', spec: 'Philips Hue', price: '$19.00', oldPrice: '$29.00', rating: '4.6', reviews: 456, image: '/home/computer.png' },
      { name: 'Smart Plug', spec: 'WiFi Outlet', price: '$14.00', oldPrice: '$24.00', rating: '4.5', reviews: 234, image: '/home/computer1.png' },
      { name: 'Robot Vacuum', spec: 'iRobot Roomba', price: '$599.00', oldPrice: '$799.00', rating: '4.7', reviews: 289, image: '/home/computer2.png' },
      { name: 'Smart Lock', spec: 'August Smart', price: '$299.00', oldPrice: '$399.00', rating: '4.6', reviews: 145, image: '/home/laptop.png' },
      { name: 'Smart Doorbell', spec: 'Ring Video', price: '$99.00', oldPrice: '$149.00', rating: '4.5', reviews: 178, image: '/home/tablet.png' },
      { name: 'Smart Display', spec: 'Echo Show 15', price: '$249.00', oldPrice: '$349.00', rating: '4.7', reviews: 123, image: '/home/storage.png' },
      { name: 'Smart Garage Door', spec: 'Meross Opener', price: '$149.00', oldPrice: '$199.00', rating: '4.6', reviews: 98, image: '/home/computer.png' },
      { name: 'Smart Sprinkler', spec: 'Rachio 3', price: '$199.00', oldPrice: '$299.00', rating: '4.5', reviews: 89, image: '/home/computer1.png' },
    ]
  },
  'power-backup': {
    name: 'Power & Backup',
    description: 'UPS, power banks and backup solutions',
    products: [
      { name: 'UPS System', spec: '10kVA 3-Phase', price: '$3,999.00', oldPrice: '$5,199.00', rating: '4.8', reviews: 89, image: '/home/computer2.png' },
      { name: 'Power Bank', spec: '20000mAh Fast Charge', price: '$29.00', oldPrice: '$49.00', rating: '4.7', reviews: 456, image: '/home/laptop.png' },
      { name: 'Portable Power Station', spec: 'Jackery 1000', price: '$999.00', oldPrice: '$1,299.00', rating: '4.8', reviews: 178, image: '/home/tablet.png' },
      { name: 'Solar Panel', spec: '100W Foldable', price: '$299.00', oldPrice: '$399.00', rating: '4.6', reviews: 134, image: '/home/storage.png' },
      { name: 'Battery Backup', spec: '2kWh Home', price: '$6,995.00', oldPrice: '$9,195.00', rating: '4.9', reviews: 67, image: '/home/computer.png' },
      { name: 'Power Strip', spec: 'Surge Protector 6 Outlet', price: '$19.00', oldPrice: '$29.00', rating: '4.5', reviews: 234, image: '/home/computer1.png' },
      { name: 'USB Power Hub', spec: '65W 4-Port', price: '$39.00', oldPrice: '$59.00', rating: '4.6', reviews: 145, image: '/home/computer2.png' },
      { name: 'Car Power Inverter', spec: '2000W 12V', price: '$149.00', oldPrice: '$199.00', rating: '4.4', reviews: 98, image: '/home/laptop.png' },
      { name: 'Smart Power Strip', spec: 'WiFi Enabled', price: '$49.00', oldPrice: '$79.00', rating: '4.5', reviews: 112, image: '/home/tablet.png' },
      { name: 'Wireless Charging Station', spec: 'Multi-Device', price: '$79.00', oldPrice: '$119.00', rating: '4.7', reviews: 89, image: '/home/storage.png' },
    ]
  },
  'office-essentials': {
    name: 'Office & IT Essentials',
    description: 'Office supplies and IT equipment',
    products: [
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
  },
}

export default function CategoryPage() {
  const { categoryName } = useParams()
  const navigate = useNavigate()

  const categoryKey = Object.keys(categoriesData).find(
    (key) => key === categoryName
  )

  const categoryData = categoryKey ? categoriesData[categoryKey] : null

  if (!categoryData) {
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
      {/* Products Section */}
      <section className="py-12">
        <div className="w-full px-4 sm:px-6 lg:px-8 xl:px-10 2xl:px-14">
          <div className="mb-8">
            <h2 className="text-[28px] sm:text-[32px] font-bold text-slate-950 mb-2">
              All {categoryData.name}
            </h2>
            <p className="text-[14px] text-slate-600">
              Showing 10 products in {categoryData.name.toLowerCase()}
            </p>
          </div>

          {/* Products Grid */}
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-5">
            {categoryData.products.map((product) => (
              <ProductCard key={product.name} product={{ ...product, category: categoryData.name }} />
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
