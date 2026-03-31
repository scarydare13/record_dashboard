// ── API CLIENT ──────────────────────────────────────────────────────
// All calls go through Vite's dev proxy → /api → http://127.0.0.1:8000/api

const BASE = '/api'

async function get(url) {
  const res = await fetch(url)
  if (!res.ok) throw new Error(`${res.status} ${res.statusText}`)
  return res.json()
}

export const getCategories = () =>
  get(`${BASE}/categories`)

export const getCategoryDetail = (catId) =>
  get(`${BASE}/categories/${catId}`)

export const getSubcategoryContacts = (catId, subId, params = {}) => {
  const q = new URLSearchParams(params).toString()
  return get(`${BASE}/categories/${catId}/subcategories/${subId}/contacts${q ? '?' + q : ''}`)
}

export const getAllContacts = (params = {}) => {
  const q = new URLSearchParams(params).toString()
  return get(`${BASE}/contacts/all${q ? '?' + q : ''}`)
}

export const getStats = () =>
  get(`${BASE}/contacts/stats`)
