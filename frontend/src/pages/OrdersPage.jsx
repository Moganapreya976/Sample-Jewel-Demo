import { useState, useEffect } from 'react'
import { getOrders } from '../api.js'
import { getClientId, formatPrice, formatDate } from '../utils.js'
import './OrdersPage.css'

const STATUS_STAGES = ['Pending', 'Processing', 'Shipped', 'Delivered']

function getStageIndex(status) {
  if (!status) return 0
  const norm = status.charAt(0).toUpperCase() + status.slice(1).toLowerCase()
  const idx = STATUS_STAGES.findIndex((s) => s.toLowerCase() === norm.toLowerCase())
  return idx >= 0 ? idx : 0
}

function StatusStepper({ status }) {
  const current = getStageIndex(status)
  return (
    <div className="status-stepper">
      {STATUS_STAGES.map((stage, idx) => (
        <div key={stage} className={`stepper-step${idx <= current ? ' active' : ''}${idx === current ? ' current' : ''}`}>
          <div className="stepper-dot" />
          {idx < STATUS_STAGES.length - 1 && <div className={`stepper-line${idx < current ? ' active' : ''}`} />}
          <span className="stepper-label">{stage}</span>
        </div>
      ))}
    </div>
  )
}

export default function OrdersPage() {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    const clientId = getClientId()
    getOrders(clientId)
      .then((data) => {
        const list = Array.isArray(data) ? data : []
        list.sort((a, b) => new Date(b.created_at || b.createdAt || 0) - new Date(a.created_at || a.createdAt || 0))
        setOrders(list)
      })
      .catch(() => setError('Failed to load your orders.'))
      .finally(() => setLoading(false))
  }, [])

  return (
    <div className="orders-page">
      <div className="container">
        <h1 className="orders-title">Purchase History</h1>

        {loading && <div className="spinner" />}
        {!loading && error && <div className="error-message">{error}</div>}

        {!loading && !error && orders.length === 0 && (
          <div className="empty-state">
            <h3>No orders yet</h3>
            <p>Your purchase history will appear here once you place an order.</p>
          </div>
        )}

        {!loading && orders.map((order) => {
          const orderId = order.id || order.orderId || order._id || '—'
          const shortId = String(orderId).slice(0, 8) + '…'
          const status = order.status || 'Pending'
          const orderDate = order.created_at || order.createdAt || order.orderDate
          const items = order.items || order.orderItems || []
          const total = order.total || order.totalAmount || items.reduce((sum, item) => {
            const price = item.price ?? item.unitPrice ?? 0
            const qty = item.qty || item.quantity || 1
            return sum + price * qty
          }, 0)

          return (
            <div key={orderId} className="order-card">
              <div className="order-card-header">
                <div className="order-header-left">
                  <span className="order-label">Order</span>
                  <span className="order-short-id" title={orderId}>#{shortId}</span>
                  {orderDate && (
                    <span className="order-date">{formatDate(orderDate)}</span>
                  )}
                </div>
                <div className="order-header-right">
                  <span className={`status-badge status-${status.toLowerCase()}`}>{status}</span>
                  <span className="order-total">{formatPrice(total)}</span>
                </div>
              </div>

              <StatusStepper status={status} />

              {items.length > 0 && (
                <div className="order-items-compact">
                  {items.map((item, idx) => {
                    const name = item.name_snapshot || item.name || 'Jewelry Item'
                    const qty = item.qty || item.quantity || 1
                    return (
                      <span key={idx} className="order-item-chip">
                        {name} × {qty}
                      </span>
                    )
                  })}
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
