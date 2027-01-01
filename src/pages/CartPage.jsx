import { useNavigate } from 'react-router'
import { useCart } from '../hooks/useCart.js'
import CartItem from '../components/CartItem.jsx'
import CheckoutForm from '../components/CheckoutForm.jsx'
import { useCallback, useState } from 'react'
import { useAuth } from '../hooks/useAuth.js'
import { placeOrders } from '../services/orders.js'
// Opening hours and sold out · 2410995
import { checkCartCanBeOrdered } from '../features/opening-hours/openingHoursService.js'
import PromoInput from '../features/promotions/PromoInput.jsx'

function CartPage() {
  const navigate = useNavigate()
  const { cart, total, changeQty, removeFromCart, clearCart, updateNote } = useCart()
  const { user } = useAuth()
  const [error, setError] = useState('')
  const [appliedPromo, setAppliedPromo] = useState(null)

  const handleRemovePromo = useCallback(() => setAppliedPromo(null), [])

  async function handlePlaceOrder(details) {
    setError('')
    try {
      await checkCartCanBeOrdered(cart)
      await placeOrders(user, cart, {
        ...details,
        promoCode: appliedPromo?.code ?? null,
        discountAmount: appliedPromo?.discountAmount ?? 0,
        promoVendorId: appliedPromo?.vendorId ?? null,
      })
      clearCart()
      setAppliedPromo(null)
      navigate('/orders')
    } catch (err) {
      setError(`Could not place the order: ${err.message}`)
    }
  }

  const discountAmount = appliedPromo?.discountAmount ?? 0
  const finalTotal = Math.max(0, total - discountAmount)

  if (cart.length === 0) {
    return <p className="muted">Your cart is empty. Pick something from a menu first.</p>
  }
  return (
    <div className="cart-layout">
      <div className="card">
        <ul className="cart-list">
          {cart.map((line) => (
            <CartItem
              key={line.item.id}
              line={line}
              onChangeQty={changeQty}
              onRemove={removeFromCart}
              onUpdateNote={updateNote}
            />
          ))}
        </ul>
        {/* Owner: 2418747 (Nazim bin Azman) — Feature 10: Promotions*/}
        <PromoInput
          cart={cart}
          appliedPromo={appliedPromo}
          onApplyPromo={setAppliedPromo}
          onRemovePromo={handleRemovePromo}
        />
        {discountAmount > 0 && (
          <p className="muted" style={{ textAlign: 'right', marginTop: '0.5rem' }}>
            Subtotal: RM {total.toFixed(2)} · Discount: -RM {discountAmount.toFixed(2)}
          </p>
        )}
        <p className="cart-total">Total: RM {finalTotal.toFixed(2)}</p>
        {error && <p className="field-error" role="alert">{error}</p>}
      </div>
      <CheckoutForm defaultName={user?.displayName ?? ''} onPlaceOrder={handlePlaceOrder}/>
    </div>
  )
}

export default CartPage