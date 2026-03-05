import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { getBag, updateBagItem, removeBagItem } from '../api.js'
import { getClientId, formatPrice } from '../utils.js'
import { useBag } from '../context/BagContext.jsx'
import './BagPage.css'

const TAX_RATE = 0.08

export default function BagPage() {
  const [bagItems, setBagItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [updatingId, setUpdatingId] = useState(null)
  const { refreshBag } = useBag()

  const fetchBag = async () => {
    setLoading(true)
    setError(null)
    try {
      const clientId = getClientId()
      const data = await getBag(clientId)
      setBagItems(Array.isArray(data) ? data : [])
    } catch {
      setError('Failed to load your bag. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchBag()
  }, [])

  const handleUpdateQty = async (item, delta) => {
    const newQty = (item.qty || item.quantity || 1) + delta
    if (newQty < 1) return handleRemove(item)
    const id = item.id || item.bagItemId || item._id
    setUpdatingId(id)
    try {
      await updateBagItem(id, newQty)
      await fetchBag()
      await refreshBag(getClientId())
    } catch {
      setError('Could not update quantity.')
    } finally {
      setUpdatingId(null)
    }
  }

  const handleRemove = async (item) => {
    const id = item.id || item.bagItemId || item._id
    setUpdatingId(id)
    try {
      await removeBagItem(id)
      await fetchBag()
      await refreshBag(getClientId())
    } catch {
      setError('Could not remove item.')
    } finally {
      setUpdatingId(null)
    }
  }

  const subtotal = bagItems.reduce((sum, item) => {
    const price = item.price ?? item.unitPrice ?? item.jewelry?.price ?? 0
    const qty = item.qty || item.quantity || 1
    return sum + price * qty
  }, 0)

  const tax = subtotal * TAX_RATE
  const total = subtotal + tax

  if (loading) return <div className="container"><div className="spinner" /></div>

  return (
    <div className="bag-page">
      <div className="container">
        <h1 className="bag-title">My Bag</h1>

        {error && <div className="error-message">{error}</div>}

        {!loading && bagItems.length === 0 && (
          <div className="empty-state">
            <h3>Your bag is empty</h3>
            <p>Discover our beautiful collection and add something special.</p>
            <Link to="/" className="btn-primary" style={{ display: 'inline-block' }}>
              Continue Shopping
            </Link>
          </div>
        )}

        {bagItems.length > 0 && (
          <div className="bag-layout">
            <div className="bag-items">
              {bagItems.map((item) => {
                const id = item.id || item.bagItemId || item._id
                const qty = item.qty || item.quantity || 1
                const price = item.price ?? item.unitPrice ?? item.jewelry?.price ?? 0
                const name = item.name || item.jewelry?.name || 'Jewelry Item'
                const material = item.material || item.jewelry?.material || ''
                const imageUrl = item.image_url || item.imageUrl || `https://placehold.co/80x80/f8f4ef/c9a84c?text=${encodeURIComponent(name)}`

                return (
                  <div key={id} className={`bag-item${updatingId === id ? ' bag-item--updating' : ''}`}>
                    <img src={imageUrl} alt={name} className="bag-item-img" />
                    <div className="bag-item-details">
                      <p className="bag-item-name">{name}</p>
                      {material && <p className="bag-item-meta">{material}</p>}
                      <p className="bag-item-price">{formatPrice(price)}</p>
                    </div>
                    <div className="bag-item-qty">
                      <button
                        className="qty-btn"
                        onClick={() => handleUpdateQty(item, -1)}
                        disabled={updatingId === id}
                        aria-label="Decrease quantity"
                      >−</button>
                      <span className="qty-value">{qty}</span>
                      <button
                        className="qty-btn"
                        onClick={() => handleUpdateQty(item, 1)}
                        disabled={updatingId === id}
                        aria-label="Increase quantity"
                      >+</button>
                    </div>
                    <p className="bag-item-line-total">{formatPrice(price * qty)}</p>
                    <button
                      className="bag-remove-btn"
                      onClick={() => handleRemove(item)}
                      disabled={updatingId === id}
                      aria-label={`Remove ${name}`}
                    >✕</button>
                  </div>
                )
              })}
            </div>

            <div className="bag-summary">
              <h2 className="summary-title">Order Summary</h2>
              <div className="summary-row">
                <span>Subtotal</span>
                <span>{formatPrice(subtotal)}</span>
              </div>
              <div className="summary-row">
                <span>Tax (8%)</span>
                <span>{formatPrice(tax)}</span>
              </div>
              <div className="summary-divider" />
              <div className="summary-row summary-total">
                <span>Total</span>
                <span>{formatPrice(total)}</span>
              </div>
              <Link
                to="/checkout"
                className={`checkout-btn btn-primary${bagItems.length === 0 ? ' disabled' : ''}`}
              >
                Proceed to Checkout
              </Link>
              <Link to="/" className="continue-link">← Continue Shopping</Link>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
