// Owner: 2418747 (Nazim bin Azman) — Feature 10: Promotions

import { useEffect, useState } from 'react'
import { calculateDiscount, validatePromo } from './promosService.js'

function PromoInput({ cart, appliedPromo, onApplyPromo, onRemovePromo }) {
  const [code, setCode] = useState('')
  const [error, setError] = useState('')
  const [checking, setChecking] = useState(false)

  useEffect(() => {
    if (!appliedPromo?.promo) return
    const vendorSubtotal = (cart ?? [])
      .filter((line) => line.item?.vendorId === appliedPromo.vendorId)
      .reduce((sum, line) => sum + line.item.price * line.qty, 0)

    const minSpend = Number(appliedPromo.promo.minSpend) || 0
    if (vendorSubtotal <= 0 || (minSpend > 0 && vendorSubtotal < minSpend)) {
      onRemovePromo()
      return
    }

    const nextDiscount = calculateDiscount(appliedPromo.promo, vendorSubtotal)
    if (nextDiscount !== appliedPromo.discountAmount) {
      onApplyPromo({ ...appliedPromo, discountAmount: nextDiscount })
    }
  }, [cart, appliedPromo, onApplyPromo, onRemovePromo])

  async function handleApply(e) {
    e.preventDefault()
    setError('')
    setChecking(true)
    try {
      const result = await validatePromo(code, cart)
      if (!result.valid) {
        setError(result.error)
        return
      }
      onApplyPromo({
        code: result.code,
        vendorId: result.vendorId,
        discountAmount: result.discountAmount,
        promo: result.promo,
      })
      setCode('')
    } catch (err) {
      setError(`Could not validate promo code: ${err.message}`)
    } finally {
      setChecking(false)
    }
  }

  if (appliedPromo) {
    return (
      <div className="row" style={{ marginTop: '0.75rem' }}>
        <p className="muted">
          Promo <span className="tag">{appliedPromo.code}</span> applied (-RM{' '}
          {appliedPromo.discountAmount.toFixed(2)})
        </p>
        <button
          type="button"
          className="link danger"
          onClick={() => {
            setError('')
            onRemovePromo()
          }}
        >
          Remove
        </button>
      </div>
    )
  }

  return (
    <form className="form" onSubmit={handleApply} style={{ marginTop: '0.75rem' }}>
      <label htmlFor="promo-code-input">Promo code</label>
      <div className="row">
        <input
          id="promo-code-input"
          type="text"
          placeholder="Enter promo code"
          value={code}
          onChange={(e) => setCode(e.target.value.toUpperCase())}
          style={{ flex: 1 }}
        />
        <button type="submit" className="btn btn-small" disabled={checking}>
          {checking ? 'Checking…' : 'Apply'}
        </button>
      </div>
      {error && <p className="field-error" role="alert">{error}</p>}
    </form>
  )
}

export default PromoInput
