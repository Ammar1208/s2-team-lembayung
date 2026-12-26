import MenuItemCard from './MenuItemCard.jsx'

function MenuList({ items, favourites, onToggleFavorite, onAdd }) {
  if (!items || items.length === 0) {
    return <p className="muted">No items on this menu yet.</p>
  }

  const favSet = favourites ? new Set(favourites) : null

  return (
    <div className="grid">
      {items.map((item) => (
        <MenuItemCard
          key={item.id}
          item={item}
          isFavorite={favSet ? favSet.has(item.id) : undefined}
          onToggleFavorite={onToggleFavorite}
          onAdd={onAdd}
        />
      ))}
    </div>
  )
}

export default MenuList