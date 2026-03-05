import { useParams, Link, useLocation } from 'react-router-dom'
import { formatPrice, formatDate } from '../utils.js'
import './OrderConfirmationPage.css'

const TAX_RATE = 0.08

export default function OrderConfirmationPage() {
  const { orderId } = useParams()
  const { state } = useLocation()

  const items = state?.items || []
  const order = state?.order || {}
  const passedTotal = state?.total

  const subtotal = items.reduce((sum, item) => {
    const price = item.price ?? item.unitPrice ?? item.jewelry?.price ?? 0
    const qty = item.qty || item.quantity || 1
    return sum + price * qty
  }, 0)
  const tax = subtotal * TAX_RATE
  const total = passedTotal ?? (subtotal + tax)

  const orderDate = order.created_at || order.createdAt || order.orderDate || new Date().toISOString()

  return (
    <div className="confirmation-page">
      <div className="container">
        <div className="confirmation-card">
          <div className="success-animation">
            <div className="success-circle">
              <svg className="checkmark" viewBox="0 0 52 52">
                <circle className="checkmark-circle" cx="26" cy="26" r="25" fill="none" />
                <path className="checkmark-check" fill="none" d="M14.1 27.2l7.1 7.2 16.7-16.8" />
              </svg>
            </div>
          </div>

          <h1 className="confirmation-heading">Order Confirmed!</h1>
          <p className="confirmation-sub">
            Thank you for your purchase. Your order has been placed successfully.
          </p>

          <div className="order-meta">
            <div className="order-meta-row">
              <span className="meta-label">Order ID</span>
              <span className="meta-value order-id">{orderId}</span>
            </div>
            <div className="order-meta-row">
              <span className="meta-label">Date</span>
              <span className="meta-value">{formatDate(orderDate)}</span>
            </div>
          </div>

          {items.length > 0 && (
            <div className="order-items-section">
              <h2 className="order-items-title">Items Ordered</h2>
              <div className="order-items-list">
                {items.map((item, idx) => {
                  const price = item.price ?? item.unitPrice ?? item.jewelry?.price ?? 0
                  const qty = item.qty || item.quantity || 1
                  const name = item.name || item.jewelry?.name || 'Jewelry Item'
                  return (
                    <div key={idx} className="order-item-row">
                      <span className="order-item-name">{name} <span className="order-item-qty">× {qty}</span></span>
                      <span className="order-item-price">{formatPrice(price * qty)}</span>
                    </div>
                  )
                })}
              </div>

              <div className="order-totals">
                <div className="total-row">
                  <span>Subtotal</span>
                  <span>{formatPrice(subtotal)}</span>
                </div>
                <div className="total-row">
                  <span>Tax (8%)</span>
                  <span>{formatPrice(tax)}</span>
                </div>
                <div className="total-divider" />
                <div className="total-row total-row--grand">
                  <span>Total Paid</span>
                  <span>{formatPrice(total)}</span>
                </div>
              </div>
            </div>
          )}

          <div className="confirmation-actions">
            <Link to="/orders" className="btn-primary">
              View Purchase History
            </Link>
            <Link to="/" className="btn-secondary">
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
