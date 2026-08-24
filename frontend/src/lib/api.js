const API_BASE = 'http://localhost:3000/api/v1'

export async function fetchMetrics() {
  const res = await fetch(`${API_BASE}/metrics`)
  if (!res.ok) throw new Error('Failed to fetch metrics')
  return res.json()
}

export async function fetchSubscriptions() {
  const res = await fetch(`${API_BASE}/subscriptions`)
  if (!res.ok) throw new Error('Failed to fetch subscriptions')
  return res.json()
}

export async function createSubscription(data) {
  const res = await fetch(`${API_BASE}/subscriptions`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  })
  if (!res.ok) throw new Error('Failed to create subscription')
  return res.json()
}

export async function toggleSubscriptionStatus({ id, status }) {
  const res = await fetch(`${API_BASE}/subscriptions/${id}/status`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status })
  })
  if (!res.ok) throw new Error('Failed to update status')
  return res.json()
}

export async function deleteSubscription(id) {
  const res = await fetch(`${API_BASE}/subscriptions/${id}`, {
    method: 'DELETE'
  })
  if (!res.ok) throw new Error('Failed to delete subscription')
}
