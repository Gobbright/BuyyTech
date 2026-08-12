import { STORAGE_KEYS } from './constants/storageKeys'

const BASE = (import.meta.env.VITE_API_URL || '/api').replace(/\/$/, '')

function getToken() {
  try {
    return localStorage.getItem(STORAGE_KEYS.TOKEN)
      || JSON.parse(localStorage.getItem(STORAGE_KEYS.USER) || 'null')?.token
      || null
  } catch { return null }
}

function authHeaders() {
  const token = getToken()
  return token
    ? { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }
    : { 'Content-Type': 'application/json' }
}

async function request(method, resource, body, id) {
  const url = id ? `${BASE}${resource}/${id}` : `${BASE}${resource}`
  const res = await fetch(url, {
    method,
    headers: authHeaders(),
    ...(body ? { body: JSON.stringify(body) } : {}),
  })
  const ct = res.headers.get('content-type') || ''
  const data = ct.includes('application/json') ? await res.json() : null
  if (!res.ok) throw new Error(data?.message || `Request failed (${res.status})`)
  return data
}

export const fetchItems  = (resource)              => request('GET',    resource)
export const createItem  = (resource, payload)     => request('POST',   resource, payload)
export const updateItem  = (resource, id, payload) => request('PUT',    resource, payload, id)
export const deleteItem  = (resource, id)          => request('DELETE', resource, null,    id)

/* ── FormData upload (for product images via multer) ── */
export async function sendFormData(method, resource, formData, id) {
  const url = id ? `${BASE}${resource}/${id}` : `${BASE}${resource}`
  const token = getToken()
  const res = await fetch(url, {
    method,
    headers: token ? { Authorization: `Bearer ${token}` } : {},
    body: formData,
  })
  const ct = res.headers.get('content-type') || ''
  const data = ct.includes('application/json') ? await res.json() : null
  if (!res.ok) throw new Error(data?.message || `Request failed (${res.status})`)
  return data
}

/* ── Asset URL helper ── */
const ASSET_BASE = BASE.replace(/\/api$/, '')
export function getAssetUrl(path) {
  if (!path) return ''
  if (/^https?:\/\//.test(path)) return path
  if (path.startsWith('blob:') || path.startsWith('data:')) return path
  return `${ASSET_BASE}${path.startsWith('/') ? '' : '/'}${path}`
}
