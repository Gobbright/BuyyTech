export function slugifyProductName(name = '') {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

function parsePriceValue(price = '') {
  const numeric = Number.parseFloat(String(price).replace(/[^0-9.]/g, ''))
  return Number.isFinite(numeric) ? numeric : 0
}

export function getDiscountPercent(price, oldPrice) {
  const current = parsePriceValue(price)
  const previous = parsePriceValue(oldPrice)

  if (!current || !previous || previous <= current) {
    return null
  }

  return Math.round(((previous - current) / previous) * 100)
}
