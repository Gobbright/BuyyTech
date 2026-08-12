import mongoose from 'mongoose'

const subCategorySchema = new mongoose.Schema(
  {
    subCategoryId: { type: String, trim: true, unique: true, sparse: true },
    name: { type: String, required: true, trim: true },
    detail: { type: String, required: true, trim: true },
    status: { type: String, enum: ['Active', 'Inactive'], default: 'Active' },
  },
  { timestamps: true },
)

export default mongoose.model('SubCategory', subCategorySchema)
