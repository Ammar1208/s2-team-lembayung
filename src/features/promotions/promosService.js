// Owner: 2418747 (Nazim bin Azman) — Feature 10: Promotions

import {
  collection, doc, getDoc, setDoc, updateDoc, deleteDoc,
  onSnapshot, query, where, serverTimestamp, Timestamp,
} from 'firebase/firestore'
import { db } from '../../firebase.js'

const PROMOS_COLLECTION = 'promos'

function parseExpiryMs(expiresAt) {
  if (!expiresAt) return null
  if (typeof expiresAt.toMillis === 'function') return expiresAt.toMillis()
  if (typeof expiresAt.toDate === 'function') return expiresAt.toDate().getTime()
  const ms = new Date(expiresAt).getTime()
  return Number.isNaN(ms) ? null : ms
}

function toExpiryTimestamp(expiresAt) {
  if (!expiresAt) return null
  if (expiresAt instanceof Date) return Timestamp.fromDate(expiresAt)
  const raw = String(expiresAt).trim()
  if (!raw) return null
  const date = /^\d{4}-\d{2}-\d{2}$/.test(raw)
    ? new Date(`${raw}T23:59:59`)
    : new Date(raw)
  if (Number.isNaN(date.getTime())) {
    throw new Error('Invalid expiry date.')
  }
  return Timestamp.fromDate(date)
}

export function subscribeToVendorPromos(vendorId, onData, onError) {
  if (!vendorId) return () => {}
  const q = query(collection(db, PROMOS_COLLECTION), where('vendorId', '==', vendorId))
  return onSnapshot(
    q,
    (snapshot) => {
      const promos = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }))
      promos.sort((a, b) => (b.createdAt?.toMillis?.() ?? 0) - (a.createdAt?.toMillis?.() ?? 0))
      onData(promos)
    },
    onError,
  )
}

export async function createPromo(vendor, { code, discountType, discountValue, minSpend, expiresAt }) {
  const normalizedCode = String(code ?? '').trim().toUpperCase()
  if (!normalizedCode) {
    throw new Error('Promo code is required.')
  }
  if (!/^[A-Z0-9_-]+$/.test(normalizedCode)) {
    throw new Error('Promo code may only contain letters, numbers, hyphens, and underscores.')
  }
  if (discountType !== 'percent' && discountType !== 'fixed') {
    throw new Error('Discount type must be percent or fixed.')
  }

  const value = Number(discountValue)
  if (!(value > 0)) {
    throw new Error('Discount value must be greater than 0.')
  }
  if (discountType === 'percent' && value > 100) {
    throw new Error('Percentage discount cannot exceed 100%.')
  }

  const min = minSpend === '' || minSpend == null ? 0 : Number(minSpend)
  if (Number.isNaN(min) || min < 0) {
    throw new Error('Minimum spend must be 0 or more.')
  }

  const ref = doc(db, PROMOS_COLLECTION, normalizedCode)
  const existing = await getDoc(ref)
  if (existing.exists()) {
    throw new Error(`Promo code "${normalizedCode}" already exists.`)
  }

  await setDoc(ref, {
    code: normalizedCode,
    vendorId: vendor.id,
    vendorOwnerUid: vendor.ownerUid,
    discountType,
    discountValue: value,
    minSpend: min,
    active: true,
    expiresAt: toExpiryTimestamp(expiresAt),
    createdAt: serverTimestamp(),
  })

  return normalizedCode
}

export function togglePromoActive(promoId, active) {
  return updateDoc(doc(db, PROMOS_COLLECTION, promoId), { active })
}

export function deletePromo(promoId) {
  return deleteDoc(doc(db, PROMOS_COLLECTION, promoId))
}

export function calculateDiscount(promo, subtotal) {
  if (!promo || !(subtotal > 0)) return 0
  const value = Number(promo.discountValue) || 0
  if (value <= 0) return 0

  const rawDiscount = promo.discountType === 'percent'
    ? subtotal * (value / 100)
    : value

  return Math.min(subtotal, Math.round(rawDiscount * 100) / 100)
}

export async function validatePromo(code, cart) {
  const normalizedCode = String(code ?? '').trim().toUpperCase()
  if (!normalizedCode) {
    return { valid: false, error: 'Please enter a promo code.' }
  }

  const snap = await getDoc(doc(db, PROMOS_COLLECTION, normalizedCode))
  if (!snap.exists()) {
    return { valid: false, error: 'Promo code not found.' }
  }

  const promo = { id: snap.id, ...snap.data() }
  if (!promo.active) {
    return { valid: false, error: 'This promo code is currently inactive.' }
  }

  const expiryMs = parseExpiryMs(promo.expiresAt)
  if (expiryMs !== null && Date.now() > expiryMs) {
    return { valid: false, error: 'This promo code has expired.' }
  }

  const vendorSubtotal = (cart ?? [])
    .filter((line) => line.item?.vendorId === promo.vendorId)
    .reduce((sum, line) => sum + line.item.price * line.qty, 0)

  if (vendorSubtotal <= 0) {
    return { valid: false, error: 'This promo code does not apply to items in your cart.' }
  }

  const minSpend = Number(promo.minSpend) || 0
  if (minSpend > 0 && vendorSubtotal < minSpend) {
    return {
      valid: false,
      error: `Minimum spend of RM ${minSpend.toFixed(2)} for this vendor is required.`,
    }
  }

  const discountAmount = calculateDiscount(promo, vendorSubtotal)
  return {
    valid: true,
    code: normalizedCode,
    vendorId: promo.vendorId,
    discountAmount,
    promo,
  }
}
