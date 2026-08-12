import Brand from '../../models/Brand/Brand.js'
import { ensureUniqueName, getNextCode, requireFields } from '../../validations/commonValidation.js'

const preparePayload = async (body, currentId = null) => {
  requireFields(body, ['name'])
  await ensureUniqueName(Brand, body.name, currentId)

  return {
    ...body,
    brandId: body.brandId || (currentId ? undefined : await getNextCode(Brand, 'brandId', 'B-')),
    detail: 0,
  }
}

const getAll = async (req, res, next) => {
  try {
    const items = await Brand.find().sort({ createdAt: -1 })
    res.json(items)
  } catch (error) {
    next(error)
  }
}

const getById = async (req, res, next) => {
  try {
    const item = await Brand.findById(req.params.id)
    if (!item) {
      res.status(404)
      throw new Error('Item not found')
    }
    res.json(item)
  } catch (error) {
    next(error)
  }
}

const create = async (req, res, next) => {
  try {
    const payload = await preparePayload(req.body)
    const item = await Brand.create(payload)
    res.status(201).json(item)
  } catch (error) {
    next(error)
  }
}

const update = async (req, res, next) => {
  try {
    const payload = await preparePayload(req.body, req.params.id)
    if (!payload.brandId) delete payload.brandId

    const item = await Brand.findByIdAndUpdate(req.params.id, payload, {
      new: true,
      runValidators: true,
    })
    if (!item) {
      res.status(404)
      throw new Error('Item not found')
    }
    res.json(item)
  } catch (error) {
    next(error)
  }
}

const remove = async (req, res, next) => {
  try {
    const item = await Brand.findByIdAndDelete(req.params.id)
    if (!item) {
      res.status(404)
      throw new Error('Item not found')
    }
    res.json({ message: 'Item deleted' })
  } catch (error) {
    next(error)
  }
}

export default { getAll, getById, create, update, remove }
