// Feature: Favourites
// Owner: 2414723

import { doc, onSnapshot, setDoc, arrayUnion, arrayRemove } from 'firebase/firestore'
import { db } from '../../firebase.js'

// Feature 3: favourites/{uid} = { itemIds: [ ...menu item ids ] }

export function toggleFavourite(currentIds, itemId) {
  const list = Array.isArray(currentIds) ? currentIds : []
  return list.includes(itemId) ? list.filter((id) => id !== itemId) : [...list, itemId]
}

// Live: calls onData with the array of ids (empty if the document does not exist yet).
export function subscribeToFavourites(uid, onData, onError) {
  return onSnapshot(
    doc(db, 'favourites', uid),
    (snap) => onData(snap.exists() ? (snap.data().itemIds ?? []) : []),
    onError,
  )
}

// setDoc + merge: creates the document the first time, and only touches itemIds after that.
export function addFavourite(uid, itemId) {
  return setDoc(doc(db, 'favourites', uid), { itemIds: arrayUnion(itemId) }, { merge: true })
}

export function removeFavourite(uid, itemId) {
  return setDoc(doc(db, 'favourites', uid), { itemIds: arrayRemove(itemId) }, { merge: true })
}

// Writes the whole list. Allowed by the rule (only the itemIds field).
export function saveFavourites(uid, itemIds) {
  return setDoc(doc(db, 'favourites', uid), { itemIds })
}