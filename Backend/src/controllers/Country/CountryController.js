import Country from '../../models/Country/Country.js'

const getAll = async (req, res, next) => {
  try {
    const items = await Country.find().sort({ createdAt: -1 })
    res.json(items)
  } catch (error) {
    next(error)
  }
}

const getById = async (req, res, next) => {
  try {
    const item = await Country.findById(req.params.id)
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
    const item = await Country.create(req.body)
    res.status(201).json(item)
  } catch (error) {
    next(error)
  }
}

const update = async (req, res, next) => {
  try {
    const item = await Country.findByIdAndUpdate(req.params.id, req.body, {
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
    const item = await Country.findByIdAndDelete(req.params.id)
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
