import Product from '../models/Product/Product.js'

const IMG = {
  computer:    '/uploads/products/computer.png',
  computer1:   '/uploads/products/computer1.png',
  computer2:   '/uploads/products/computer2.png',
  laptop:      '/uploads/products/laptop.png',
  laptopJpg:   '/uploads/products/laptop.jpg',
  storage:     '/uploads/products/storage.png',
  tv:          '/uploads/products/tv.png',
  iphone:      '/uploads/products/iphone.png',
  tablet:      '/uploads/products/tablet.png',
  camera:      '/uploads/products/action-cam.png',
  digital:     '/uploads/products/Digital.png',
  drone:       '/uploads/products/drone.png',
  gamepad:     '/uploads/products/game-pad.png',
  playstation: '/uploads/products/playstation.png',
  powerbank:   '/uploads/products/power-bank.png',
}

const mk = (productId, name, brand, category, subCategory, mrp, discount, stock, descShort, img) => ({
  productId, name, brand, category, subCategory,
  mrp,
  price:    Math.round(mrp - (mrp * discount) / 100),
  discount, tax: 18, stock,
  image: img, images: [img], imageAlt: name,
  descriptionShort: descShort,
  status: 1,
})

const PRODUCTS = [

  /* ── Computers ── */
  mk('C-P001','Dell OptiPlex 7010 Desktop',   'Dell',   'Computers','Desktop Computers',  65999,15,20,'Intel i5-13500 · 16GB RAM · 512GB SSD · Win 11 Pro',IMG.computer),
  mk('C-P002','HP Pavilion TP01 Desktop',      'HP',     'Computers','Desktop Computers',  52999,12,18,'AMD Ryzen 5 5600G · 8GB RAM · 1TB HDD · Win 11',    IMG.computer1),
  mk('C-P003','Apple iMac 24" M3',             'Apple',  'Computers','All-in-One PCs',    134900, 5,10,'Apple M3 · 8GB · 256GB SSD · 4.5K Retina Display',  IMG.computer2),
  mk('C-P004','Lenovo IdeaCentre AIO 3',       'Lenovo', 'Computers','All-in-One PCs',     74999,10,15,'Intel i5-1235U · 12GB RAM · 512GB SSD · 23.8" FHD', IMG.computer),
  mk('C-P005','ASUS Mini PC PN53',             'Asus',   'Computers','Mini PCs',            42999, 8,12,'AMD Ryzen 7 6800H · 16GB · 512GB SSD · WiFi 6E',    IMG.computer1),

  /* ── Laptops ── */
  mk('L-P001','Dell XPS 15 OLED',              'Dell',   'Laptops','Premium Laptops',     125990, 8,10,'Intel i7-13700H · 16GB · 512GB SSD · 15.6" OLED',   IMG.laptop),
  mk('L-P002','HP Spectre x360 14',            'HP',     'Laptops','Premium Laptops',      99990, 7, 8,'Intel Core Ultra 5 · 16GB · 1TB · 2-in-1 Touch',     IMG.laptopJpg),
  mk('L-P003','Apple MacBook Air M2',          'Apple',  'Laptops','Apple Laptops',       114900, 5,15,'Apple M2 · 8GB · 256GB SSD · 13.6" Liquid Retina',   IMG.laptop),
  mk('L-P004','Lenovo ThinkPad E15 Gen 4',     'Lenovo', 'Laptops','Business Laptops',     75990,12,20,'AMD Ryzen 7 5825U · 16GB · 512GB SSD · 15.6" FHD',  IMG.laptopJpg),
  mk('L-P005','ASUS VivoBook 15 OLED',         'Asus',   'Laptops','Everyday Laptops',     54990,10,25,'Intel i5-13500H · 8GB · 512GB SSD · 15.6" OLED',    IMG.laptop),

  /* ── Computer Components ── */
  mk('CC-P001','Intel Core i9-13900K Processor','Intel', 'Computer Components','Processors',          42999,10,15,'24 Cores · 3.0 GHz · 125W TDP · LGA1700',         IMG.computer2),
  mk('CC-P002','NVIDIA RTX 4070 12GB GPU',     'NVIDIA', 'Computer Components','Graphics Cards',       52999, 8,10,'DLSS 3 · 12GB GDDR6X · 4K Gaming Ready',           IMG.computer),
  mk('CC-P003','Samsung 16GB DDR5 RAM 5600MHz','Samsung','Computer Components','RAM',                    8999,12,30,'DDR5 · 5600MHz · CL36 · Desktop Memory',           IMG.storage),
  mk('CC-P004','ASUS ROG Strix B760-F Board',  'Asus',   'Computer Components','Motherboards',          19999, 6,12,'Intel B760 · LGA1700 · PCIe 5.0 · DDR5 Support',   IMG.computer1),
  mk('CC-P005','Corsair RM850x 850W SMPS',     'Corsair','Computer Components','Power Supplies',        13999, 8,20,'80 Plus Gold · Fully Modular · ATX 3.0',            IMG.computer2),

  /* ── Laptop & Computer Accessories ── */
  mk('LA-P001','Logitech MX Keys S Keyboard',  'Logitech','Laptop & Computer Accessories','Keyboards',  10995,10,35,'Wireless · Backlit · Multi-device · USB-C Charge',  IMG.computer),
  mk('LA-P002','Logitech MX Master 3S Mouse',  'Logitech','Laptop & Computer Accessories','Mice',        9995,12,40,'8K DPI · Quiet Clicks · USB-C · Ergonomic Design',   IMG.computer1),
  mk('LA-P003','Dell 65W USB-C Laptop Charger','Dell',    'Laptop & Computer Accessories','Chargers',    3499, 8,50,'USB-C · 65W GaN · Compatible with most laptops',      IMG.laptop),
  mk('LA-P004','Targus 15.6" Laptop Backpack', 'Targus',  'Laptop & Computer Accessories','Bags',        3999,15,30,'Water-resistant · Padded · Trolley strap · USB port', IMG.laptopJpg),
  mk('LA-P005','HP USB-C Mini Dock 5-in-1',    'HP',      'Laptop & Computer Accessories','Docking Stations',3999,10,25,'HDMI 4K · USB 3.0 x2 · Card Reader · 65W PD',   IMG.computer2),

  /* ── Storage Devices ── */
  mk('SD-P001','Samsung 990 Pro 2TB NVMe SSD', 'Samsung','Storage Devices','Internal SSDs',             16999,10,40,'PCIe 4.0 · 7450MB/s · M.2 2280 · PS5 Compatible',  IMG.storage),
  mk('SD-P002','WD Blue 2TB Desktop HDD',       'WD',     'Storage Devices','Hard Drives',               5999, 8,35,'7200 RPM · SATA III · 256MB Cache · 3.5" Form',     IMG.storage),
  mk('SD-P003','SanDisk 256GB Ultra USB 3.0',   'SanDisk','Storage Devices','Pen Drives',                1299,15,60,'130MB/s Read · Compact · Retractable Design',        IMG.storage),
  mk('SD-P004','Seagate 4TB Portable External', 'Seagate','Storage Devices','External HDDs',             8999,12,25,'USB 3.0 · 4TB · Mac & Windows · 2-Year Warranty',   IMG.storage),
  mk('SD-P005','Kingston 128GB microSDXC',      'Kingston','Storage Devices','Memory Cards',               899,10,80,'Class 10 · UHS-I · 100MB/s · 4K Video Ready',       IMG.storage),

  /* ── Networking Devices ── */
  mk('ND-P001','TP-Link Archer AX73 WiFi 6',   'TP-Link','Networking Devices','WiFi Routers',             8999,10,30,'AX5400 · 6-Antenna · MU-MIMO · Gigabit Ports',     IMG.computer1),
  mk('ND-P002','Netgear 8-Port Gigabit Switch', 'Netgear','Networking Devices','Network Switches',         2499, 8,25,'Unmanaged · 10/100/1000 Mbps · Metal Body',         IMG.computer2),
  mk('ND-P003','TP-Link UE300 USB 3.0 Ethernet','TP-Link','Networking Devices','Network Adapters',          1199, 5,50,'Gigabit LAN · USB 3.0 · Plug & Play · Compact',    IMG.computer),
  mk('ND-P004','Cisco RV340 Dual WAN Router',   'Cisco',  'Networking Devices','Enterprise Routers',       18999,10,10,'Dual WAN · VPN · Gigabit Ports · Business Grade',  IMG.computer1),
  mk('ND-P005','TP-Link TL-WN823N WiFi Adapter','TP-Link','Networking Devices','WiFi Adapters',              799, 5,60,'300Mbps · 2.4GHz · Nano Size · WPS Button',        IMG.computer2),

  /* ── Monitors & Displays ── */
  mk('MD-P001','LG 27" 4K IPS Monitor',        'LG',     'Monitors & Displays','4K Monitors',             32999,12,20,'4K UHD · IPS · USB-C · HDR400 · sRGB 99%',        IMG.tv),
  mk('MD-P002','Samsung 32" Curved QHD 165Hz', 'Samsung','Monitors & Displays','Curved Monitors',          24999, 8,15,'1440p · 165Hz · 1ms MPRT · FreeSync Premium',      IMG.tv),
  mk('MD-P003','Dell UltraSharp 24" USB-C Hub','Dell',    'Monitors & Displays','USB-C Monitors',           29999,10,12,'FHD · IPS · USB-C 65W · RJ45 · KVM Switch',       IMG.tv),
  mk('MD-P004','ASUS TUF 27" Gaming 165Hz',    'Asus',   'Monitors & Displays','Gaming Monitors',           19999, 8,18,'1080p · 165Hz · 1ms · FreeSync Premium · HDR',    IMG.tv),
  mk('MD-P005','LG 34" UltraWide QHD IPS',     'LG',     'Monitors & Displays','UltraWide Monitors',        44999,10, 8,'3440x1440 · 100Hz · USB-C · HDR10 · Nano IPS',    IMG.tv),

  /* ── Printers & Scanners ── */
  mk('PS-P001','HP LaserJet Pro M404dn',        'HP',     'Printers & Scanners','Laser Printers',           22999, 8,15,'Monochrome · Auto Duplex · Network · 40ppm',       IMG.computer2),
  mk('PS-P002','Canon PIXMA G3060 InkTank',     'Canon',  'Printers & Scanners','Inkjet Printers',          12999,10,20,'Print-Copy-Scan · WiFi · 4800dpi · Ink Efficient',  IMG.computer),
  mk('PS-P003','Epson EcoTank L3252 WiFi',      'Epson',  'Printers & Scanners','Inkjet Printers',          14999,12,18,'All-in-One · WiFi Direct · Low Cost per Page',       IMG.computer1),
  mk('PS-P004','Canon DR-C230 Document Scanner','Canon',  'Printers & Scanners','Scanners',                 18999, 8,10,'30ppm · ADF · USB · Auto Duplex · Compact',         IMG.computer2),
  mk('PS-P005','Brother DCP-L2541DW Laser AIO','Brother','Printers & Scanners','Laser Printers',            17999, 6,12,'Monochrome · WiFi · ADF · Duplex · 26ppm',          IMG.computer),

  /* ── CCTV & Security Systems ── */
  mk('CS-P001','Hikvision 4MP IP Dome Camera', 'Hikvision','CCTV & Security Systems','IP Cameras',          4999,10,25,'4MP · PoE · IR 30m · H.265+ · IP67 Outdoor',       IMG.camera),
  mk('CS-P002','CP Plus 8CH DVR Kit 1080p',    'CP Plus', 'CCTV & Security Systems','DVR Kits',             12999, 8,15,'8-Channel · 1080p · Remote View · H.265+',          IMG.camera),
  mk('CS-P003','Dahua 2MP WiFi Bullet Camera', 'Dahua',   'CCTV & Security Systems','WiFi Cameras',          3499,12,30,'2MP · WiFi · IR 30m · Two-Way Audio · IP67',        IMG.camera),
  mk('CS-P004','CP Plus 4MP PTZ IP Camera',    'CP Plus', 'CCTV & Security Systems','PTZ Cameras',          14999,10,10,'4MP · 20x Optical Zoom · Auto Tracking · IR 100m', IMG.camera),
  mk('CS-P005','Hikvision 4CH NVR Package',    'Hikvision','CCTV & Security Systems','NVR Kits',             8999, 8,12,'4-Channel · 4MP · HDD Included · Remote Access',    IMG.camera),

  /* ── Mobile & Tablet Accessories ── */
  mk('MT-P001','Anker 65W USB-C GaN Charger',  'Anker',  'Mobile & Tablet Accessories','Chargers',          2999,10,50,'65W GaN · 2 USB-C + 1 USB-A · Compact Design',      IMG.iphone),
  mk('MT-P002','Samsung 20000mAh 45W Power Bank','Samsung','Mobile & Tablet Accessories','Power Banks',      3999,12,40,'45W PD · Dual USB-C · LED Display · Slim Body',     IMG.powerbank),
  mk('MT-P003','Spigen Ultra Hybrid Phone Case','Spigen', 'Mobile & Tablet Accessories','Cases',              999,15,80,'Military Grade Drop Protection · Crystal Clear',      IMG.iphone),
  mk('MT-P004','Belkin 15W Wireless Charging Pad','Belkin','Mobile & Tablet Accessories','Wireless Chargers',1999, 8,45,'15W Qi · Compatible with iPhone & Android',           IMG.iphone),
  mk('MT-P005','ESR iPad Keyboard Case',        'ESR',    'Mobile & Tablet Accessories','Tablet Cases',      3499,10,25,'Detachable BT Keyboard · Trackpad · Pencil Holder', IMG.tablet),

  /* ── Audio & Entertainment ── */
  mk('AE-P001','Sony WH-1000XM5 ANC Headphones','Sony',  'Audio & Entertainment','Headphones',             29990,10,20,'30hr Battery · LDAC · Multipoint · Adaptive ANC',  IMG.camera),
  mk('AE-P002','JBL Charge 5 Portable Speaker', 'JBL',   'Audio & Entertainment','Bluetooth Speakers',     14999, 8,30,'20hr Battery · IP67 · Power Bank · Party Boost',    IMG.camera),
  mk('AE-P003','Bose QuietComfort Earbuds II',  'Bose',  'Audio & Entertainment','TWS Earbuds',             24900,10,15,'Custom-fit Tips · 6hr ANC · IPX4 · Clear Calls',   IMG.camera),
  mk('AE-P004','Sony HT-S40R 5.1 Home Theatre','Sony',   'Audio & Entertainment','Home Theatre',            24990, 8,12,'600W · Dolby Digital · HDMI ARC · Surround Sound',  IMG.tv),
  mk('AE-P005','boAt Rockerz 450 Wireless',     'boAt',  'Audio & Entertainment','Headphones',               1699,15,60,'15hr Battery · 40mm Drivers · Foldable · Voice AI', IMG.camera),

  /* ── Gaming Accessories ── */
  mk('GA-P001','Sony PS5 DualSense Controller', 'Sony',  'Gaming Accessories','Controllers',                6290, 5,20,'Haptic Feedback · Adaptive Triggers · USB-C',       IMG.playstation),
  mk('GA-P002','Logitech G502 X Gaming Mouse',  'Logitech','Gaming Accessories','Gaming Mice',              7495,10,25,'25K DPI · HERO Sensor · 13 Buttons · Hyper-Scroll', IMG.gamepad),
  mk('GA-P003','HyperX Cloud II Wireless',      'HyperX','Gaming Accessories','Gaming Headsets',            12999, 8,18,'20hr Battery · 7.1 Surround · PC & PS Compatible',  IMG.gamepad),
  mk('GA-P004','Corsair K70 RGB Mechanical KB', 'Corsair','Gaming Accessories','Gaming Keyboards',          13999,10,15,'Cherry MX Red · Per-key RGB · Aluminium Frame',     IMG.gamepad),
  mk('GA-P005','Razer DeathAdder V3 HyperSpeed','Razer', 'Gaming Accessories','Gaming Mice',                7299, 8,22,'26K DPI · 70hr Battery · Focus Pro Optical',         IMG.gamepad),

  /* ── Smart Devices ── */
  mk('SM-P001','Apple Watch Series 9 GPS 45mm','Apple',  'Smart Devices','Smart Watches',                  44900, 5,15,'S9 Chip · Always-On · Blood Oxygen · ECG · UWB',    IMG.digital),
  mk('SM-P002','Amazon Echo Dot 5th Gen',       'Amazon', 'Smart Devices','Smart Speakers',                 4999, 8,40,'Alexa · Improved Bass · Temp Sensor · Smart Home',  IMG.digital),
  mk('SM-P003','Google Nest Hub 2nd Gen',       'Google', 'Smart Devices','Smart Displays',                 9999,10,20,'7" Display · Sleep Sensing · Google Assistant',      IMG.digital),
  mk('SM-P004','boAt Wave Sigma Smartwatch',    'boAt',   'Smart Devices','Smart Watches',                  2499,20,50,'1.85" Display · BT Calling · SpO2 · 7-day Battery', IMG.digital),
  mk('SM-P005','TP-Link Tapo P100 Smart Plug',  'TP-Link','Smart Devices','Smart Home',                      999,10,60,'Alexa & Google · Energy Monitor · Timer · App Control',IMG.digital),

  /* ── Power & Backup ── */
  mk('PB-P001','APC 1KVA UPS BR1000G-IN',      'APC',    'Power & Backup','UPS Systems',                   12999,10,20,'1KVA/600W · 4 Outlets · LCD Display · AVR',         IMG.powerbank),
  mk('PB-P002','Luminous Zelio 1100 UPS',       'Luminous','Power & Backup','UPS Systems',                   6999, 8,25,'1100VA · 12V Battery · LCD · Smart Charging',        IMG.powerbank),
  mk('PB-P003','Anker 200W PowerHouse',         'Anker',  'Power & Backup','Portable Power Stations',       32999,10,10,'200Wh · AC+USB-C+USB-A · Solar Ready · LFP Cell',  IMG.powerbank),
  mk('PB-P004','Belkin 6-Outlet Surge Protector','Belkin','Power & Backup','Surge Protectors',               1999,12,40,'6 AC + 4 USB · 1080 Joules · 2m Cord · LED Status', IMG.powerbank),
  mk('PB-P005','Portronics Charge Mate 65W GaN','Portronics','Power & Backup','Travel Adapters',             2499,15,35,'65W GaN · Universal · USB-C + USB-A · Compact',       IMG.powerbank),

  /* ── Office & IT Essentials ── */
  mk('OI-P001','HP OfficeJet Pro 9010e Printer','HP',     'Office & IT Essentials','Printers',              18999, 8,15,'Color AIO · WiFi · ADF · Duplex · HP+ Smart App',   IMG.computer),
  mk('OI-P002','Epson L805 Photo Printer WiFi', 'Epson',  'Office & IT Essentials','Photo Printers',        19999,10,12,'6-Color · WiFi · CD Print · 5760x1440 dpi',          IMG.computer1),
  mk('OI-P003','BenQ TH671ST Short Throw Proj.','BenQ',   'Office & IT Essentials','Projectors',            45999, 8, 8,'FHD · 3000 ANSI Lumens · Short Throw · Gaming Mode',  IMG.tv),
  mk('OI-P004','Kensington 7-Port USB 3.0 Hub', 'Kensington','Office & IT Essentials','USB Hubs',           2999,10,30,'USB 3.0 x7 · Individual Switches · 5Gbps Speed',      IMG.computer2),
  mk('OI-P005','Logitech MK540 Wireless Combo', 'Logitech','Office & IT Essentials','Keyboard+Mouse Combos',3495,12,45,'Silent Keys · 36-month Battery · Nano Receiver',        IMG.computer),
]

export default async function seedProducts() {
  let inserted = 0
  for (const prod of PRODUCTS) {
    const exists = await Product.findOne({ productId: prod.productId })
    if (!exists) {
      await Product.create(prod)
      inserted++
    }
  }
  if (inserted > 0) console.log(`Seeded ${inserted} product(s) across all categories`)
}
