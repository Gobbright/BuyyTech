import dotenv from 'dotenv'
import app from './app.js'
import connectDB from './config/db.js'
import seedAdmin from './config/seedAdmin.js'
import seedData     from './config/seedData.js'
import seedProducts from './config/seedProducts.js'

dotenv.config()

const PORT = process.env.PORT || 5000

connectDB()
  .then(async () => {
    await seedAdmin()
    await seedData()
    await seedProducts()

    app.listen(PORT, () => {
      console.log(`API running on port ${PORT}`)
    })
  })
  .catch((error) => {
    console.error('MongoDB connection failed:', error.message)
    process.exit(1)
  })
