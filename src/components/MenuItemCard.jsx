import { memo } from 'react'
import { Link, useLocation } from 'react-router'
import { useAuth } from '../hooks/useAuth.js'
import { useCart } from '../hooks/useCart.js'

// Opening hours and sold out · 2410995
import { isSoldOut } from '../features/opening-hours/hours.js'

function MenuItemCard({ item, isFavorite: isFavoriteProp, onToggleFavorite: onToggleFavoriteProp, onAdd: onAddProp }) {
  const { user } = useAuth()
  const location = useLocation()
  const cartContext = useCart()

  const onAdd = onAddProp ?? cartContext.addToCart
  const onToggleFavorite = onToggleFavoriteProp ?? cartContext.toggleFavorite
  const isFavorite =
    typeof isFavoriteProp === 'boolean'
      ? isFavoriteProp
      : Array.isArray(cartContext.favourites) && cartContext.favourites.includes(item.id)

  return (
    <article className="card menu-card">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        {item.photoUrl ? (
          <img
            src={item.photoUrl}
            alt={item.name}
            className="menu-photo"
            onError={(e) => {
              e.currentTarget.style.display = 'none'
            }}
          />
        ) : (
          <div className="thumb" aria-hidden="true">
            {item.name.charAt(0)}
          </div>
        )}
        {user ? (
          onToggleFavorite && (
            <button
              type="button"
              onClick={() => onToggleFavorite(item.id)}
              style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '1.25rem' }}
              title={isFavorite ? 'Remove from favourites' : 'Add to favourites'}
            >
              {isFavorite ? '❤️' : '🤍'}
            </button>
          )
        ) : (
          <Link
            to="/login"
            state={{ from: location.pathname }}
            style={{ fontSize: '0.8rem', textAlign: 'right' }}
          >
            Log in to save favourites
          </Link>
        )}
      </div>
      <p className="tag">{item.category}</p>
      <h3>{item.name}</h3>
      <p className="muted">{item.description}</p>
      <p className="price">RM {item.price.toFixed(2)}</p>
      <button
        className="btn"
        disabled={isSoldOut(item) || item.shopClosed}
        onClick={() => onAdd(item)}
      >
        {isSoldOut(item) ? 'Sold out' : item.shopClosed ? 'Shop closed' : 'Add to cart'}
      </button>
    </article>
  )
}

export default memo(MenuItemCard)