export function parsePrice(value) {
  const numeric = Number.parseFloat(String(value || '').replace(/[^0-9.]/g, ''))
  return Number.isFinite(numeric) ? numeric : 0
}

export function formatPrice(value) {
  return `$${value.toFixed(2)}`
}

export function calculateCartSummary(items = []) {
  const subtotal = items.reduce((sum, item) => sum + parsePrice(item.price) * (item.quantity || 1), 0)
  const shipping = 0
  const tax = subtotal * 0.05
  const total = subtotal + shipping + tax

  return { subtotal, shipping, tax, total }
}

export function buildOrderId() {
  const stamp = Date.now().toString().slice(-6)
  const random = Math.floor(Math.random() * 900 + 100)
  return `BT${stamp}${random}`
}
