import { useCallback, useEffect, useMemo, useState } from 'react'
import { CartContext } from './cart-context.js'
import { useLocalStorage } from '../hooks/useLocalStorage.js'
import { useAuth } from '../hooks/useAuth.js'
import {
  subscribeToFavourites,
  saveFavourites,
  toggleFavourite,
} from '../features/favourites/favouritesService.js'

const NO_FAVOURITES = []

function InnerCartProvider({ storageSuffix, user, children }) {
  const [cart, setCart] = useLocalStorage(`ce-cart-${storageSuffix}`, [])
  const [favState, setFavState] = useState({ uid: null, ids: NO_FAVOURITES })

  useEffect(() => {
    if (!user) return
    const unsubscribe = subscribeToFavourites(
      user.uid,
      (ids) => setFavState({ uid: user.uid, ids }),
      (err) => console.error('Favourites listener failed:', err),
    )
    return unsubscribe
  }, [user])

  const favourites = user && favState.uid === user.uid ? favState.ids : NO_FAVOURITES

  const addToCart = useCallback((item) => {
    setCart((prev) => {
      const found = prev.find((line) => line.item.id === item.id)
      if (found) {
        return prev.map((line) =>
          line.item.id === item.id ? { ...line, qty: line.qty + 1 } : line
        )
      }
      return [...prev, { item, qty: 1, note: '' }]
    })
  }, [setCart])

  const changeQty = useCallback((itemId, delta) => {
    setCart((prev) =>
      prev
        .map((line) =>
          line.item.id === itemId ? { ...line, qty: line.qty + delta } : line
        )
        .filter((line) => line.qty > 0)
    )
  }, [setCart])

  const updateNote = useCallback((itemId, note) => {
    setCart((prev) =>
      prev.map((line) =>
        line.item.id === itemId ? { ...line, note } : line
      )
    )
  }, [setCart])

  const removeFromCart = useCallback((itemId) => {
    setCart((prev) => prev.filter((line) => line.item.id !== itemId))
  }, [setCart])

  const clearCart = useCallback(() => {
    setCart([])
  }, [setCart])

  const toggleFavorite = useCallback(async (itemId) => {
    if (!user) return
    try {
      await saveFavourites(user.uid, toggleFavourite(favourites, itemId))
    } catch (err) {
      console.error('Could not update favourites:', err)
    }
  }, [user, favourites])

  const value = useMemo(() => {
    const count = cart.reduce((sum, line) => sum + line.qty, 0)
    const total = cart.reduce((sum, line) => sum + line.item.price * line.qty, 0)
    return {
      cart,
      favourites,
      count,
      total,
      addToCart,
      changeQty,
      updateNote,
      removeFromCart,
      clearCart,
      toggleFavorite,
    }
  }, [cart, favourites, addToCart, changeQty, updateNote, removeFromCart, clearCart, toggleFavorite])

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export function CartProvider({ children }) {
  const { user } = useAuth()
  const storageSuffix = user ? user.uid : 'guest'

  return (
    <InnerCartProvider key={storageSuffix} storageSuffix={storageSuffix} user={user}>
      {children}
    </InnerCartProvider>
  )
}