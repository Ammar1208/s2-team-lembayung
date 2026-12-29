import { useVendor } from '../hooks/useVendor.js'
import { Link, useParams } from 'react-router'
import MenuList from '../components/MenuList.jsx'
import { Loading, ErrorMessage } from '../components/Status.jsx'
 
// Opening hours and sold out · 2410995
import { useShopOpen } from '../features/opening-hours/useShopOpen.js'

function VendorPage() {
  const { id } = useParams()
  const { vendor, menu, loading, error } = useVendor(id)
  const open = useShopOpen(vendor)
 
  if (loading) return <Loading />
  if (error) return <ErrorMessage message={error} onRetry={() => 
window.location.reload()} />
  if (!vendor) return <p>Vendor not found. <Link to="/">Back to vendors</Link></p>
 
  // Each cart line must know its vendor, so orders can be split per vendor.
  const items = menu.map((item) => 
    ({ 
      ...item,
      shopClosed: !open,
      vendorName: vendor.name,
      vendorOwnerUid: vendor.ownerUid ?? null
    }))
 
  return (
    <section>
      <p><Link to="/">← All vendors</Link></p>
      <h2 className="section-title">{vendor.name}</h2>
      <p className="muted">{vendor.location} · {vendor.openHours}</p>
      <span className={open ? 'status open' : 'status closed'}>
        {open ? 'Open now' : 'Closed'}
      </span>
      <MenuList items={items} />
    </section>
  )
}
 
export default VendorPage