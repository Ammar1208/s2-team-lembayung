import { Link } from 'react-router'

// Opening hours and sold out · 2410995
import { useShopOpen } from '../features/opening-hours/useShopOpen.js'

function VendorCard({ vendor }) {
  const open = useShopOpen(vendor)

  return (
    <Link to={`/vendor/${vendor.id}`} className="card vendor-card" style={{ textDecoration: 'none', color: 'inherit' }}>
      <div className="thumb" aria-hidden="true">
        {vendor.name.charAt(0)}
      </div>
      <div>
        <h3>{vendor.name}</h3>
        <p className="muted">{vendor.location}</p>
        <p className="muted">Open: {vendor.openHours}</p>
        <span className={open ? 'status open' : 'status closed'}>
          {open ? 'Open now' : 'Closed'}
        </span>
      </div>
    </Link>
  )
}

export default VendorCard