import SubCategory from '../../models/SubCategory/SubCategory.js'
import { ensureUniqueName, getNextCode, requireFields } from '../../validations/commonValidation.js'

const preparePayload = async (body, currentId = null) => {
  requireFields(body, ['name', 'detail'])
  await ensureUniqueName(SubCategory, body.name, currentId, { detail: body.detail })

  return {
    ...body,
    subCategoryId: body.subCategoryId || (currentId ? undefined : await getNextCode(SubCategory, 'subCategoryId', 'SC-')),
  }
}

const getAll = async (req, res, next) => {
  try {
    const items = await SubCategory.find().sort({ createdAt: -1 })
    res.json(items)
  } catch (error) {
    next(error)
  }
}

const getById = async (req, res, next) => {
  try {
    const item = await SubCategory.findById(req.params.id)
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
    const item = await SubCategory.create(payload)
    res.status(201).json(item)
  } catch (error) {
    next(error)
  }
}

const update = async (req, res, next) => {
  try {
    const payload = await preparePayload(req.body, req.params.id)
    if (!payload.subCategoryId) delete payload.subCategoryId

    const item = await SubCategory.findByIdAndUpdate(req.params.id, payload, {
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
    const item = await SubCategory.findByIdAndDelete(req.params.id)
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
