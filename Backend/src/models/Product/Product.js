import mongoose from 'mongoose'

const productSchema = new mongoose.Schema(
  {
    productId: { type: String, trim: true, unique: true, sparse: true },
    name: { type: String, required: true, trim: true },
    brand: { type: String, required: true, trim: true },
    category: { type: String, required: true, trim: true },
    subCategory: { type: String, required: true, trim: true },
    image: { type: String, default: '' },
    images: { type: [String], default: [] },
    imageAlt: { type: String, default: '' },
    descriptionShort: { type: String, default: '' },
    descriptionLong: { type: String, default: '' },
    blog: { type: String, default: '' },
    mrp: { type: Number, default: 0 },
    price: { type: Number, required: true, default: 0 },
    discount: { type: Number, default: 0 },
    tax: { type: Number, default: 0 },
    stock: { type: Number, default: 0 },
    status: { type: Number, enum: [0, 1], default: 1 },
  },
  { timestamps: true },
)

export default mongoose.model('Product', productSchema)
