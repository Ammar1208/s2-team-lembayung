import { useSubscription } from '../hooks/useSubscription.js'
import { subscribeToVendorOrders, updateOrderStatus, STATUSES } from '../services/orders.js'
import OrderChat from '../features/order-chat/OrderChat.jsx'

function VendorOrders({ ownerUid }) {
  const { data: orders } = useSubscription(subscribeToVendorOrders, [ownerUid], [])
  const active = orders.filter((o) => o.status !== 'Collected')
  const collected = orders.filter((o) => o.status === 'Collected')

  return (
    <div className="card">
      <h3>Incoming orders ({active.length})</h3>
      <ul className="cart-list">
        {active.map((order) => {
          const next = STATUSES[STATUSES.indexOf(order.status) + 1]
          return (
            <li key={order.id} className="cart-line vendor-order">
              <p className="cart-name">{order.studentName} · {order.pickupTime}</p>
              <p className="muted">
                {order.items
                  .map((i) => `${i.qty}x ${i.name}${i.note ? ` (${i.note})` : ''}`)
                  .join(', ')}
              </p>
              <p className="tag">{order.status}</p>
              {next && (
                <button
                  className="btn btn-small"
                  onClick={() => updateOrderStatus(order.id, next)}
                >
                  Mark {next}
                </button>
              )}
              {/* Feature: Order chat · 2413979 */}
              <OrderChat order={order} />
            </li>
          )
        })}
      </ul>
      {collected.length > 0 && (
        <details className="collected-orders">
          <summary>Collected orders ({collected.length})</summary>
          <ul className="cart-list">
            {collected.map((order) => (
              <li key={order.id} className="vendor-order">
                <p className="cart-name">{order.studentName} · {order.pickupTime}</p>
                <p className="muted">
                  {order.createdAt?.toDate?.().toLocaleDateString('en-MY')} · {order.items.map((i) => i.name).join(', ')}
                </p>
                {/* Feature: Order chat · 2413979 */}
                <OrderChat order={order} />
              </li>
            ))}
          </ul>
        </details>
      )}
    </div>
  )
}

export default VendorOrders
