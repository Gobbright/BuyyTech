import Product from '../../models/Product/Product.js'
import { ensureUniqueName, requireFields } from '../../validations/commonValidation.js'

const PRODUCT_ID_PREFIX = 'P-'
const PRODUCT_ID_START = 1001

const getNextProductId = async () => {
  const products = await Product.find({ productId: new RegExp(`^${PRODUCT_ID_PREFIX}\\d+$`) }).select('productId')
  const max = products.reduce((m, p) => {
    const n = Number(p.productId.replace(PRODUCT_ID_PREFIX, ''))
    return Number.isFinite(n) ? Math.max(m, n) : m
  }, PRODUCT_ID_START - 1)

  let next = `${PRODUCT_ID_PREFIX}${max + 1}`
  while (await Product.exists({ productId: next })) {
    next = `${PRODUCT_ID_PREFIX}${Number(next.replace(PRODUCT_ID_PREFIX, '')) + 1}`
  }
  return next
}

const buildPayload = async (body, files = [], { keepExistingId = false, currentId = null } = {}) => {
  requireFields(body, ['name', 'brand', 'category', 'subCategory'])
  await ensureUniqueName(Product, body.name, currentId)

  const newPaths = (files || []).map(f => `/uploads/products/${f.filename}`)
  const existing = (() => { try { return JSON.parse(body.existingImages || '[]') } catch { return [] } })()
  const images = [...existing, ...newPaths]

  return {
    productId:        keepExistingId ? body.productId : await getNextProductId(),
    name:             String(body.name || '').trim(),
    brand:            body.brand,
    category:         body.category,
    subCategory:      body.subCategory,
    image:            images[0] || '',
    images,
    imageAlt:         body.imageAlt || String(body.name || '').trim(),
    descriptionShort: body.descriptionShort || '',
    descriptionLong:  body.descriptionLong  || '',
    blog:             body.blog || '',
    mrp:      Number(body.mrp      || 0),
    price:    Number(body.price    || 0),
    discount: Number(body.discount || 0),
    tax:      Number(body.tax      || 0),
    stock:    Number(body.stock    || 0),
    status:   body.status === '0' || body.status === 0 ? 0 : 1,
  }
}

const getAll = async (req, res, next) => {
  try {
    const query = { status: { $ne: 0 } }
    if (req.query.category) {
      query.category = new RegExp(`^${req.query.category.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i')
    }
    if (req.query.search) {
      const s = req.query.search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
      query.$or = [
        { name:        new RegExp(s, 'i') },
        { brand:       new RegExp(s, 'i') },
        { category:    new RegExp(s, 'i') },
        { subCategory: new RegExp(s, 'i') },
      ]
    }
    res.json(await Product.find(query).sort({ createdAt: -1 }))
  } catch (e) { next(e) }
}

const getDeleted = async (req, res, next) => {
  try {
    res.json(await Product.find({ status: 0 }).sort({ updatedAt: -1 }))
  } catch (e) { next(e) }
}

const getById = async (req, res, next) => {
  try {
    const item = await Product.findById(req.params.id)
    if (!item) { res.status(404); throw new Error('Item not found') }
    res.json(item)
  } catch (e) { next(e) }
}

const create = async (req, res, next) => {
  try {
    const payload = await buildPayload(req.body, req.files)
    res.status(201).json(await Product.create(payload))
  } catch (e) { next(e) }
}

const update = async (req, res, next) => {
  try {
    const payload = await buildPayload(req.body, req.files, { keepExistingId: true, currentId: req.params.id })
    if (!payload.productId) delete payload.productId
    const item = await Product.findByIdAndUpdate(req.params.id, payload, { new: true, runValidators: true })
    if (!item) { res.status(404); throw new Error('Item not found') }
    res.json(item)
  } catch (e) { next(e) }
}

const remove = async (req, res, next) => {
  try {
    const item = await Product.findByIdAndUpdate(req.params.id, { status: 0 }, { new: true, runValidators: true })
    if (!item) { res.status(404); throw new Error('Item not found') }
    res.json(item)
  } catch (e) { next(e) }
}

const permanentRemove = async (req, res, next) => {
  try {
    const item = await Product.findByIdAndDelete(req.params.id)
    if (!item) { res.status(404); throw new Error('Item not found') }
    res.json({ message: 'Item permanently deleted' })
  } catch (e) { next(e) }
}

export default { getAll, getDeleted, getById, create, update, remove, permanentRemove }
