// Feature: Opening hours and sold out
// Owner: 2410995

const toMinutes = (time) => {
  const [h, m] = time.split(':').map(Number)
  return h * 60 + m
}

// '22:00' -> '10:00 pm'
export function formatTime(time) {
  const [h, m] = time.split(':').map(Number)
  return `${h % 12 || 12}:${String(m).padStart(2, '0')} ${h < 12 ? 'am' : 'pm'}`
}

// Open = the vendor's "Open now" switch is on AND the time is inside the hours.
export function isShopOpen(vendor, now = new Date()) {
  if (!vendor.isOpen) return false
  // Shops that have not set times yet rely on the switch only.
  if (!vendor.openTime || !vendor.closeTime) return true

  const minutes = now.getHours() * 60 + now.getMinutes()
  const open = toMinutes(vendor.openTime)
  const close = toMinutes(vendor.closeTime)
  if (open < close) return minutes >= open && minutes < close
  return minutes >= open || minutes < close // closes after midnight
}

export const isSoldOut = (item) => item.soldOut === true || item.available === false
