import { Link } from 'react-router'
import { useAuth } from '../hooks/useAuth.js'
import { useSubscription } from '../hooks/useSubscription.js'
import { subscribeToMyVendor, setVendorOpen } from '../services/vendors.js'
import VendorOrders from '../components/VendorOrders.jsx'
import MenuManager from '../components/MenuManager.jsx'
import VendorPromos from '../features/promotions/VendorPromos.jsx'
import OpeningHoursForm from '../features/opening-hours/OpeningHoursForm.jsx'
import { Loading } from '../components/Status.jsx'

function DashboardPage() {
  const { user } = useAuth()
  const { data: vendor, loading } = useSubscription(subscribeToMyVendor, [user?.uid])

  if (loading) return <Loading />
  if (!vendor) {
    return (
      <p className="muted">
        You do not own a shop yet. <Link to="/become-vendor">Apply</Link>.
      </p>
    )
  }

  return (
    <section>
      <h2 className="section-title">{vendor.name} dashboard</h2>
      <label>
        <input
          type="checkbox"
          checked={vendor.isOpen}
          onChange={(e) => setVendorOpen(vendor.id, e.target.checked)}
        />{' '}
        Open now
      </label>
      {/* Opening hours and sold out · 2410995 */}
      <OpeningHoursForm key={vendor.id} vendor={vendor} />
      <VendorOrders ownerUid={user.uid} />
      <MenuManager vendorId={vendor.id} />
      {/* Owner: 2418747 (Nazim bin Azman) — Feature 10: Promotions*/}
      <VendorPromos vendor={vendor} />
    </section>
  )
}

export default DashboardPage