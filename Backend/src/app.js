import cors from 'cors'
import express from 'express'
import morgan from 'morgan'
import path from 'path'
import { fileURLToPath } from 'url'
import authRoutes from './routes/auth/authRoutes.js'
import contactRoutes from './routes/contact/contactRoutes.js'
import brandRoutes from './routes/brand/brandRoutes.js'
import categoryRoutes from './routes/category/categoryRoutes.js'
import cityRoutes from './routes/city/cityRoutes.js'
import countryRoutes from './routes/country/countryRoutes.js'
import productRoutes from './routes/product/productRoutes.js'
import stateRoutes from './routes/state/stateRoutes.js'
import subCategoryRoutes from './routes/subCategory/subCategoryRoutes.js'
import billRoutes  from './routes/bill/billRoutes.js'
import orderRoutes from './routes/order/orderRoutes.js'
import { errorHandler, notFound } from './middleware/errorMiddleware.js'

const app = express()
const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const uploadsPath = path.resolve(__dirname, '../uploads')
const allowedOrigins = [
  process.env.CLIENT_URL,
  'https://buyytech.com',
  'https://www.buyytech.com',
  'http://localhost:5173',
  'http://127.0.0.1:5173',
  'http://localhost:5174',
  'http://127.0.0.1:5174',
  'http://localhost:4173',
  'http://127.0.0.1:4173',
  'http://localhost:4174',
  'http://127.0.0.1:4174',
]
  .filter(Boolean)
  .map((origin) => origin.replace(/\/$/, ''))

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.includes(origin.replace(/\/$/, ''))) {
        callback(null, true)
        return
      }

      callback(new Error('Not allowed by CORS'))
    },
  }),
)
app.use(express.json({ limit: '50mb' }))
app.use(express.urlencoded({ extended: true, limit: '50mb' }))
app.use(morgan('dev'))
app.use('/uploads', express.static(uploadsPath))

app.get('/api/health', (req, res) => {
  res.json({ message: 'Buyytech API is running' })
})

app.use('/api/auth', authRoutes)
app.use('/api/contact', contactRoutes)
app.use('/api/brands', brandRoutes)
app.use('/api/categories', categoryRoutes)
app.use('/api/sub-categories', subCategoryRoutes)
app.use('/api/products', productRoutes)
app.use('/api/countries', countryRoutes)
app.use('/api/states', stateRoutes)
app.use('/api/cities', cityRoutes)
app.use('/api/bills',  billRoutes)
app.use('/api/orders', orderRoutes)

app.use(notFound)
app.use(errorHandler)

export default app
