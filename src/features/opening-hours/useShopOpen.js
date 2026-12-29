// Feature: Opening hours and sold out
// Owner: 2410995

import { useEffect, useState } from 'react'
import { isShopOpen } from './hours.js'

// Re-checks every 30 seconds, so the badge changes at closing time without a reload.
export function useShopOpen(vendor) {
  const [now, setNow] = useState(() => new Date())

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 30000)
    return () => clearInterval(timer)
  }, [])

  return vendor ? isShopOpen(vendor, now) : false
}
