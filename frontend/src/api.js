const BASE_URL = '/api'

async function request(path, options = {}) {
  const res = await fetch(`${BASE_URL}${path}`, {
    headers: { 'Content-Type': 'application/json', ...options.headers },
    ...options,
  })
  if (!res.ok) {
    const errorBody = await res.text().catch(() => 'Unknown error')
    throw new Error(`API error ${res.status}: ${errorBody}`)
  }
  const json = await res.json()
  // Unwrap the standard { success, data } envelope
  if (json && typeof json === 'object' && 'success' in json && 'data' in json) {
    return json.data
  }
  return json
}

export function getInventory(params = {}) {
  const query = new URLSearchParams()
  Object.entries(params).forEach(([key, val]) => {
    if (val !== undefined && val !== null && val !== '') {
      query.append(key, val)
    }
  })
  const qs = query.toString()
  return request(`/inventory${qs ? `?${qs}` : ''}`)
}

export function getBag(clientId) {
  return request(`/bag?clientId=${encodeURIComponent(clientId)}`)
}

export function addToBag(clientId, jewelryItemId, qty = 1) {
  return request('/bag/items', {
    method: 'POST',
    body: JSON.stringify({ clientId, jewelryItemId, qty }),
  })
}

export function updateBagItem(itemId, qty) {
  return request(`/bag/items/${itemId}`, {
    method: 'PUT',
    body: JSON.stringify({ qty }),
  })
}

export function removeBagItem(itemId) {
  return request(`/bag/items/${itemId}`, {
    method: 'DELETE',
  })
}

export function createOrder(clientId, items, address) {
  return request('/orders', {
    method: 'POST',
    body: JSON.stringify({ clientId, items, address }),
  })
}

export function getOrders(clientId) {
  return request(`/orders?clientId=${encodeURIComponent(clientId)}`)
}

export function getRecommendations(clientId, preferences = {}) {
  return request('/recommendations', {
    method: 'POST',
    body: JSON.stringify({ clientId, preferences }),
  })
}
