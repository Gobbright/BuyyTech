import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Bell, Gift, Heart, Mail, MapPin, PackageCheck, Phone, ShieldCheck, ShoppingCart, Star, Trash2, UserRound } from 'lucide-react'
import Toast from '../../../components/Toast'
import { useUser } from '../../context/UserContext'

const emptyAddress = {
  label: 'Home',
  name: '',
  phone: '',
  pincode: '',
  addressLine1: '',
  addressLine2: '',
  deliveryArea: '',
  deliveryDistrict: '',
  deliveryState: 'Tamil Nadu',
  isDefault: false,
}

function DetailCard({ icon: Icon, label, value }) {
  return (
    <div className="rounded-[14px] border border-slate-200 bg-white p-4 shadow-sm">
      <div className="flex items-center gap-3">
        <span className="flex h-10 w-10 items-center justify-center rounded-[10px] bg-sky-50 text-[#0787cf]"><Icon className="h-5 w-5" /></span>
        <div className="min-w-0"><p className="text-[10px] font-black uppercase tracking-wider text-slate-400">{label}</p><p className="mt-1 truncate text-sm font-bold text-slate-900">{value}</p></div>
      </div>
    </div>
  )
}

function Section({ id, title, icon: Icon, children }) {
  return (
    <section id={id} className="rounded-[18px] border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-4 flex items-center gap-3">
        <span className="flex h-10 w-10 items-center justify-center rounded-[10px] bg-[#eef8fd] text-[#0787cf]"><Icon className="h-5 w-5" /></span>
        <h2 className="text-lg font-black text-slate-950">{title}</h2>
      </div>
      {children}
    </section>
  )
}

export default function MyAccount() {
  const {
    user,
    isLoading,
    logout,
    cart,
    wishlist,
    orders,
    savedLocation,
    saveAddress,
    deleteAddress,
    loadAddresses,
    loadNotifications,
    markNotificationsRead,
    loadMyOrders,
    loadMyReviews,
    getDeliveryDays,
    estimateDeliveryDate,
  } = useUser()
  const [addresses, setAddresses] = useState([])
  const [addressForm, setAddressForm] = useState(() => emptyAddress)
  const [editingAddressId, setEditingAddressId] = useState('')
  const [notifications, setNotifications] = useState([])
  const [serverOrders, setServerOrders] = useState([])
  const [reviews, setReviews] = useState([])
  const [savingAddress, setSavingAddress] = useState(false)
  const [toast, setToast] = useState(null)

  const location = savedLocation || user?.savedLocation || {}
  const deliveryDays = getDeliveryDays?.(location) || 14
  const estimatedDelivery = estimateDeliveryDate?.(location) || ''
  const visibleOrders = serverOrders.length ? serverOrders : orders
  const unreadNotifications = notifications.filter((item) => !item.read).length

  useEffect(() => {
    if (!user) return
    Promise.allSettled([loadAddresses(), loadNotifications(), loadMyOrders(), loadMyReviews()]).then((results) => {
      if (results[0].status === 'fulfilled') setAddresses(results[0].value || [])
      if (results[1].status === 'fulfilled') setNotifications(results[1].value || [])
      if (results[2].status === 'fulfilled') setServerOrders(results[2].value || [])
      if (results[3].status === 'fulfilled') setReviews(results[3].value || [])
    })
  }, [loadAddresses, loadMyOrders, loadMyReviews, loadNotifications, user])

  const addressCountText = useMemo(() => `${addresses.length}/5 saved`, [addresses.length])

  const updateAddressField = (field, value) => setAddressForm((current) => ({ ...current, [field]: value }))

  const resetAddressForm = () => {
    setEditingAddressId('')
    setAddressForm({ ...emptyAddress, name: user?.name || '', phone: user?.phone || '' })
  }

  const submitAddress = async (event) => {
    event.preventDefault()
    if (!editingAddressId && addresses.length >= 5) {
      setToast({ type: 'error', message: 'Maximum 5 delivery addresses only.' })
      return
    }
    try {
      setSavingAddress(true)
      const nextAddresses = await saveAddress({ ...addressForm, name: addressForm.name || user.name || '', phone: addressForm.phone || user.phone || '' }, editingAddressId)
      setAddresses(nextAddresses)
      resetAddressForm()
      setToast({ type: 'success', message: 'Delivery address saved.' })
    } catch (error) {
      setToast({ type: 'error', message: error.message || 'Address save failed.' })
    } finally {
      setSavingAddress(false)
    }
  }

  const editAddress = (address) => {
    setEditingAddressId(address._id || address.id)
    setAddressForm({ ...emptyAddress, ...address })
  }

  const removeAddress = async (address) => {
    try {
      const nextAddresses = await deleteAddress(address._id || address.id)
      setAddresses(nextAddresses)
      setToast({ type: 'success', message: 'Address removed.' })
    } catch (error) {
      setToast({ type: 'error', message: error.message || 'Address delete failed.' })
    }
  }

  const markAllRead = async () => {
    try {
      await markNotificationsRead()
      setNotifications((current) => current.map((item) => ({ ...item, read: true })))
    } catch (error) {
      setToast({ type: 'error', message: error.message || 'Notification update failed.' })
    }
  }

  if (isLoading) {
    return <main className="min-h-screen bg-slate-50 px-4 py-16 text-center"><h1 className="text-2xl font-black text-slate-950">Loading your profile...</h1></main>
  }

  if (!user) {
    return (
      <main className="min-h-screen bg-slate-50 px-4 py-16 text-center">
        <div className="mx-auto max-w-3xl rounded-[18px] border border-slate-200 bg-white p-10 shadow-sm">
          <p className="text-xs font-black uppercase tracking-wider text-[#0787cf]">Account Access</p>
          <h1 className="mt-3 text-3xl font-black text-slate-950">Sign in to view your account</h1>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-7 text-slate-600">Profile, delivery addresses, orders, wishlist, cart, reviews and notifications will appear here after login.</p>
          <div className="mt-7 flex justify-center gap-3"><Link to="/login" className="rounded-[8px] bg-[#0787cf] px-5 py-3 text-sm font-bold text-white">Sign In</Link><Link to="/register" className="rounded-[8px] border border-sky-200 px-5 py-3 text-sm font-bold text-[#0787cf]">Create Account</Link></div>
        </div>
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-8 text-slate-950 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-[1320px]">
        <div className="rounded-[18px] bg-[#072b47] p-6 text-white shadow-sm">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div><p className="text-xs font-black uppercase tracking-wider text-sky-200">BuyyTech Account</p><h1 className="mt-2 text-3xl font-black">{user.name}</h1><p className="mt-2 text-sm text-sky-100/80">Delivery estimate for {location.label || 'selected area'}: {deliveryDays} days, around {estimatedDelivery || '-'}</p></div>
            <button type="button" onClick={logout} className="rounded-[8px] bg-white px-5 py-3 text-sm font-bold text-[#072b47]">Sign Out</button>
          </div>
        </div>

        <div className="mt-5 grid gap-5 lg:grid-cols-[260px_1fr]">
          <aside className="h-fit rounded-[18px] border border-slate-200 bg-white p-4 shadow-sm lg:sticky lg:top-[150px]">
            {[
              ['profile', 'My profile details'], ['addresses', 'Delivery address'], ['orders', 'Track orders'], ['wishlist', 'Wishlist'], ['cart', 'Cart'], ['reviews', 'My reviews'], ['notifications', 'Notifications'],
            ].map(([id, label]) => <a key={id} href={`#${id}`} className="block rounded-[8px] px-3 py-2 text-sm font-bold text-slate-600 hover:bg-sky-50 hover:text-[#0787cf]">{label}</a>)}
          </aside>

          <div className="space-y-5">
            <Section id="profile" title="My Profile Details" icon={UserRound}>
              <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4"><DetailCard icon={UserRound} label="Full Name" value={user.name} /><DetailCard icon={Mail} label="Email" value={user.email} /><DetailCard icon={Phone} label="Phone" value={user.phone || 'Not added'} /><DetailCard icon={ShieldCheck} label="Email Status" value={user.emailVerified ? 'Verified' : 'Pending'} /></div>
            </Section>

            <Section id="addresses" title={`Delivery Address (${addressCountText})`} icon={MapPin}>
              <form onSubmit={submitAddress} className="grid gap-3 md:grid-cols-2">
                <input value={addressForm.label} onChange={(e) => updateAddressField('label', e.target.value)} className="h-11 rounded-[8px] border border-slate-200 px-3 text-sm font-semibold outline-none focus:border-[#0787cf]" placeholder="Label, e.g. Home" />
                <input value={addressForm.name || user.name || ''} onChange={(e) => updateAddressField('name', e.target.value)} className="h-11 rounded-[8px] border border-slate-200 px-3 text-sm font-semibold outline-none focus:border-[#0787cf]" placeholder="Receiver name" />
                <input value={addressForm.phone || user.phone || ''} onChange={(e) => updateAddressField('phone', e.target.value)} className="h-11 rounded-[8px] border border-slate-200 px-3 text-sm font-semibold outline-none focus:border-[#0787cf]" placeholder="Phone" />
                <input value={addressForm.pincode} onChange={(e) => updateAddressField('pincode', e.target.value)} className="h-11 rounded-[8px] border border-slate-200 px-3 text-sm font-semibold outline-none focus:border-[#0787cf]" placeholder="Pincode" />
                <input value={addressForm.addressLine1} onChange={(e) => updateAddressField('addressLine1', e.target.value)} className="h-11 rounded-[8px] border border-slate-200 px-3 text-sm font-semibold outline-none focus:border-[#0787cf] md:col-span-2" placeholder="Address line 1" />
                <input value={addressForm.addressLine2} onChange={(e) => updateAddressField('addressLine2', e.target.value)} className="h-11 rounded-[8px] border border-slate-200 px-3 text-sm font-semibold outline-none focus:border-[#0787cf] md:col-span-2" placeholder="Address line 2" />
                <input value={addressForm.deliveryArea} onChange={(e) => updateAddressField('deliveryArea', e.target.value)} className="h-11 rounded-[8px] border border-slate-200 px-3 text-sm font-semibold outline-none focus:border-[#0787cf]" placeholder="Area" />
                <input value={addressForm.deliveryDistrict} onChange={(e) => updateAddressField('deliveryDistrict', e.target.value)} className="h-11 rounded-[8px] border border-slate-200 px-3 text-sm font-semibold outline-none focus:border-[#0787cf]" placeholder="District" />
                <input value={addressForm.deliveryState} onChange={(e) => updateAddressField('deliveryState', e.target.value)} className="h-11 rounded-[8px] border border-slate-200 px-3 text-sm font-semibold outline-none focus:border-[#0787cf]" placeholder="State" />
                <label className="flex h-11 items-center gap-2 rounded-[8px] border border-slate-200 px-3 text-sm font-bold text-slate-600"><input type="checkbox" checked={addressForm.isDefault} onChange={(e) => updateAddressField('isDefault', e.target.checked)} /> Default address</label>
                <div className="flex gap-2 md:col-span-2"><button disabled={savingAddress} className="h-11 rounded-[8px] bg-[#0787cf] px-5 text-sm font-bold text-white disabled:opacity-60">{savingAddress ? 'Saving...' : editingAddressId ? 'Update Address' : 'Save Address'}</button>{editingAddressId ? <button type="button" onClick={resetAddressForm} className="h-11 rounded-[8px] bg-slate-100 px-5 text-sm font-bold text-slate-700">Cancel</button> : null}</div>
              </form>
              <div className="mt-4 grid gap-3 md:grid-cols-2">{addresses.map((address) => <article key={address._id || address.id} className="rounded-[12px] border border-slate-200 bg-slate-50 p-4"><div className="flex justify-between gap-3"><div><p className="font-black text-slate-950">{address.label} {address.isDefault ? <span className="text-xs text-emerald-600">Default</span> : null}</p><p className="mt-1 text-sm font-semibold text-slate-600">{address.name} | {address.phone}</p><p className="mt-2 text-xs leading-5 text-slate-500">{address.addressLine1}, {address.addressLine2}, {address.deliveryArea}, {address.deliveryDistrict}, {address.deliveryState} - {address.pincode}</p></div><button type="button" onClick={() => removeAddress(address)} className="h-9 rounded-[8px] bg-red-50 px-3 text-red-600"><Trash2 className="h-4 w-4" /></button></div><button type="button" onClick={() => editAddress(address)} className="mt-3 text-xs font-black text-[#0787cf]">Edit address</button></article>)}{addresses.length === 0 ? <p className="rounded-[12px] border border-dashed border-slate-300 p-5 text-center text-sm font-bold text-slate-500 md:col-span-2">No delivery address saved yet.</p> : null}</div>
            </Section>

            <Section id="orders" title="Track Orders" icon={PackageCheck}>{visibleOrders.length ? <div className="grid gap-3">{visibleOrders.map((order) => <article key={order._id || order.id || order.orderCode} className="rounded-[12px] border border-slate-200 bg-slate-50 p-4"><div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between"><div><p className="font-black text-slate-950">{order.orderCode || order.id}</p><p className="text-xs font-semibold text-slate-500">{order.deliveryStatus || order.status || 'Processing'} | {order.deliveryDays || deliveryDays} days</p></div><p className="text-sm font-bold text-[#0787cf]">ETA: {String(order.estimatedDeliveryAt || order.estimatedDelivery || estimatedDelivery).slice(0, 10)}</p></div></article>)}</div> : <p className="text-sm font-bold text-slate-500">No orders yet.</p>}</Section>
            <Section id="wishlist" title="Wishlist" icon={Heart}>{wishlist.length ? <div className="grid gap-3 md:grid-cols-2">{wishlist.map((item) => <Link key={item.name} to={item.slug ? `/product/${item.slug}` : '/shop'} className="rounded-[12px] border border-slate-200 bg-slate-50 p-4"><p className="font-black text-slate-950">{item.name}</p><p className="text-sm font-bold text-[#0787cf]">{item.price}</p></Link>)}</div> : <p className="text-sm font-bold text-slate-500">Wishlist empty.</p>}</Section>
            <Section id="cart" title="Cart" icon={ShoppingCart}>{cart.length ? <div className="grid gap-3 md:grid-cols-2">{cart.map((item) => <Link key={item.name} to="/cart" className="rounded-[12px] border border-slate-200 bg-slate-50 p-4"><p className="font-black text-slate-950">{item.name}</p><p className="text-sm font-bold text-slate-500">Qty {item.quantity || 1} | {item.price}</p></Link>)}</div> : <p className="text-sm font-bold text-slate-500">Cart empty.</p>}</Section>
            <Section id="reviews" title="My Product Reviews" icon={Star}>{reviews.length ? <div className="grid gap-3">{reviews.map((review) => <article key={review._id || review.id} className="rounded-[12px] border border-slate-200 bg-slate-50 p-4"><p className="font-black text-slate-950">{review.productName}</p><p className="mt-1 text-sm font-bold text-amber-600">{review.rating}/5</p><p className="mt-2 text-sm text-slate-600">{review.comment || review.message || '-'}</p></article>)}</div> : <p className="text-sm font-bold text-slate-500">No product reviews yet.</p>}</Section>
            <Section id="notifications" title={`My Notifications (${unreadNotifications} unread)`} icon={Bell}><div className="mb-3 flex justify-end"><button type="button" onClick={markAllRead} className="rounded-[8px] bg-slate-100 px-4 py-2 text-xs font-black text-slate-600">Mark all read</button></div>{notifications.length ? <div className="grid gap-3">{notifications.map((item) => <article key={item._id || item.id} className={`rounded-[12px] border p-4 ${item.read ? 'border-slate-200 bg-slate-50' : 'border-sky-200 bg-sky-50'}`}><p className="font-black text-slate-950">{item.title}</p><p className="mt-1 text-sm text-slate-600">{item.message}</p><p className="mt-2 text-xs font-bold text-slate-400">{String(item.createdAt || '').slice(0, 10)}</p></article>)}</div> : <p className="text-sm font-bold text-slate-500">No notifications yet.</p>}</Section>
            <Section id="coupons" title="Gift Coupons" icon={Gift}><p className="text-sm font-bold text-slate-500">Coupons will appear here when admin sends offers.</p></Section>
          </div>
        </div>
      </div>
      {toast ? <Toast type={toast.type} message={toast.message} onClose={() => setToast(null)} /> : null}
    </main>
  )
}
