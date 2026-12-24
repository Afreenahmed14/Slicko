import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowRight, Bell, Camera, Check, ChevronRight, Home as HomeIcon, Briefcase, MapPin, Pencil, Trash2, Search, Package, Plus, Ticket, Store, Undo2, CreditCard, Smartphone, Receipt } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { Avatar } from '../components/AccountLayout';
import ConfirmModal from '../components/ConfirmModal';
import { COUPONS, SELLERS, STAGES, STATES, addressLine, fileToAvatar, fmtDate, money, orderLabel, orderStage } from '../utils';

const Head = ({ eyebrow, title, em }) => <><span className="eyebrow">{eyebrow}</span><h1>{title} <em>{em}</em></h1></>;
const Empty = ({ icon, title, text, to = '/shop', cta = 'Start shopping' }) => <div className="empty-state compact">{icon && <div className="empty-icon">{icon}</div>}<h2>{title}</h2><p>{text}</p>{cta && <Link className="btn btn-primary" to={to}>{cta} <ArrowRight size={15}/></Link>}</div>;
const Note = ({ children }) => children ? <p className="form-note" role="status"><Check size={15}/> {children}</p> : null;

/* ---------- My profile: photo + personal details + address book ---------- */
export function ProfilePage() {
  const { user, saveUser, orders, wishlist, addresses } = useStore();
  const fileRef = useRef(null);
  const [form, setForm] = useState({ name: user?.name || '', email: user?.email || '', phone: user?.phone || '', altPhone: user?.altPhone || '', gender: user?.gender || '', dob: user?.dob || '' });
  const [msg, setMsg] = useState(''); const [err, setErr] = useState('');
  const set = k => e => setForm({ ...form, [k]: e.target.value });
  const pickPhoto = async e => {
    const file = e.target.files?.[0]; e.target.value = ''; if (!file) return;
    try { saveUser({ ...user, avatar: await fileToAvatar(file) }); setErr(''); setMsg('Profile photo updated.'); } catch (ex) { setMsg(''); setErr(ex.message); }
  };
  const submit = e => { e.preventDefault(); saveUser({ ...user, ...form }); setErr(''); setMsg('Profile saved.'); };
  return <>
    <Head eyebrow="YOUR SPACE" title="My" em="profile."/>
    <div className="profile-card">
      <div className="profile-photo"><Avatar user={user} size={104}/><button type="button" className="photo-btn" onClick={() => fileRef.current.click()} aria-label="Change profile photo"><Camera size={16}/></button><input ref={fileRef} type="file" accept="image/*" hidden onChange={pickPhoto}/></div>
      <div className="profile-meta"><h2>{user?.name}</h2><span>{user?.email}</span>{user?.phone && <span>+91 {user.phone}</span>}
        <div className="profile-photo-actions"><button type="button" className="text-link" onClick={() => fileRef.current.click()}>{user?.avatar ? 'CHANGE PHOTO' : 'ADD PHOTO'}</button>{user?.avatar && <button type="button" className="text-link danger" onClick={() => saveUser({ ...user, avatar: '' })}>REMOVE</button>}</div></div>
      <div className="account-stats"><div><span>ORDERS</span><b>{orders.length}</b></div><div><span>WISHLIST</span><b>{wishlist.length}</b></div><div><span>ADDRESSES</span><b>{addresses.length}</b></div></div>
    </div>
    {err && <p className="auth-error" role="alert">{err}</p>}
    <div className="account-panel"><h3>Personal details</h3>
      <form className="account-form wide-form" onSubmit={submit}>
        <div className="form-grid">
          <label>Full name<input required value={form.name} onChange={set('name')} placeholder="Your full name"/></label>
          <label>Email address<input type="email" required value={form.email} onChange={set('email')}/></label>
          <label>Mobile number<input inputMode="numeric" pattern="[6-9][0-9]{9}" title="Enter a 10-digit mobile number" value={form.phone} onChange={set('phone')} placeholder="10-digit mobile number"/></label>
          <label>Alternate mobile (optional)<input inputMode="numeric" pattern="[6-9][0-9]{9}" title="Enter a 10-digit mobile number" value={form.altPhone} onChange={set('altPhone')} placeholder="Alternate number"/></label>
          <label>Date of birth<input type="date" max={new Date().toISOString().slice(0, 10)} value={form.dob} onChange={set('dob')}/></label>
          <div className="field-group"><span>Gender</span><div className="radio-row">{['Male', 'Female', 'Other'].map(g => <label key={g} className="radio-pill"><input type="radio" name="gender" checked={form.gender === g} onChange={() => setForm({ ...form, gender: g })}/>{g}</label>)}</div></div>
        </div>
        <button className="btn btn-primary">SAVE CHANGES</button><Note>{msg}</Note>
      </form>
    </div>
    <AddressBook/>
  </>;
}

/* ---------- Address book (Meesho / Flipkart style) ---------- */
const blankAddress = user => ({ name: user?.name || '', phone: user?.phone || '', altPhone: '', pincode: '', state: '', city: '', house: '', area: '', landmark: '', type: 'Home', isDefault: false });
export function AddressForm({ initial, onSave, onCancel, submitLabel = 'SAVE ADDRESS' }) {
  const [a, setA] = useState(initial); const set = k => e => setA({ ...a, [k]: e.target.value });
  return <form className="address-form" onSubmit={e => { e.preventDefault(); onSave(a); }}>
    <div className="form-grid">
      <label>Full name<input required value={a.name} onChange={set('name')} placeholder="Name of the receiver"/></label>
      <label>Mobile number<input required inputMode="numeric" pattern="[6-9][0-9]{9}" title="Enter a 10-digit mobile number" value={a.phone} onChange={set('phone')} placeholder="10-digit mobile number"/></label>
      <label>Pincode<input required inputMode="numeric" pattern="[1-9][0-9]{5}" title="Enter a 6-digit pincode" value={a.pincode} onChange={set('pincode')} placeholder="6-digit pincode"/></label>
      <label>State<select required value={a.state} onChange={set('state')}><option value="">Select state</option>{STATES.map(s => <option key={s}>{s}</option>)}</select></label>
      <label>City / District<input required value={a.city} onChange={set('city')} placeholder="City"/></label>
      <label>Alternate mobile (optional)<input inputMode="numeric" pattern="[6-9][0-9]{9}" title="Enter a 10-digit mobile number" value={a.altPhone} onChange={set('altPhone')}/></label>
      <label className="wide-field">House No., Building, Company<input required value={a.house} onChange={set('house')} placeholder="Flat / house number, building name"/></label>
      <label className="wide-field">Road name, Area, Colony<input required value={a.area} onChange={set('area')} placeholder="Street, area, colony"/></label>
      <label className="wide-field">Landmark (optional)<input value={a.landmark} onChange={set('landmark')} placeholder="Near hospital, temple, mall…"/></label>
    </div>
    <div className="field-group"><span>Address type</span><div className="radio-row">{[['Home', HomeIcon], ['Work', Briefcase], ['Other', MapPin]].map(([t, Icon]) => <label key={t} className="radio-pill"><input type="radio" name="addrtype" checked={a.type === t} onChange={() => setA({ ...a, type: t })}/><Icon size={14}/> {t}</label>)}</div></div>
    <label className="check-row"><input type="checkbox" checked={!!a.isDefault} onChange={e => setA({ ...a, isDefault: e.target.checked })}/> Make this my default address</label>
    <div className="form-actions"><button className="btn btn-primary">{submitLabel}</button>{onCancel && <button type="button" className="btn btn-outline" onClick={onCancel}>CANCEL</button>}</div>
  </form>;
}
export function AddressBook({ standalone }) {
  const { user, addresses, saveAddress, deleteAddress, setDefaultAddress } = useStore();
  const [editing, setEditing] = useState(null); // null | 'new' | address
  const [removing, setRemoving] = useState(null);
  const save = a => { saveAddress(a); setEditing(null); };
  return <div className="account-panel" id="addresses">
    {standalone && <Head eyebrow="DELIVERY DETAILS" title="Saved" em="addresses."/>}
    <div className="panel-head"><h3>{standalone ? 'Your addresses' : 'Saved addresses'}</h3>{!editing && <button className="btn btn-outline small-btn" onClick={() => setEditing('new')}><Plus size={14}/> ADD NEW ADDRESS</button>}</div>
    {editing && <div className="address-edit"><h4>{editing === 'new' ? 'Add a new address' : 'Edit address'}</h4><AddressForm initial={editing === 'new' ? blankAddress(user) : editing} onSave={save} onCancel={() => setEditing(null)}/></div>}
    {!addresses.length && !editing && <p className="muted">No address saved yet. Add one to speed up checkout.</p>}
    <div className="address-list">{addresses.map(a => <article key={a.id} className={`address-card ${a.isDefault ? 'is-default' : ''}`}>
      <div className="address-top"><span className="address-type">{a.type}</span>{a.isDefault && <span className="address-default">DEFAULT</span>}</div>
      <b>{a.name}</b><p>{addressLine(a)}</p><small>Mobile: {a.phone}{a.altPhone ? ` · Alt: ${a.altPhone}` : ''}</small>
      <div className="address-actions"><button onClick={() => { setEditing(a); window.scrollTo({ top: document.getElementById('addresses')?.offsetTop - 140, behavior: 'smooth' }); }}><Pencil size={14}/> Edit</button><button onClick={() => setRemoving(a)}><Trash2 size={14}/> Delete</button>{!a.isDefault && <button onClick={() => setDefaultAddress(a.id)}>Set as default</button>}</div>
    </article>)}</div>
    {removing && <ConfirmModal title="Delete this address?" text="This address will be removed from your account." confirmLabel="Delete" onCancel={() => setRemoving(null)} onConfirm={() => { deleteAddress(removing.id); setRemoving(null); }}/>}
  </div>;
}
export const AddressesPage = () => <AddressBook standalone/>;

/* ---------- Orders: search + tabs ---------- */
export function OrdersPage() {
  const { orders } = useStore(); const [tab, setTab] = useState('All'); const [q, setQ] = useState(''); const [, tick] = useState(0);
  useEffect(() => { const t = setInterval(() => tick(v => v + 1), 15000); return () => clearInterval(t); }, []);
  const tabs = { All: () => true, 'In progress': o => !o.cancelled && !o.returnRequested && orderStage(o) < 3, Delivered: o => !o.cancelled && !o.returnRequested && orderStage(o) >= 3, 'Return items': o => o.returnRequested, Cancelled: o => o.cancelled };
  const list = orders.filter(tabs[tab]).filter(o => !q.trim() || `${o.id} ${o.items.map(i => i.title).join(' ')}`.toLowerCase().includes(q.trim().toLowerCase()));
  return <>
    <Head eyebrow="YOUR PURCHASES" title="My" em="orders."/>
    <div className="orders-search"><Search size={16}/><input placeholder="Search your orders" value={q} onChange={e => setQ(e.target.value)}/></div>
    <div className="tab-row">{Object.keys(tabs).map(t => <button key={t} className={tab === t ? 'active' : ''} onClick={() => setTab(t)}>{t}</button>)}</div>
    {list.length ? list.map(o => <Link className="order-row order-card" to={`/track/${o.id}`} key={o.id}><div className="order-thumbnails">{o.items.slice(0, 3).map((item, i) => <img key={`${item.id}-${i}`} src={item.thumbnail || item.images?.[0]} alt={item.title}/>)}</div><span><b>{o.id}</b><small>{fmtDate(o.createdAt)} · {o.items.length} item{o.items.length > 1 ? 's' : ''} · {orderLabel(o)}</small><small className="order-item-names">{o.items.map(i => i.title).join(', ')}</small></span><strong>{money(o.total)}</strong><ChevronRight/></Link>)
      : <Empty icon={<Package size={30}/>} title="No orders" text={orders.length ? 'No orders match this filter.' : 'You have not requested any previous orders.'} cta={orders.length ? '' : 'Start shopping'}/>}
  </>;
}
export function ReturnsPage() {
  const { orders } = useStore(); const list = orders.filter(o => o.returnRequested);
  return <><Head eyebrow="EASY RETURNS" title="My" em="returns."/>
    {list.length ? list.map(o => <Link className="order-row order-card" to={`/track/${o.id}`} key={o.id}><div className="order-thumbnails">{o.items.slice(0, 3).map((item, i) => <img key={i} src={item.thumbnail || item.images?.[0]} alt={item.title}/>)}</div><span><b>{o.id}</b><small>Return requested on {fmtDate(o.returnRequested)}</small><small>Pickup will be arranged within 2 days.</small></span><strong>{money(o.total)}</strong><ChevronRight/></Link>)
      : <Empty icon={<Undo2 size={30}/>} title="No returns" text="Delivered orders can be returned from the order tracking page." to="/account/orders" cta="View my orders"/>}</>;
}

/* ---------- Coupons / payments / payment history / following ---------- */
export function CouponsPage() {
  const { setCoupon, coupon } = useStore(); const navigate = useNavigate(); const [copied, setCopied] = useState('');
  return <><Head eyebrow="SAVINGS" title="My" em="coupons."/>
    <div className="coupon-list">{COUPONS.map(c => <article className="coupon-card" key={c.code}><div className="coupon-left"><Ticket/><b>{c.title}</b></div><div className="coupon-body"><h4>{c.code}</h4><p>{c.text}</p></div><button className="btn btn-outline small-btn" onClick={() => { setCoupon(c.code); setCopied(c.code); navigate('/cart'); }}>{coupon === c.code ? 'APPLIED' : 'USE'}</button></article>)}</div>
    {copied && <Note>{copied} added to your bag.</Note>}</>;
}
export function PaymentsPage() {
  const { payments, addPayment, removePayment } = useStore(); const [type, setType] = useState('UPI'); const [f, setF] = useState({ upi: '', holder: '', number: '', expiry: '' }); const [err, setErr] = useState('');
  const set = k => e => setF({ ...f, [k]: e.target.value });
  const submit = e => {
    e.preventDefault(); setErr('');
    if (type === 'UPI') { if (!/^[\w.\-]{2,}@[a-zA-Z]{2,}$/.test(f.upi.trim())) return setErr('Enter a valid UPI ID, e.g. name@bank.'); addPayment({ type: 'UPI', label: f.upi.trim() }); }
    else { const digits = f.number.replace(/\s/g, ''); if (!/^\d{12,19}$/.test(digits)) return setErr('Enter a valid card number.'); if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(f.expiry)) return setErr('Expiry must look like MM/YY.'); addPayment({ type: 'Card', label: `Card ending ${digits.slice(-4)}`, holder: f.holder, expiry: f.expiry }); }
    setF({ upi: '', holder: '', number: '', expiry: '' });
  };
  return <><Head eyebrow="PAY YOUR WAY" title="Payment" em="methods."/>
    <div className="account-panel"><h3>Saved methods</h3>{payments.length ? payments.map(p => <div className="settings-row" key={p.id}><span><b>{p.type === 'UPI' ? <Smartphone size={15}/> : <CreditCard size={15}/>} {p.label}</b><small>{p.type === 'Card' ? `${p.holder || 'Card'} · Expires ${p.expiry}` : 'UPI ID'}</small></span><button className="text-link danger" onClick={() => removePayment(p.id)}>REMOVE</button></div>) : <p className="muted">No saved payment methods.</p>}</div>
    <div className="account-panel"><h3>Add a method</h3><div className="tab-row"><button className={type === 'UPI' ? 'active' : ''} onClick={() => setType('UPI')}>UPI</button><button className={type === 'Card' ? 'active' : ''} onClick={() => setType('Card')}>Credit / Debit card</button></div>
      <form className="account-form wide-form" onSubmit={submit}>
        {type === 'UPI' ? <label>UPI ID<input value={f.upi} onChange={set('upi')} placeholder="name@bank" required/></label> : <div className="form-grid"><label>Name on card<input value={f.holder} onChange={set('holder')} required/></label><label>Card number<input inputMode="numeric" value={f.number} onChange={set('number')} placeholder="XXXX XXXX XXXX XXXX" required/></label><label>Expiry (MM/YY)<input value={f.expiry} onChange={set('expiry')} placeholder="MM/YY" required/></label></div>}
        {err && <p className="auth-error" role="alert">{err}</p>}
        <button className="btn btn-primary">SAVE METHOD</button>
        <p className="demo-warning">Demo only: nothing is sent anywhere. For cards, only the last 4 digits are kept in this browser and the CVV is never asked for or stored.</p>
      </form></div></>;
}
/* ---------- Payment history (built from the user's orders) ---------- */
const COD = /cash on delivery/i;
export function paymentRecord(o) {
  const cod = COD.test(o.payment || ''); const delivered = !o.cancelled && orderStage(o) >= 3;
  let status, kind;
  if (o.cancelled) { status = cod ? 'Cancelled · nothing charged' : 'Refund initiated'; kind = cod ? 'neutral' : 'refund'; }
  else if (o.returnRequested) { status = 'Refund pending'; kind = 'refund'; }
  else if (cod && !delivered) { status = 'Pay on delivery'; kind = 'pending'; }
  else { status = cod ? 'Paid on delivery' : 'Paid'; kind = 'paid'; }
  return { id: o.id, txn: `TXN${String(o.id).replace(/\D/g, '').slice(-8) || o.id}`, date: o.createdAt, method: o.payment || 'Online payment', amount: o.total || 0, status, kind, order: o };
}
export function PaymentHistoryPage() {
  const { orders } = useStore(); const [tab, setTab] = useState('All');
  const records = useMemo(() => orders.map(paymentRecord).sort((a, b) => new Date(b.date) - new Date(a.date)), [orders]);
  const paid = records.filter(r => r.kind === 'paid').reduce((t, r) => t + r.amount, 0);
  const refunds = records.filter(r => r.kind === 'refund').reduce((t, r) => t + r.amount, 0);
  const tabs = [['All', () => true], ['Paid', r => r.kind === 'paid'], ['Pending', r => r.kind === 'pending'], ['Refunds', r => r.kind === 'refund']];
  const shown = records.filter(tabs.find(t => t[0] === tab)[1]);
  return <><Head eyebrow="YOUR TRANSACTIONS" title="Payment" em="history."/>
    <div className="account-stats pay-stats"><div><span>TRANSACTIONS</span><b>{records.length}</b></div><div><span>TOTAL PAID</span><b>{money(paid)}</b></div><div><span>REFUNDS</span><b>{money(refunds)}</b></div></div>
    {records.length ? <>
      <div className="tab-row">{tabs.map(([t]) => <button key={t} className={tab === t ? 'active' : ''} onClick={() => setTab(t)}>{t}</button>)}</div>
      {shown.length ? <div className="pay-list">{shown.map(r => <Link key={r.id} to={`/track/${r.id}`} className="pay-row">
        <span className="pay-icon"><Receipt size={18}/></span>
        <span className="pay-main"><b>{r.method}</b><small>Order {r.id} · {r.txn}</small><small>{new Date(r.date).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}</small></span>
        <span className="pay-side"><strong>{money(r.amount)}</strong><em className={`pay-badge ${r.kind}`}>{r.status}</em></span>
      </Link>)}</div> : <p className="muted">No {tab.toLowerCase()} payments to show.</p>}
    </> : <Empty icon={<Receipt size={30}/>} title="No payments yet" text="Once you place an order, its payment will be listed here."/>}
    <p className="demo-warning">Demo only: payment records are generated from the orders placed in this browser.</p></>;
}
export const SellerCard = ({ s }) => { const { following, toggleFollow } = useStore(); const on = following.includes(s.id); return <article className="seller-card"><div className="seller-logo">{s.name[0]}</div><div className="seller-info"><b>{s.name}</b><small>{s.category} · ★ {s.rating} · {s.followers} followers</small><p>{s.tagline}</p></div><div className="seller-actions"><button className={`btn small-btn ${on ? 'btn-outline' : 'btn-primary'}`} onClick={() => toggleFollow(s.id)}>{on ? 'FOLLOWING' : 'FOLLOW'}</button><Link className="text-link" to={`/shop?category=${encodeURIComponent(s.category)}`}>VIEW PRODUCTS</Link></div></article>; };
export function FollowingPage() {
  const { following } = useStore(); const list = SELLERS.filter(s => following.includes(s.id));
  return <><Head eyebrow="YOUR FAVOURITES" title="Following" em="sellers."/>{list.length ? <div className="seller-list">{list.map(s => <SellerCard key={s.id} s={s}/>)}</div> : <Empty icon={<Store size={30}/>} title="Not following anyone yet" text="Follow sellers to keep up with their new arrivals." to="/sellers" cta="Browse sellers"/>}</>;
}

/* ---------- Notifications ---------- */
export function NotificationsPage() {
  const { orders, readNotes, markRead } = useStore(); const [tab, setTab] = useState('All');
  const items = useMemo(() => {
    const fromOrders = orders.flatMap(o => { const s = orderStage(o); if (o.cancelled) return [{ id: `${o.id}-c`, text: `Order ${o.id} has been cancelled`, when: o.cancelledAt || o.createdAt, to: `/track/${o.id}` }]; return STAGES.slice(0, s + 1).map((st, i) => ({ id: `${o.id}-${i}`, text: i === 3 ? `Your package ${o.id} has been delivered` : `Order ${o.id}: ${st.toLowerCase()}`, when: new Date(new Date(o.createdAt).getTime() + i * 60000).toISOString(), to: `/track/${o.id}` })); });
    return [...fromOrders, { id: 'welcome', text: 'Welcome to SLICKO! Use SLICKO10 for 10% off your first order.', when: new Date().toISOString(), to: '/account/coupons' }].sort((a, b) => new Date(b.when) - new Date(a.when));
  }, [orders]);
  const unread = items.filter(i => !readNotes.includes(i.id)); const shown = tab === 'All' ? items : unread;
  return <><Head eyebrow="STAY IN THE KNOW" title="Notifications" em=""/>
    <div className="tab-row"><button className={tab === 'All' ? 'active' : ''} onClick={() => setTab('All')}>All notifications</button><button className={tab === 'Unread' ? 'active' : ''} onClick={() => setTab('Unread')}>Unread ({unread.length})</button>{unread.length > 0 && <button className="text-link" onClick={() => markRead(items.map(i => i.id))}>MARK ALL AS READ</button>}</div>
    {shown.length ? shown.map(n => <Link key={n.id} to={n.to} onClick={() => markRead([n.id])} className={`notification-row ${readNotes.includes(n.id) ? '' : 'unread'}`}><Bell/><span><b>{n.text}</b><small>{new Date(n.when).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}</small></span></Link>) : <p className="muted">You are all caught up.</p>}</>;
}

/* ---------- Settings ---------- */
const Switch = ({ checked, onChange, label }) => <button type="button" role="switch" aria-checked={checked} aria-label={label} className={`switch ${checked ? 'on' : ''}`} onClick={() => onChange(!checked)}><i/></button>;
export function SettingsPage() {
  const { settings, updateSettings } = useStore();
  return <><Head eyebrow="MAKE IT YOURS" title="Account" em="settings."/>
    <Link className="settings-row" to="/account/addresses"><span><b>Address information</b><small>Manage delivery addresses</small></span><ChevronRight/></Link>
    <div className="settings-row"><span><b>Language change</b><small>Your preferred language is remembered. Store text is currently shown in English.</small></span><select value={settings.language} onChange={e => updateSettings({ language: e.target.value })}>{['English', 'हिन्दी', 'தமிழ்', 'తెలుగు', 'ಕನ್ನಡ', 'മലയാളം'].map(l => <option key={l}>{l}</option>)}</select></div>
    <div className="settings-row"><span><b>Notification</b><small>Receive order and shopping updates</small></span><Switch label="Notifications" checked={settings.notifications} onChange={v => updateSettings({ notifications: v })}/></div>
    <div className="settings-row"><span><b>Dark mode</b><small>Switch the storefront appearance</small></span><Switch label="Dark mode" checked={!!settings.dark} onChange={v => updateSettings({ dark: v })}/></div></>;
}
/* ---------- Track / order details ---------- */
export function TrackOrder() {
  const { orderId } = useParams();
  const { orders, updateOrder } = useStore(); const order = orders.find(o => o.id === orderId); const [, tick] = useState(0); const [modal, setModal] = useState('');
  useEffect(() => { const t = setInterval(() => tick(v => v + 1), 10000); return () => clearInterval(t); }, []);
  if (!order) return <main className="page-shell"><div className="state-panel">This order is not available in this browser. <Link to="/account/orders">Back to my orders</Link></div></main>;
  const stage = orderStage(order); const items = order.items;
  return <main className="page-shell track-page"><div className="breadcrumb"><Link to="/account/orders">My orders</Link><ChevronRight size={13}/> Track order</div>
    <div className="tracking-card">
      <span className="eyebrow">ORDER JOURNEY</span><h1>{order.cancelled ? 'Order' : 'On its'} <em>{order.cancelled ? 'cancelled.' : stage >= 3 ? 'delivered.' : 'way.'}</em></h1>
      <div className="track-products"><h4>Selected products ({items.length})</h4><div>{items.map((p, i) => <figure key={i}><img src={p.thumbnail || p.images?.[0]} alt={p.title}/><figcaption>{money(p.price)}{p.quantity > 1 ? ` × ${p.quantity}` : ''}</figcaption></figure>)}</div></div>
      <div className="track-details"><h4>Order details</h4><div><span>Expected delivery date</span><b>{fmtDate(order.expectedDelivery || order.createdAt)}</b></div><div><span>Tracking ID</span><b>{order.trackingId || order.id}</b></div><div><span>Order reference</span><b>{order.id}</b></div><div><span>Payment</span><b>{order.payment}</b></div><div><span>Total</span><b>{money(order.total)}</b></div><div><span>Delivering to</span><b>{order.address}</b></div></div>
      {!order.cancelled && <div className="track-status"><h4>Order status</h4><ol>{STAGES.map((s, i) => <li key={s} className={i <= stage ? 'done' : ''}><i>{i <= stage ? <Check size={12}/> : ''}</i><div><b>{s}</b><small>{i <= stage ? fmtDate(new Date(new Date(order.createdAt).getTime() + i * 60000)) : 'Awaiting update'}</small></div></li>)}</ol></div>}
      {order.returnRequested && <p className="form-note"><Check size={15}/> Return requested on {fmtDate(order.returnRequested)}. Pickup will be arranged within 2 days.</p>}
      <div className="track-actions">
        {!order.cancelled && stage < 3 && <button className="btn btn-outline" onClick={() => setModal('cancel')}>CANCEL ORDER</button>}
        {!order.cancelled && stage >= 3 && !order.returnRequested && <button className="btn btn-outline" onClick={() => setModal('return')}>RETURN ITEMS</button>}
        <Link className="btn btn-primary" to="/">BACK TO HOME</Link>
      </div>
      <p className="demo-warning">Demo tracking: the order advances one step every minute so you can try every state.</p>
    </div>
    {modal === 'cancel' && <ConfirmModal title="Cancel this order?" text="This order will be cancelled and you will not be charged." confirmLabel="Cancel order" onCancel={() => setModal('')} onConfirm={() => { updateOrder(order.id, { cancelled: true, cancelledAt: new Date().toISOString() }); setModal(''); }}/>}
    {modal === 'return' && <ConfirmModal title="Return these items?" text="We will arrange a pickup within 2 days." confirmLabel="Request return" onCancel={() => setModal('')} onConfirm={() => { updateOrder(order.id, { returnRequested: new Date().toISOString() }); setModal(''); }}/>}
  </main>;
}
