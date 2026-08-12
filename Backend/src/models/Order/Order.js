import mongoose from 'mongoose'

const itemSchema = new mongoose.Schema({
  productId: { type: String, default: '' },
  name:      { type: String, required: true },
  image:     { type: String, default: '' },
  qty:       { type: Number, required: true, min: 1 },
  price:     { type: Number, required: true, min: 0 },
  total:     { type: Number, required: true, min: 0 },
}, { _id: false })

const orderSchema = new mongoose.Schema({
  orderId:         { type: String, unique: true },
  customerName:    { type: String, required: true, trim: true },
  customerEmail:   { type: String, required: true, trim: true, lowercase: true },
  customerPhone:   { type: String, default: '' },
  address:         { type: String, default: '' },
  items:           { type: [itemSchema], default: [] },
  subtotal:        { type: Number, default: 0 },
  shipping:        { type: Number, default: 0 },
  taxAmount:       { type: Number, default: 0 },
  total:           { type: Number, required: true },
  status:          { type: String, enum: ['New','Processing','Shipped','Delivered','Cancelled'], default: 'New' },
  paymentMethod:   { type: String, enum: ['COD','Online'], default: 'COD' },
  paymentStatus:   { type: String, enum: ['Pending','Paid'], default: 'Pending' },
  notes:           { type: String, default: '' },
  userId:          { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
}, { timestamps: true })

export default mongoose.model('Order', orderSchema)
