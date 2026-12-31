// Owner: 2418747 (Nazim bin Azman) — Feature 10: Promotions

import { useState } from 'react'
import { useSubscription } from '../../hooks/useSubscription.js'
import {
  subscribeToVendorPromos,
  createPromo,
  togglePromoActive,
  deletePromo,
} from './promosService.js'

const EMPTY_FORM = {
  code: '',
  discountType: 'percent',
  discountValue: '',
  minSpend: '',
  expiresAt: '',
}

function formatExpiry(expiresAt) {
  if (!expiresAt) return 'No expiry'
  const date = typeof expiresAt.toDate === 'function' ? expiresAt.toDate() : new Date(expiresAt)
  return Number.isNaN(date.getTime()) ? 'No expiry' : `Expires ${date.toLocaleDateString()}`
}

function formatDiscount(promo) {
  return promo.discountType === 'percent'
    ? `${promo.discountValue}% off`
    : `RM ${Number(promo.discountValue).toFixed(2)} off`
}

function VendorPromos({ vendor }) {
  const { data: promos } = useSubscription(subscribeToVendorPromos, [vendor?.id], [])
  const [values, setValues] = useState(EMPTY_FORM)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  if (!vendor) return null

  function handleChange(e) {
    const { name, value } = e.target
    setValues((prev) => ({
      ...prev,
      [name]: name === 'code' ? value.toUpperCase() : value,
    }))
  }

  async function handleCreate(e) {
    e.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      await createPromo(vendor, values)
      setValues(EMPTY_FORM)
    } catch (err) {
      setError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  async function handleToggle(promo) {
    setError('')
    try {
      await togglePromoActive(promo.id, !promo.active)
    } catch (err) {
      setError(err.message)
    }
  }

  async function handleDelete(promoId) {
    setError('')
    try {
      await deletePromo(promoId)
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <section>
      <h3 className="section-title">Promotions</h3>
      <div className="dash-grid">
        <div className="card">
          {promos.length === 0 ? (
            <p className="muted">No promo codes yet. Create one to offer discounts.</p>
          ) : (
            <ul className="cart-list">
              {promos.map((promo) => (
                <li key={promo.id} className="cart-line">
                  <div>
                    <p className="cart-name">
                      <span className="tag">{promo.code ?? promo.id}</span>{' '}
                      {formatDiscount(promo)}
                    </p>
                    <p className="muted">
                      {promo.minSpend > 0 ? `Min RM ${Number(promo.minSpend).toFixed(2)} · ` : ''}
                      {formatExpiry(promo.expiresAt)}
                    </p>
                  </div>
                  <label>
                    <input
                      type="checkbox"
                      checked={Boolean(promo.active)}
                      onChange={() => handleToggle(promo)}
                    />{' '}
                    Active
                  </label>
                  <button
                    type="button"
                    className="link danger"
                    onClick={() => handleDelete(promo.id)}
                  >
                    Delete
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <form className="card form" onSubmit={handleCreate}>
          <h3>Create promo code</h3>
          <label htmlFor="promo-code">Promo code</label>
          <input
            id="promo-code"
            name="code"
            placeholder="e.g. SAVE10"
            value={values.code}
            onChange={handleChange}
          />

          <label htmlFor="promo-type">Discount type</label>
          <select
            id="promo-type"
            name="discountType"
            value={values.discountType}
            onChange={handleChange}
          >
            <option value="percent">Percentage (%)</option>
            <option value="fixed">Fixed amount (RM)</option>
          </select>

          <label htmlFor="promo-value">
            {values.discountType === 'percent' ? 'Discount (%)' : 'Discount (RM)'}
          </label>
          <input
            id="promo-value"
            name="discountValue"
            type="number"
            min="0.01"
            step="0.01"
            placeholder={values.discountType === 'percent' ? '10' : '5.00'}
            value={values.discountValue}
            onChange={handleChange}
          />

          <label htmlFor="promo-min-spend">Minimum spend (RM, optional)</label>
          <input
            id="promo-min-spend"
            name="minSpend"
            type="number"
            min="0"
            step="0.01"
            placeholder="0.00"
            value={values.minSpend}
            onChange={handleChange}
          />

          <label htmlFor="promo-expiry">Expiry date (optional)</label>
          <input
            id="promo-expiry"
            name="expiresAt"
            type="date"
            value={values.expiresAt}
            onChange={handleChange}
          />

          {error && <p className="field-error" role="alert">{error}</p>}
          <button type="submit" className="btn" disabled={submitting}>
            {submitting ? 'Creating…' : 'Create promo'}
          </button>
        </form>
      </div>
    </section>
  )
}

export default VendorPromos
