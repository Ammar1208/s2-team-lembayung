import { Link, useNavigate } from 'react-router'
import { useCart } from '../../hooks/useCart.js'
import { useMyOrders } from '../../hooks/useMyOrders.js'
import { useOkuSettings } from './OkuSettingsProvider.jsx'

function EasyOrderingPage() {
  const { settings, updateSetting, syncStatus } = useOkuSettings()
  const { addToCart } = useCart()
  const { orders = [], loading } = useMyOrders()
  const navigate = useNavigate()

  const lastOrder =
    orders.find((o) => Array.isArray(o?.items) && o.items.length > 0) || null
  const lastItems = lastOrder?.items ?? []

  function handleOneTapReorder() {
    if (!lastOrder || lastItems.length === 0) return
    for (const item of lastItems) {
      const qty = Number(item.qty) || 1
      const cartItem = {
        id: item.itemId || item.id,
        name: item.name,
        price: Number(item.price || 0),
        vendorId: lastOrder.vendorId,
        vendorName: lastOrder.vendorName,
      }
      for (let i = 0; i < qty; i += 1) {
        addToCart(cartItem)
      }
    }
    navigate('/cart')
  }

  return (
    <section className="oku-page">
      <h2 className="section-title">Easy Ordering (OKU)</h2>
      <p className="muted">
        Adjust display settings for easier reading and reorder your last meal in one tap.
      </p>

      <div className="card oku-card">
        <h3>Display Settings</h3>

        <label className="oku-toggle">
          <div>
            <strong>Large Text</strong>
            <p className="muted">Increases font size across the entire app.</p>
          </div>
          <input
            type="checkbox"
            checked={settings.largeText}
            onChange={(e) => updateSetting('largeText', e.target.checked)}
          />
        </label>

        <label className="oku-toggle">
          <div>
            <strong>High Contrast</strong>
            <p className="muted">Uses high-contrast colors and stronger borders.</p>
          </div>
          <input
            type="checkbox"
            checked={settings.highContrast}
            onChange={(e) => updateSetting('highContrast', e.target.checked)}
          />
        </label>

        {syncStatus === 'saved' && (
          <p className="muted oku-status">Settings saved to your account.</p>
        )}
        {syncStatus === 'offline' && (
          <p className="muted oku-status">
            Offline mode: settings saved on this device and still active.
          </p>
        )}
      </div>

      <div className="card oku-card">
        <h3>One-Tap Reorder</h3>
        {loading ? (
          <p className="muted">Loading your last order...</p>
        ) : lastOrder ? (
          <>
            <p className="cart-name">
              Last order ({lastOrder.vendorName || 'Vendor'}):{' '}
              {lastItems.map((i) => `${i.qty}× ${i.name || 'Item'}`).join(', ')}
            </p>
            <p className="muted">
              Pickup {lastOrder.pickupTime || '-'}
              {lastOrder.mahallah ? ` · Mahallah ${lastOrder.mahallah}` : ''}
            </p>
            <p className="price">RM {Number(lastOrder.total || 0).toFixed(2)}</p>
            <button type="button" className="btn oku-big-btn" onClick={handleOneTapReorder}>
              Reorder in 1 Tap
            </button>
          </>
        ) : (
          <p className="muted">
            No previous orders yet. <Link to="/">Browse vendors</Link> to place your first order.
          </p>
        )}
      </div>
    </section>
  )
}

export default EasyOrderingPage