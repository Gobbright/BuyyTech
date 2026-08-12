export const normalizeText = (value) => String(value || '').trim()

export const requireFields = (body, fields) => {
  const missingField = fields.find((field) => !normalizeText(body[field]))

  if (missingField) {
    const error = new Error(`${missingField} is required`)
    error.statusCode = 400
    throw error
  }
}

export const ensureUniqueName = async (Model, name, currentId = null, extraQuery = {}) => {
  const normalizedName = normalizeText(name)
  const query = {
    ...extraQuery,
    name: new RegExp(`^${normalizedName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i'),
  }

  if (currentId) {
    query._id = { $ne: currentId }
  }

  const existing = await Model.findOne(query).select('_id name')
  if (existing) {
    const error = new Error(`${normalizedName} already exists`)
    error.statusCode = 400
    throw error
  }
}

export const getNextCode = async (Model, field, prefix, start = 1001) => {
  const records = await Model.find({ [field]: new RegExp(`^${prefix}\\d+$`) }).select(field)
  const maxNumber = records.reduce((max, record) => {
    const number = Number(String(record[field] || '').replace(prefix, ''))

    return Number.isFinite(number) ? Math.max(max, number) : max
  }, start - 1)

  return `${prefix}${maxNumber + 1}`
}
