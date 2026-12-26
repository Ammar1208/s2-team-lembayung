// Feature: Favourites
// Owner: 2414723

import { useEffect, useMemo, useState } from 'react'
import { subscribeToVendors, subscribeToMenu } from '../../services/vendors.js'

// Every menu item of every approved vendor, each with its vendorName and vendorOwnerUid.
export function useAllMenuItems() {
  const [vendors, setVendors] = useState(null) // null = not loaded yet
  const [menusByVendor, setMenusByVendor] = useState({})
  const [error, setError] = useState(null)

  useEffect(() => {
    const stopVendors = subscribeToVendors(
      (data) => setVendors(data),
      (err) => setError(err.message),
    )
    return stopVendors
  }, [])

  useEffect(() => {
    if (!vendors) return
    if (vendors.length === 0) {
      setMenusByVendor({})
      return
    }

    const unsubs = vendors.map((vendor) =>
      subscribeToMenu(
        vendor.id,
        (menuItems) => {
          setMenusByVendor((prev) => ({ ...prev, [vendor.id]: menuItems }))
        },
        (err) => setError(err.message),
      ),
    )

    return () => {
      unsubs.forEach((fn) => fn())
    }
  }, [vendors])

  const allItems = useMemo(() => {
    const vendorList = vendors ?? []
    const names = new Map(vendorList.map((v) => [v.id, v.name]))
    const owners = new Map(vendorList.map((v) => [v.id, v.ownerUid ?? null]))

    return vendorList.flatMap((v) =>
      (menusByVendor[v.id] ?? []).map((item) => ({
        ...item,
        vendorId: v.id,
        vendorName: names.get(v.id) ?? '',
        vendorOwnerUid: owners.get(v.id) ?? null,
      })),
    )
  }, [vendors, menusByVendor])

  const menusLoaded = vendors !== null && vendors.every((v) => Array.isArray(menusByVendor[v.id]))
  const loading = (vendors === null || !menusLoaded) && !error

  return { items: allItems, loading, error }
}