import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { getBag, createOrder } from '../api.js'
import { getClientId, formatPrice } from '../utils.js'
import { useBag } from '../context/BagContext.jsx'
import './CheckoutPage.css'

const TAX_RATE = 0.08

const EMPTY_FORM = {
  firstName: '',
  lastName: '',
  street: '',
  city: '',
  state: '',
  zip: '',
}

export default function CheckoutPage() {
  const [bagItems, setBagItems] = useState([])
  const [bagLoading, setBagLoading] = useState(true)
  const [form, setForm] = useState(EMPTY_FORM)
  const [errors, setErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState(null)
  const { refreshBag } = useBag()
  const navigate = useNavigate()

  useEffect(() => {
    const clientId = getClientId()
    getBag(clientId)
      .then((data) => setBagItems(Array.isArray(data) ? data : []))
      .catch(() => {})
      .finally(() => setBagLoading(false))
  }, [])

  const subtotal = bagItems.reduce((sum, item) => {
    const price = item.price ?? item.unitPrice ?? item.jewelry?.price ?? 0
    const qty = item.qty || item.quantity || 1
    return sum + price * qty
  }, 0)
  const tax = subtotal * TAX_RATE
  const total = subtotal + tax

  const validate = () => {
    const e = {}
    if (!form.firstName.trim()) e.firstName = 'First name is required.'
    if (!form.lastName.trim()) e.lastName = 'Last name is required.'
    if (!form.street.trim()) e.street = 'Street address is required.'
    if (!form.city.trim()) e.city = 'City is required.'
    if (!form.state.trim()) e.state = 'State is required.'
    if (!form.zip.trim()) e.zip = 'ZIP code is required.'
    else if (!/^\d{5}(-\d{4})?$/.test(form.zip.trim())) e.zip = 'Enter a valid ZIP code.'
    return e
  }

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
    setErrors((prev) => ({ ...prev, [name]: undefined }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const errs = validate()
    if (Object.keys(errs).length > 0) {
      setErrors(errs)
      return
    }
    setSubmitting(true)
    setSubmitError(null)
    try {
      const clientId = getClientId()
      const address = {
        firstName: form.firstName,
        lastName: form.lastName,
        street: form.street,
        city: form.city,
        state: form.state,
        zip: form.zip,
      }
      const orderItems = bagItems.map((item) => ({
        jewelryItemId: item.jewelry_item_id || item.jewelryItemId,
        qty: item.qty || item.quantity || 1,
      }))
      const result = await createOrder(clientId, orderItems, address)
      await refreshBag(clientId)
      const orderId = result.orderId || result.id || result._id || 'unknown'
      navigate(`/order-confirmation/${orderId}`, { state: { order: result, items: bagItems, total } })
    } catch (err) {
      setSubmitError('Failed to place your order. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="checkout-page">
      <div className="container">
        <h1 className="checkout-title">Checkout</h1>

        <div className="checkout-layout">
          <form className="checkout-form" onSubmit={handleSubmit} noValidate>
            <h2 className="form-section-title">Shipping Address</h2>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="firstName">First Name</label>
                <input
                  id="firstName"
                  name="firstName"
                  type="text"
                  value={form.firstName}
                  onChange={handleChange}
                  className={errors.firstName ? 'input-error' : ''}
                  placeholder="Jane"
                  autoComplete="given-name"
                />
                {errors.firstName && <span className="field-error">{errors.firstName}</span>}
              </div>
              <div className="form-group">
                <label htmlFor="lastName">Last Name</label>
                <input
                  id="lastName"
                  name="lastName"
                  type="text"
                  value={form.lastName}
                  onChange={handleChange}
                  className={errors.lastName ? 'input-error' : ''}
                  placeholder="Doe"
                  autoComplete="family-name"
                />
                {errors.lastName && <span className="field-error">{errors.lastName}</span>}
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="street">Street Address</label>
              <input
                id="street"
                name="street"
                type="text"
                value={form.street}
                onChange={handleChange}
                className={errors.street ? 'input-error' : ''}
                placeholder="123 Main St"
                autoComplete="street-address"
              />
              {errors.street && <span className="field-error">{errors.street}</span>}
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="city">City</label>
                <input
                  id="city"
                  name="city"
                  type="text"
                  value={form.city}
                  onChange={handleChange}
                  className={errors.city ? 'input-error' : ''}
                  placeholder="New York"
                  autoComplete="address-level2"
                />
                {errors.city && <span className="field-error">{errors.city}</span>}
              </div>
              <div className="form-group form-group--sm">
                <label htmlFor="state">State</label>
                <input
                  id="state"
                  name="state"
                  type="text"
                  value={form.state}
                  onChange={handleChange}
                  className={errors.state ? 'input-error' : ''}
                  placeholder="NY"
                  maxLength={2}
                  autoComplete="address-level1"
                />
                {errors.state && <span className="field-error">{errors.state}</span>}
              </div>
              <div className="form-group form-group--sm">
                <label htmlFor="zip">ZIP Code</label>
                <input
                  id="zip"
                  name="zip"
                  type="text"
                  value={form.zip}
                  onChange={handleChange}
                  className={errors.zip ? 'input-error' : ''}
                  placeholder="10001"
                  maxLength={10}
                  autoComplete="postal-code"
                />
                {errors.zip && <span className="field-error">{errors.zip}</span>}
              </div>
            </div>

            {submitError && <div className="error-message">{submitError}</div>}

            <button type="submit" className="place-order-btn btn-primary" disabled={submitting || bagItems.length === 0}>
              {submitting ? 'Placing Order…' : 'Place Order'}
            </button>
          </form>

          <div className="checkout-summary">
            <h2 className="summary-title">Order Summary</h2>

            {bagLoading ? (
              <div className="spinner" />
            ) : (
              <>
                <div className="checkout-items">
                  {bagItems.map((item, idx) => {
                    const price = item.price ?? item.unitPrice ?? item.jewelry?.price ?? 0
                    const qty = item.qty || item.quantity || 1
                    const name = item.name || item.jewelry?.name || 'Jewelry Item'
                    return (
                      <div key={idx} className="checkout-item-row">
                        <span className="checkout-item-name">{name} × {qty}</span>
                        <span className="checkout-item-price">{formatPrice(price * qty)}</span>
                      </div>
                    )
                  })}
                </div>
                <div className="summary-divider" />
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
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
