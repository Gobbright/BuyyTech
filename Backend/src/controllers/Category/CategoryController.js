import Category from '../../models/Category/Category.js'
import { ensureUniqueName, getNextCode, requireFields } from '../../validations/commonValidation.js'

const preparePayload = async (body, currentId = null) => {
  requireFields(body, ['name'])
  await ensureUniqueName(Category, body.name, currentId)

  return {
    ...body,
    categoryId: body.categoryId || (currentId ? undefined : await getNextCode(Category, 'categoryId', 'C-')),
    detail: 0,
  }
}

const getAll = async (req, res, next) => {
  try {
    const items = await Category.find().sort({ createdAt: -1 })
    res.json(items)
  } catch (error) {
    next(error)
  }
}

const getById = async (req, res, next) => {
  try {
    const item = await Category.findById(req.params.id)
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
    const item = await Category.create(payload)
    res.status(201).json(item)
  } catch (error) {
    next(error)
  }
}

const update = async (req, res, next) => {
  try {
    const payload = await preparePayload(req.body, req.params.id)
    if (!payload.categoryId) delete payload.categoryId

    const item = await Category.findByIdAndUpdate(req.params.id, payload, {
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
    const item = await Category.findByIdAndDelete(req.params.id)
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
