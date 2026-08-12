import mongoose from 'mongoose'

const categorySchema = new mongoose.Schema(
  {
    categoryId: { type: String, trim: true, unique: true, sparse: true },
    name: { type: String, required: true, trim: true, unique: true },
    detail: { type: Number, default: 0 },
    status: { type: String, enum: ['Active', 'Inactive'], default: 'Active' },
  },
  { timestamps: true },
)

export default mongoose.model('Category', categorySchema)
