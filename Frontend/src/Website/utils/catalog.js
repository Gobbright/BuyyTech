import { apiRequest, assetUrl } from '../../utils/api'

export const slugifyCategory = (value = '') =>
  String(value)
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')

export const activeSubcategories = (category = {}) =>
  (category.subcategories || [])
    .filter((subcategory) => typeof subcategory === 'string' || Number(subcategory.status ?? 1) === 1)
    .map((subcategory) => (typeof subcategory === 'string' ? subcategory : subcategory.name))
    .filter(Boolean)

export const normalizeCategory = (category = {}) => ({
  ...category,
  slug: slugifyCategory(category.name),
  subcategories: activeSubcategories(category),
  image: assetUrl(category.image),
})

const formatInr = (value) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Number(value || 0))

export const normalizeCatalogProduct = (product = {}) => ({
  ...product,
  image: assetUrl(product.image || product.images?.[0]),
  images: (product.images || []).map(assetUrl),
  spec: product.subcategory || 'BuyyTech product',
  price: formatInr(product.price),
  oldPrice: Number(product.originalPrice || 0) > Number(product.price || 0)
    ? formatInr(product.originalPrice)
    : '',
  rating: Number(product.averageRating || 0) || 5,
  reviews: Number(product.reviewCount || 0),
})

export const loadCatalogCategories = async () => {
  const result = await apiRequest('/categories')
  return (result.data || []).map(normalizeCategory)
}

export const loadCatalogProducts = async (category = '') => {
  const query = category ? '?category=' + encodeURIComponent(category) : ''
  const result = await apiRequest('/products' + query)
  return (result.data || []).map(normalizeCatalogProduct)
}

export const loadCatalogProduct = async (identifier) => {
  const result = await apiRequest('/products/' + encodeURIComponent(identifier))
  return normalizeCatalogProduct(result.data || {})
}
