import mongoose from 'mongoose'

const itemSchema = new mongoose.Schema({
  name:     { type: String, required: true },
  qty:      { type: Number, required: true, min: 1 },
  price:    { type: Number, required: true, min: 0 },
  total:    { type: Number, required: true, min: 0 },
}, { _id: false })

const billSchema = new mongoose.Schema({
  billId:           { type: String, unique: true },
  customerName:     { type: String, required: true, trim: true },
  customerEmail:    { type: String, required: true, trim: true, lowercase: true },
  customerPhone:    { type: String, default: '' },
  customerAddress:  { type: String, default: '' },
  items:            { type: [itemSchema], default: [] },
  subtotal:         { type: Number, default: 0 },
  taxPercent:       { type: Number, default: 0 },
  taxAmount:        { type: Number, default: 0 },
  discount:         { type: Number, default: 0 },
  total:            { type: Number, default: 0 },
  status:           { type: String, enum: ['draft','sent','paid','cancelled'], default: 'draft' },
  note:             { type: String, default: '' },
}, { timestamps: true })

export default mongoose.model('Bill', billSchema)
