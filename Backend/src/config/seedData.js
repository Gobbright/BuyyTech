import Category    from '../models/Category/Category.js'
import Brand       from '../models/Brand/Brand.js'
import SubCategory from '../models/SubCategory/SubCategory.js'
import Product     from '../models/Product/Product.js'
import Bill        from '../models/Bill/Bill.js'
import OrderModel  from '../models/Order/Order.js'
import User        from '../models/User/User.js'
import Country     from '../models/Country/Country.js'
import State       from '../models/State/State.js'
import City        from '../models/City/City.js'

/* ── 15 categories ── */
const DEFAULT_CATEGORIES = [
  { categoryId:'C-1001', name:'Computers'                     },
  { categoryId:'C-1002', name:'Laptops'                       },
  { categoryId:'C-1003', name:'Computer Components'           },
  { categoryId:'C-1004', name:'Laptop & Computer Accessories' },
  { categoryId:'C-1005', name:'Storage Devices'               },
  { categoryId:'C-1006', name:'Networking Devices'            },
  { categoryId:'C-1007', name:'Monitors & Displays'           },
  { categoryId:'C-1008', name:'Printers & Scanners'           },
  { categoryId:'C-1009', name:'CCTV & Security Systems'       },
  { categoryId:'C-1010', name:'Mobile & Tablet Accessories'   },
  { categoryId:'C-1011', name:'Audio & Entertainment'         },
  { categoryId:'C-1012', name:'Gaming Accessories'            },
  { categoryId:'C-1013', name:'Smart Devices'                 },
  { categoryId:'C-1014', name:'Power & Backup'                },
  { categoryId:'C-1015', name:'Office & IT Essentials'        },
]

/* ── 25 popular brands ── */
const DEFAULT_BRANDS = [
  { brandId:'B-1001', name:'Samsung'    },
  { brandId:'B-1002', name:'Dell'       },
  { brandId:'B-1003', name:'HP'         },
  { brandId:'B-1004', name:'Lenovo'     },
  { brandId:'B-1005', name:'Apple'      },
  { brandId:'B-1006', name:'Sony'       },
  { brandId:'B-1007', name:'LG'         },
  { brandId:'B-1008', name:'Asus'       },
  { brandId:'B-1009', name:'Acer'       },
  { brandId:'B-1010', name:'Logitech'   },
  { brandId:'B-1011', name:'Intel'      },
  { brandId:'B-1012', name:'NVIDIA'     },
  { brandId:'B-1013', name:'Canon'      },
  { brandId:'B-1014', name:'Epson'      },
  { brandId:'B-1015', name:'Hikvision'  },
  { brandId:'B-1016', name:'Anker'      },
  { brandId:'B-1017', name:'boAt'       },
  { brandId:'B-1018', name:'Razer'      },
  { brandId:'B-1019', name:'Corsair'    },
  { brandId:'B-1020', name:'JBL'        },
  { brandId:'B-1021', name:'Bose'       },
  { brandId:'B-1022', name:'TP-Link'    },
  { brandId:'B-1023', name:'Portronics' },
  { brandId:'B-1024', name:'APC'        },
  { brandId:'B-1025', name:'BenQ'       },
]

/* ── Sub-categories (detail = parent category name) ── */
const sub = (id, name, detail) => ({ subCategoryId: id, name, detail })

const DEFAULT_SUBCATEGORIES = [
  /* Computers */
  sub('SC-1001','Desktop Computers',            'Computers'),
  sub('SC-1002','All-in-One PCs',               'Computers'),
  sub('SC-1003','Mini PCs',                     'Computers'),
  sub('SC-1004','Workstations',                 'Computers'),
  /* Laptops */
  sub('SC-1005','Premium Laptops',              'Laptops'),
  sub('SC-1006','Business Laptops',             'Laptops'),
  sub('SC-1007','Gaming Laptops',               'Laptops'),
  sub('SC-1008','Everyday Laptops',             'Laptops'),
  sub('SC-1009','Apple Laptops',                'Laptops'),
  /* Computer Components */
  sub('SC-1010','Processors',                   'Computer Components'),
  sub('SC-1011','Graphics Cards',               'Computer Components'),
  sub('SC-1012','RAM',                          'Computer Components'),
  sub('SC-1013','Motherboards',                 'Computer Components'),
  sub('SC-1014','Power Supplies',               'Computer Components'),
  /* Laptop & Computer Accessories */
  sub('SC-1015','Keyboards',                    'Laptop & Computer Accessories'),
  sub('SC-1016','Mice',                         'Laptop & Computer Accessories'),
  sub('SC-1017','Chargers',                     'Laptop & Computer Accessories'),
  sub('SC-1018','Bags',                         'Laptop & Computer Accessories'),
  sub('SC-1019','Docking Stations',             'Laptop & Computer Accessories'),
  /* Storage Devices */
  sub('SC-1020','Internal SSDs',                'Storage Devices'),
  sub('SC-1021','Hard Drives',                  'Storage Devices'),
  sub('SC-1022','Pen Drives',                   'Storage Devices'),
  sub('SC-1023','External HDDs',                'Storage Devices'),
  sub('SC-1024','Memory Cards',                 'Storage Devices'),
  /* Networking Devices */
  sub('SC-1025','WiFi Routers',                 'Networking Devices'),
  sub('SC-1026','Network Switches',             'Networking Devices'),
  sub('SC-1027','Network Adapters',             'Networking Devices'),
  sub('SC-1028','Enterprise Routers',           'Networking Devices'),
  sub('SC-1029','WiFi Adapters',                'Networking Devices'),
  /* Monitors & Displays */
  sub('SC-1030','4K Monitors',                  'Monitors & Displays'),
  sub('SC-1031','Gaming Monitors',              'Monitors & Displays'),
  sub('SC-1032','Curved Monitors',              'Monitors & Displays'),
  sub('SC-1033','UltraWide Monitors',           'Monitors & Displays'),
  sub('SC-1034','USB-C Monitors',               'Monitors & Displays'),
  /* Printers & Scanners */
  sub('SC-1035','Laser Printers',               'Printers & Scanners'),
  sub('SC-1036','Inkjet Printers',              'Printers & Scanners'),
  sub('SC-1037','Scanners',                     'Printers & Scanners'),
  sub('SC-1038','Photo Printers',               'Printers & Scanners'),
  /* CCTV & Security Systems */
  sub('SC-1039','IP Cameras',                   'CCTV & Security Systems'),
  sub('SC-1040','DVR Kits',                     'CCTV & Security Systems'),
  sub('SC-1041','NVR Kits',                     'CCTV & Security Systems'),
  sub('SC-1042','WiFi Cameras',                 'CCTV & Security Systems'),
  sub('SC-1043','PTZ Cameras',                  'CCTV & Security Systems'),
  /* Mobile & Tablet Accessories */
  sub('SC-1044','Chargers',                     'Mobile & Tablet Accessories'),
  sub('SC-1045','Power Banks',                  'Mobile & Tablet Accessories'),
  sub('SC-1046','Cases',                        'Mobile & Tablet Accessories'),
  sub('SC-1047','Wireless Chargers',            'Mobile & Tablet Accessories'),
  sub('SC-1048','Tablet Cases',                 'Mobile & Tablet Accessories'),
  /* Audio & Entertainment */
  sub('SC-1049','Headphones',                   'Audio & Entertainment'),
  sub('SC-1050','Bluetooth Speakers',           'Audio & Entertainment'),
  sub('SC-1051','TWS Earbuds',                  'Audio & Entertainment'),
  sub('SC-1052','Home Theatre',                 'Audio & Entertainment'),
  /* Gaming Accessories */
  sub('SC-1053','Controllers',                  'Gaming Accessories'),
  sub('SC-1054','Gaming Mice',                  'Gaming Accessories'),
  sub('SC-1055','Gaming Headsets',              'Gaming Accessories'),
  sub('SC-1056','Gaming Keyboards',             'Gaming Accessories'),
  /* Smart Devices */
  sub('SC-1057','Smart Watches',                'Smart Devices'),
  sub('SC-1058','Smart Speakers',               'Smart Devices'),
  sub('SC-1059','Smart Displays',               'Smart Devices'),
  sub('SC-1060','Smart Home',                   'Smart Devices'),
  /* Power & Backup */
  sub('SC-1061','UPS Systems',                  'Power & Backup'),
  sub('SC-1062','Portable Power Stations',      'Power & Backup'),
  sub('SC-1063','Surge Protectors',             'Power & Backup'),
  sub('SC-1064','Travel Adapters',              'Power & Backup'),
  /* Office & IT Essentials */
  sub('SC-1065','Printers',                     'Office & IT Essentials'),
  sub('SC-1066','Projectors',                   'Office & IT Essentials'),
  sub('SC-1067','USB Hubs',                     'Office & IT Essentials'),
  sub('SC-1068','Keyboard+Mouse Combos',        'Office & IT Essentials'),
  sub('SC-1069','Photo Printers',               'Office & IT Essentials'),
]

function getSeedFilter(record) {
  if (record.categoryId) return { categoryId: record.categoryId }
  if (record.brandId) return { brandId: record.brandId }
  if (record.subCategoryId) return { subCategoryId: record.subCategoryId }
  return { name: record.name, ...(record.detail ? { detail: record.detail } : {}) }
}

async function seedCollection(Model, records) {
  const ops = records.map((record) => ({
    updateOne: {
      filter: getSeedFilter(record),
      update: { $set: { ...record, status: 'Active' } },
      upsert: true,
    },
  }))
  const result = await Model.bulkWrite(ops, { ordered: false })
  if (result.upsertedCount > 0)
    console.log(`Seeded ${result.upsertedCount} ${Model.modelName}(s)`)
}

async function initCollections() {
  const models = [User, Category, Brand, SubCategory, Product, Bill, OrderModel, Country, State, City]
  await Promise.all(models.map(M => M.createCollection().catch(() => {})))
}

export default async function seedData() {
  await initCollections()
  await seedCollection(Category,    DEFAULT_CATEGORIES)
  await seedCollection(Brand,       DEFAULT_BRANDS)
  await seedCollection(SubCategory, DEFAULT_SUBCATEGORIES)
  console.log('All DB collections initialized')
}
