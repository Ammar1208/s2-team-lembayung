// Feature: Favourites
// Owner: 2414723

import { useCart } from '../../hooks/useCart.js'
import { useAllMenuItems } from './useAllMenuItems.js'
import MenuList from '../../components/MenuList.jsx'
import { Loading, ErrorMessage } from '../../components/Status.jsx'

export function FavouritesPage() {
  const { items, loading, error } = useAllMenuItems()
  const { favourites, toggleFavorite, addToCart } = useCart()

  if (loading) return <Loading />
  if (error) return <ErrorMessage message={error} onRetry={() => window.location.reload()} />

  const favoriteItems = items.filter((item) => favourites.includes(item.id))

  return (
    <section>
      <h2 className="section-title">My Favourites</h2>
      {favoriteItems.length === 0 ? (
        <p className="muted">No favourite items added yet. Click the heart icon on any menu item!</p>
      ) : (
        <MenuList
          items={favoriteItems}
          favourites={favourites}
          onToggleFavorite={toggleFavorite}
          onAdd={addToCart}
        />
      )}
    </section>
  )
}

export default FavouritesPage