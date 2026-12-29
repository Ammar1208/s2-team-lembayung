// Feature: Opening hours and sold out
// Owner: 2410995

import { useState } from 'react'
import { saveOpenHours } from './openingHoursService.js'

function OpeningHoursForm({ vendor }) {
  const [openTime, setOpenTime] = useState(vendor.openTime ?? '')
  const [closeTime, setCloseTime] = useState(vendor.closeTime ?? '')
  const [message, setMessage] = useState('')

  function handleSubmit(e) {
    e.preventDefault()
    if (!openTime || !closeTime || openTime === closeTime) {
      return setMessage('Choose two different times.')
    }
    // Not awaited: offline, the write is queued and the promise waits for the server.
    saveOpenHours(vendor.id, openTime, closeTime)
      .then(() => setMessage('Hours saved.'))
      .catch((err) => setMessage(err.message))
    setMessage(navigator.onLine ? 'Saving...' : 'Saved on this device. Will sync when online.')
  }

  return (
    <form className="card form" onSubmit={handleSubmit}>
      <h3>Opening hours</h3>
      <label htmlFor="openTime">Opens</label>
      <input id="openTime" type="time" value={openTime} onChange={(e) => setOpenTime(e.target.value)} />
      <label htmlFor="closeTime">Closes</label>
      <input id="closeTime" type="time" value={closeTime} onChange={(e) => setCloseTime(e.target.value)} />
      <button type="submit" className="btn">Save hours</button>
      {message && <p className="muted" role="status">{message}</p>}
    </form>
  )
}

export default OpeningHoursForm
