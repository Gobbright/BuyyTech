import Order from '../../models/Order/Order.js'

const ORD_PREFIX = 'ORD-'
const ORD_START  = 1001

const getNextOrderId = async () => {
  const orders = await Order.find({ orderId: new RegExp(`^${ORD_PREFIX}\\d+$`) }).select('orderId')
  const max = orders.reduce((m, o) => {
    const n = Number(o.orderId.replace(ORD_PREFIX, ''))
    return Number.isFinite(n) ? Math.max(m, n) : m
  }, ORD_START - 1)
  let next = `${ORD_PREFIX}${max + 1}`
  while (await Order.exists({ orderId: next })) {
    next = `${ORD_PREFIX}${Number(next.replace(ORD_PREFIX, '')) + 1}`
  }
  return next
}

export const getAll = async (req, res, next) => {
  try { res.json(await Order.find().sort({ createdAt: -1 })) }
  catch (e) { next(e) }
}

export const getById = async (req, res, next) => {
  try {
    const o = await Order.findById(req.params.id)
    if (!o) { res.status(404); throw new Error('Order not found') }
    res.json(o)
  } catch (e) { next(e) }
}

export const create = async (req, res, next) => {
  try {
    const { customerName, customerEmail, customerPhone, address, items, subtotal, shipping, taxAmount, total, paymentMethod, notes, userId } = req.body
    if (!customerName || !customerEmail) { res.status(400); throw new Error('Name and email required') }
    if (!items?.length) { res.status(400); throw new Error('At least one item required') }
    const orderId = await getNextOrderId()
    const order   = await Order.create({ orderId, customerName, customerEmail, customerPhone: customerPhone||'', address: address||'', items, subtotal: subtotal||0, shipping: shipping||0, taxAmount: taxAmount||0, total, paymentMethod: paymentMethod||'COD', notes: notes||'', userId: userId||null })
    res.status(201).json(order)
  } catch (e) { next(e) }
}

export const updateStatus = async (req, res, next) => {
  try {
    const { status, paymentStatus } = req.body
    const update = {}
    if (status)        update.status        = status
    if (paymentStatus) update.paymentStatus = paymentStatus
    const order = await Order.findByIdAndUpdate(req.params.id, update, { new: true, runValidators: true })
    if (!order) { res.status(404); throw new Error('Order not found') }
    res.json(order)
  } catch (e) { next(e) }
}

/* Public: user looks up their own orders by email */
export const getByEmail = async (req, res, next) => {
  try {
    const { email } = req.params
    if (!email) { res.status(400); throw new Error('Email required') }
    const orders = await Order.find({ customerEmail: email.toLowerCase() }).sort({ createdAt: -1 })
    res.json(orders)
  } catch (e) { next(e) }
}

export const remove = async (req, res, next) => {
  try {
    const o = await Order.findByIdAndDelete(req.params.id)
    if (!o) { res.status(404); throw new Error('Order not found') }
    res.json({ message: 'Order deleted' })
  } catch (e) { next(e) }
}
