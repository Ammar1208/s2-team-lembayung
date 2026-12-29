// Feature: Opening hours and sold out
// Owner: 2410995

import { doc, getDocFromServer, updateDoc } from 'firebase/firestore'
import { db } from '../../firebase.js'
import { formatTime, isShopOpen, isSoldOut } from './hours.js'

export function saveOpenHours(vendorId, openTime, closeTime) {
  return updateDoc(doc(db, 'vendors', vendorId), {
    openTime,
    closeTime,
    openHours: `${formatTime(openTime)} - ${formatTime(closeTime)}`,
  })
}

// "available" is the older field; keep the two in step.
export function setSoldOut(vendorId, itemId, soldOut) {
  return updateDoc(doc(db, 'vendors', vendorId, 'menu', itemId), {
    soldOut,
    available: !soldOut,
  })
}

// Checked at checkout against the server, because the cart may be old.
// getDocFromServer throws when offline, so no order is placed on stale data.
export async function checkCartCanBeOrdered(cart) {
  for (const { item } of cart) {
    const shop = await getDocFromServer(doc(db, 'vendors', item.vendorId))
    if (!shop.exists() || !isShopOpen(shop.data())) {
      throw new Error(`${item.vendorName} is closed now.`)
    }
    const menuItem = await getDocFromServer(doc(db, 'vendors', item.vendorId, 'menu', item.id))
    if (!menuItem.exists() || isSoldOut(menuItem.data())) {
      throw new Error(`${item.name} is sold out. Please remove it from your cart.`)
    }
  }
}
