import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowRight,
  Bell,
  Camera,
  Check,
  ChevronRight,
  Home as HomeIcon,
  Briefcase,
  MapPin,
  Pencil,
  Trash2,
  Search,
  Package,
  Plus,
  Ticket,
  Store,
  Undo2,
  CreditCard,
  HelpCircle,
  Lock,
  Settings,
  Smartphone,
  Receipt,
  Tag,
  Truck,
  UserRound,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { Avatar } from '../components/AccountLayout';
import ConfirmModal from '../components/ConfirmModal';
import { COUPONS, SELLERS, STAGES, STATES, addressLine, fileToAvatar, fmtDate, money, orderLabel, orderStage } from '../utils';
import { gsap, initInnerPageMotion } from '../utils/gsapAnimations';
import { orders as ordersApi, returns as returnsApi, profile as profileApi, notifications as notificationsApi } from '../api/services';
import { payForOrder } from '../api/razorpay';

const Head = ({ eyebrow, title, em }) => (
  <>
    <span className="eyebrow">{eyebrow}</span>
    <h1>
      {title} <em>{em}</em>
    </h1>
  </>
);
const Empty = ({ icon, title, text, to = '/shop', cta = 'Start shopping' }) => (
  <div className="empty-state compact">
    {icon && <div className="empty-icon">{icon}</div>}
    <h2>{title}</h2>
    <p>{text}</p>
    {cta && (
      <Link className="btn btn-primary" to={to}>
        {cta} <ArrowRight size={15} />
      </Link>
    )}
  </div>
);
const Note = ({ children }) =>
  children ? (
    <p className="form-note" role="status">
      <Check size={15} /> {children}
    </p>
  ) : null;

/* ---------- My profile (Spandana's implementation preserved) ---------- */
const addressText = a => (a && typeof a === 'object'
  ? [a.name, a.house, a.area, a.landmark, a.city, a.state].filter(Boolean).join(', ') + (a.pincode ? ` - ${a.pincode}` : '')
  : a || '');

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
  const submit = async e => {
    e.preventDefault(); setErr(''); setMsg('');
    const [first, ...rest] = String(form.name || '').trim().split(/\s+/);
    try {
      const saved = await profileApi.update({ firstName: first || undefined, lastName: rest.join(' '), phone: form.phone || '' });
      saveUser({ ...user, ...saved }); setMsg('Profile saved.');
    } catch (ex) { setErr(ex.message); }
  };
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

/* ---------- Address book ---------- */
const blankAddress = user => ({ name: user?.name || '', phone: user?.phone || '', altPhone: '', pincode: '', state: '', city: '', house: '', area: '', landmark: '', type: 'Home', isDefault: false });
export function AddressForm({ initial, onSave, onCancel, submitLabel = 'SAVE ADDRESS' }) {
  const [a, setA] = useState(initial);
  const set = k => e => setA({ ...a, [k]: e.target.value });
  return (
    <form className="address-form" onSubmit={e => { e.preventDefault(); onSave(a); }}>
      <div className="form-grid">
        <label>Full name<input required value={a.name} onChange={set('name')} placeholder="Name of the receiver" /></label>
        <label>Mobile number<input required inputMode="numeric" pattern="[6-9][0-9]{9}" title="Enter a 10-digit mobile number" value={a.phone} onChange={set('phone')} placeholder="10-digit mobile number" /></label>
        <label>Pincode<input required inputMode="numeric" pattern="[1-9][0-9]{5}" title="Enter a 6-digit pincode" value={a.pincode} onChange={set('pincode')} placeholder="6-digit pincode" /></label>
        <label>State<select required value={a.state} onChange={set('state')}><option value="">Select state</option>{STATES.map(s => <option key={s}>{s}</option>)}</select></label>
        <label>City / District<input required value={a.city} onChange={set('city')} placeholder="City" /></label>
        <label>Alternate mobile (optional)<input inputMode="numeric" pattern="[6-9][0-9]{9}" title="Enter a 10-digit mobile number" value={a.altPhone} onChange={set('altPhone')} /></label>
        <label className="wide-field">House No., Building, Company<input required value={a.house} onChange={set('house')} placeholder="Flat / house number, building name" /></label>
        <label className="wide-field">Road name, Area, Colony<input required value={a.area} onChange={set('area')} placeholder="Street, area, colony" /></label>
        <label className="wide-field">Landmark (optional)<input value={a.landmark} onChange={set('landmark')} placeholder="Near hospital, temple, mall…" /></label>
      </div>
      <div className="field-group">
        <span>Address type</span>
        <div className="radio-row">
          {[['Home', HomeIcon], ['Work', Briefcase], ['Other', MapPin]].map(([t, Icon]) => (
            <label key={t} className="radio-pill">
              <input type="radio" name="addrtype" checked={a.type === t} onChange={() => setA({ ...a, type: t })} />
              <Icon size={14} /> {t}
            </label>
          ))}
        </div>
      </div>
      <label className="check-row">
        <input type="checkbox" checked={!!a.isDefault} onChange={e => setA({ ...a, isDefault: e.target.checked })} /> Make this my default address
      </label>
      <div className="form-actions">
        <button type="submit" className="btn btn-primary">{submitLabel}</button>
        {onCancel && <button type="button" className="btn btn-outline" onClick={onCancel}>CANCEL</button>}
      </div>
    </form>
  );
}

export function AddressBook({ standalone }) {
  const { user, addresses, saveAddress, deleteAddress, setDefaultAddress } = useStore();
  const [editing, setEditing] = useState(null);
  const [removing, setRemoving] = useState(null);
  const save = async a => { if (await saveAddress(a)) setEditing(null); };

  return (
    <div className="account-panel" id="addresses">
      {standalone && <Head eyebrow="DELIVERY DETAILS" title="Saved" em="addresses." />}
      <div className="panel-head">
        <h3>{standalone ? 'Your addresses' : 'Saved addresses'}</h3>
        {!editing && (
          <button type="button" className="btn btn-outline small-btn" onClick={() => setEditing('new')}>
            <Plus size={14} /> ADD NEW ADDRESS
          </button>
        )}
      </div>

      {editing && (
        <div className="address-edit">
          <h4>{editing === 'new' ? 'Add a new address' : 'Edit address'}</h4>
          <AddressForm
            initial={editing === 'new' ? blankAddress(user) : editing}
            onSave={save}
            onCancel={() => setEditing(null)}
          />
        </div>
      )}

      {!addresses.length && !editing && (
        <p className="muted">No address saved yet. Add one to speed up checkout.</p>
      )}

      <div className="address-list">
        {addresses.map(a => (
          <article key={a.id} className={`address-card ${a.isDefault ? 'is-default' : ''}`}>
            <div className="address-top">
              <span className="address-type">{a.type}</span>
              {a.isDefault && <span className="address-default">DEFAULT</span>}
            </div>
            <b>{a.name}</b>
            <p>{addressLine(a)}</p>
            <small>Mobile: {a.phone}{a.altPhone ? ` · Alt: ${a.altPhone}` : ''}</small>
            <div className="address-actions">
              <button
                type="button"
                onClick={() => {
                  setEditing(a);
                  window.scrollTo({ top: document.getElementById('addresses')?.offsetTop - 140, behavior: 'smooth' });
                }}
              >
                <Pencil size={14} /> Edit
              </button>
              <button type="button" onClick={() => setRemoving(a)}>
                <Trash2 size={14} /> Delete
              </button>
              {!a.isDefault && (
                <button type="button" onClick={() => setDefaultAddress(a.id)}>
                  Set as default
                </button>
              )}
            </div>
          </article>
        ))}
      </div>

      {removing && (
        <ConfirmModal
          title="Delete this address?"
          text="This address will be removed from your account."
          confirmLabel="Delete"
          onCancel={() => setRemoving(null)}
          onConfirm={() => {
            deleteAddress(removing.id);
            setRemoving(null);
          }}
        />
      )}
    </div>
  );
}
export const AddressesPage = () => <AddressBook standalone />;

/* ---------- Orders: reference dark hero + filters + 4-stage timeline cards ---------- */
export function OrdersPage() {
  const { orders } = useStore();
  const [tab, setTab] = useState('All Orders');
  const [q, setQ] = useState('');
  const [, tick] = useState(0);
  const pageRef = useRef(null);

  useEffect(() => {
    window.scrollTo(0, 0);
    const t = setInterval(() => tick(v => v + 1), 15000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    if (!pageRef.current) return undefined;
    const ctx = gsap.context(() => initInnerPageMotion(pageRef.current), pageRef);
    return () => ctx.revert();
  }, [tab, orders.length]);

  const tabs = {
    'All Orders': () => true,
    Processing: o => !o.cancelled && !o.returnRequested && orderStage(o) < 2,
    Shipped: o => !o.cancelled && !o.returnRequested && orderStage(o) === 2,
    Delivered: o => !o.cancelled && !o.returnRequested && orderStage(o) >= 3,
  };

  const list = orders
    .filter(tabs[tab] || (() => true))
    .filter(
      o =>
        !q.trim() ||
        `${o.id} ${o.items.map(i => i.title).join(' ')}`.toLowerCase().includes(q.trim().toLowerCase())
    );

  const TIMELINE = ['Confirmed', 'Packed', 'Shipped', 'Delivered'];

  return (
    <main className="slk-ref-page" ref={pageRef}>
      <section className="slk-ref-hero">
        <div className="slk-ref-hero-inner">
          <div className="slk-ref-hero-copy" data-slk-hero>
            <h1>My Orders</h1>
            <p>Track, manage and get live updates on your purchases.</p>
          </div>
        </div>
        <div className="slk-ref-hero-media">
          <img
            src="https://images.unsplash.com/photo-1516257984-b1b4d707412e?auto=format&fit=crop&w=1000&q=85"
            alt="SLICKO Orders"
            style={{ objectPosition: 'center 34%' }}
          />
        </div>
      </section>

      <div className="slk-orders-wrap">
        <div className="slk-orders-toolbar">
          <div className="slk-ref-chips" role="tablist" aria-label="Order status filter">
            {Object.keys(tabs).map(t => (
              <button
                key={t}
                type="button"
                role="tab"
                aria-selected={tab === t}
                className={`slk-ref-chip${tab === t ? ' active' : ''}`}
                onClick={() => setTab(t)}
              >
                {t}
              </button>
            ))}
          </div>

          <div className="slk-orders-search">
            <Search size={15} />
            <input
              placeholder="Search orders by ID or item..."
              value={q}
              onChange={e => setQ(e.target.value)}
              aria-label="Search orders"
            />
          </div>
        </div>

        {list.length ? (
          <div data-slk-stagger-group>
            {list.map(o => {
              const stage = orderStage(o);
              const isDelivered = !o.cancelled && stage >= 3;
              return (
                <article className="slk-order-card slk-card" key={o.id} data-slk-item>
                  <div className="slk-order-head">
                    <div>
                      <h2 className="slk-order-id">Order #{o.orderNumber || o.id}</h2>
                      <span className="slk-order-date">Placed on {fmtDate(o.createdAt)}</span>
                    </div>
                    <strong className="slk-order-total">{money(o.total)}</strong>
                  </div>

                  <div className="slk-order-thumbs">
                    {o.items.slice(0, 4).map((item, idx) => (
                      <img
                        key={`${item.id}-${idx}`}
                        src={item.thumbnail || item.images?.[0]}
                        alt={item.title}
                        loading="lazy"
                      />
                    ))}
                    <span className="slk-order-items-meta">
                      {o.items.length} {o.items.length === 1 ? 'item' : 'items'}
                      {o.items[0] ? ` · ${o.items[0].title}` : ''}
                      {o.items.length > 1 ? ` +${o.items.length - 1} more` : ''}
                    </span>
                  </div>

                  {!o.cancelled && (
                    <div className="slk-order-timeline" aria-label="Order progress">
                      {TIMELINE.map((label, idx) => (
                        <div key={label} className={`slk-tl-node${idx <= stage ? ' done' : ''}`}>
                          <span className="slk-tl-dot" />
                          <span className="slk-tl-label">{label}</span>
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="slk-order-foot">
                    {o.cancelled ? (
                      <span className="slk-order-status-note is-cancelled">Order Cancelled</span>
                    ) : isDelivered ? (
                      <span className="slk-order-status-note is-delivered">
                        ● Delivered · {fmtDate(o.expectedDelivery || o.createdAt)}
                      </span>
                    ) : (
                      <span className="slk-order-status-note">
                        <Truck size={14} />
                        Expected Delivery: {fmtDate(o.expectedDelivery || o.createdAt)}
                      </span>
                    )}

                    <Link to={`/track/${o.id}`} className="slk-order-btn">
                      {isDelivered ? 'View Details' : 'Track Order'}
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <Empty
            icon={<Package size={28} />}
            title="No orders found"
            text={orders.length ? 'No orders match this status or search.' : 'You have not placed any orders yet.'}
            cta={orders.length ? '' : 'Start shopping'}
          />
        )}
      </div>
    </main>
  );
}

export function ReturnsPage() {
  const { orders } = useStore();
  const list = orders.filter(o => o.returnRequested);
  return (
    <>
      <Head eyebrow="EASY RETURNS" title="My" em="returns." />
      {list.length ? (
        list.map(o => (
          <Link className="order-row order-card" to={`/track/${o.id}`} key={o.id}>
            <div className="order-thumbnails">
              {o.items.slice(0, 3).map((item, i) => (
                <img key={i} src={item.thumbnail || item.images?.[0]} alt={item.title} />
              ))}
            </div>
            <span>
              <b>{o.orderNumber || o.id}</b>
              <small>Return requested on {fmtDate(o.returnRequested)}</small>
              <small>Pickup will be arranged within 2 days.</small>
            </span>
            <strong>{money(o.total)}</strong>
            <ChevronRight size={18} />
          </Link>
        ))
      ) : (
        <Empty
          icon={<Undo2 size={28} />}
          title="No returns"
          text="Delivered orders can be returned from the order tracking page."
          to="/account/orders"
          cta="View my orders"
        />
      )}
    </>
  );
}

/* ---------- Coupons / payments / payment history / following ---------- */
export function CouponsPage() {
  const { setCoupon, coupon } = useStore();
  const navigate = useNavigate();
  const [copied, setCopied] = useState('');
  return (
    <>
      <Head eyebrow="SAVINGS" title="My" em="coupons." />
      <div className="coupon-list">
        {COUPONS.map(c => (
          <article className="coupon-card" key={c.code}>
            <div className="coupon-left">
              <Ticket size={20} />
              <b>{c.title}</b>
            </div>
            <div className="coupon-body">
              <h4>{c.code}</h4>
              <p>{c.text}</p>
            </div>
            <button
              type="button"
              className="btn btn-outline small-btn"
              onClick={() => {
                setCoupon(c.code);
                setCopied(c.code);
                navigate('/cart');
              }}
            >
              {coupon === c.code ? 'APPLIED' : 'USE'}
            </button>
          </article>
        ))}
      </div>
      {copied && <Note>{copied} added to your bag.</Note>}
    </>
  );
}

export function PaymentsPage() {
  const { payments, addPayment, removePayment } = useStore();
  const [type, setType] = useState('UPI');
  const [f, setF] = useState({ upi: '', holder: '', number: '', expiry: '' });
  const [err, setErr] = useState('');
  const set = k => e => setF({ ...f, [k]: e.target.value });

  const submit = e => {
    e.preventDefault();
    setErr('');
    if (type === 'UPI') {
      if (!/^[\w.\-]{2,}@[a-zA-Z]{2,}$/.test(f.upi.trim())) return setErr('Enter a valid UPI ID, e.g. name@bank.');
      addPayment({ type: 'UPI', label: f.upi.trim() });
    } else {
      const digits = f.number.replace(/\s/g, '');
      if (!/^\d{12,19}$/.test(digits)) return setErr('Enter a valid card number.');
      if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(f.expiry)) return setErr('Expiry must look like MM/YY.');
      addPayment({ type: 'Card', label: `Card ending ${digits.slice(-4)}`, holder: f.holder, expiry: f.expiry });
    }
    setF({ upi: '', holder: '', number: '', expiry: '' });
  };

  return (
    <>
      <Head eyebrow="PAY YOUR WAY" title="Payment" em="methods." />
      <div className="account-panel">
        <h3>Saved methods</h3>
        {payments.length ? (
          payments.map(p => (
            <div className="settings-row" key={p.id}>
              <span>
                <b>
                  {p.type === 'UPI' ? <Smartphone size={15} /> : <CreditCard size={15} />} {p.label}
                </b>
                <small>{p.type === 'Card' ? `${p.holder || 'Card'} · Expires ${p.expiry}` : 'UPI ID'}</small>
              </span>
              <button type="button" className="text-link danger" onClick={() => removePayment(p.id)}>
                REMOVE
              </button>
            </div>
          ))
        ) : (
          <p className="muted">No saved payment methods.</p>
        )}
      </div>

      <div className="account-panel">
        <h3>Add a method</h3>
        <div className="tab-row">
          <button type="button" className={type === 'UPI' ? 'active' : ''} onClick={() => setType('UPI')}>UPI</button>
          <button type="button" className={type === 'Card' ? 'active' : ''} onClick={() => setType('Card')}>Credit / Debit card</button>
        </div>
        <form className="account-form wide-form" onSubmit={submit}>
          {type === 'UPI' ? (
            <label>
              UPI ID
              <input value={f.upi} onChange={set('upi')} placeholder="name@bank" required />
            </label>
          ) : (
            <div className="form-grid">
              <label>Name on card<input value={f.holder} onChange={set('holder')} required /></label>
              <label>Card number<input inputMode="numeric" value={f.number} onChange={set('number')} placeholder="XXXX XXXX XXXX XXXX" required /></label>
              <label>Expiry (MM/YY)<input value={f.expiry} onChange={set('expiry')} placeholder="MM/YY" required /></label>
            </div>
          )}
          {err && <p className="auth-error" role="alert">{err}</p>}
          <button type="submit" className="btn btn-primary">SAVE METHOD</button>
          <p className="demo-warning">
            Demo only: nothing is sent anywhere. For cards, only the last 4 digits are kept in this browser and the CVV is never asked for or stored.
          </p>
        </form>
      </div>
    </>
  );
}

/* ---------- Payment history ---------- */
const COD = /cash on delivery/i;
export function paymentRecord(o) {
  const cod = COD.test(o.payment || '');
  const delivered = !o.cancelled && orderStage(o) >= 3;
  let status, kind;
  if (o.cancelled) {
    status = cod ? 'Cancelled · nothing charged' : 'Refund initiated';
    kind = cod ? 'neutral' : 'refund';
  } else if (o.returnRequested) {
    status = 'Refund pending';
    kind = 'refund';
  } else if (cod && !delivered) {
    status = 'Pay on delivery';
    kind = 'pending';
  } else {
    status = cod ? 'Paid on delivery' : 'Paid';
    kind = 'paid';
  }
  return {
    id: o.id,
    txn: `TXN${String(o.id).replace(/\D/g, '').slice(-8) || o.id}`,
    date: o.createdAt,
    method: o.payment || 'Online payment',
    amount: o.total || 0,
    status,
    kind,
    order: o,
  };
}

export function PaymentHistoryPage() {
  const { orders } = useStore();
  const [tab, setTab] = useState('All');
  const records = useMemo(
    () => orders.map(paymentRecord).sort((a, b) => new Date(b.date) - new Date(a.date)),
    [orders]
  );
  const paid = records.filter(r => r.kind === 'paid').reduce((t, r) => t + r.amount, 0);
  const refunds = records.filter(r => r.kind === 'refund').reduce((t, r) => t + r.amount, 0);
  const tabs = [
    ['All', () => true],
    ['Paid', r => r.kind === 'paid'],
    ['Pending', r => r.kind === 'pending'],
    ['Refunds', r => r.kind === 'refund'],
  ];
  const shown = records.filter(tabs.find(t => t[0] === tab)[1]);

  return (
    <>
      <Head eyebrow="YOUR TRANSACTIONS" title="Payment" em="history." />
      <div className="account-stats pay-stats">
        <div><span>TRANSACTIONS</span><b>{records.length}</b></div>
        <div><span>TOTAL PAID</span><b>{money(paid)}</b></div>
        <div><span>REFUNDS</span><b>{money(refunds)}</b></div>
      </div>

      {records.length ? (
        <>
          <div className="tab-row">
            {tabs.map(([t]) => (
              <button type="button" key={t} className={tab === t ? 'active' : ''} onClick={() => setTab(t)}>
                {t}
              </button>
            ))}
          </div>
          {shown.length ? (
            <div className="pay-list">
              {shown.map(r => (
                <Link key={r.id} to={`/track/${r.id}`} className="pay-row">
                  <span className="pay-icon"><Receipt size={18} /></span>
                  <span className="pay-main">
                    <b>{r.method}</b>
                    <small>Order {r.id} · {r.txn}</small>
                    <small>{new Date(r.date).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}</small>
                  </span>
                  <span className="pay-side">
                    <strong>{money(r.amount)}</strong>
                    <em className={`pay-badge ${r.kind}`}>{r.status}</em>
                  </span>
                </Link>
              ))}
            </div>
          ) : (
            <p className="muted">No {tab.toLowerCase()} payments to show.</p>
          )}
        </>
      ) : (
        <Empty
          icon={<Receipt size={28} />}
          title="No payments yet"
          text="Once you place an order, its payment will be listed here."
        />
      )}
      <p className="demo-warning">Demo only: payment records are generated from the orders placed in this browser.</p>
    </>
  );
}

export const SellerCard = ({ s }) => {
  const { following, toggleFollow } = useStore();
  const on = following.includes(s.id);
  return (
    <article className="seller-card" data-slk-item>
      <div className="seller-logo">{s.name[0]}</div>
      <div className="seller-info">
        <b>{s.name}</b>
        <small>{s.category} · ★ {s.rating} · {s.followers} followers</small>
        <p>{s.tagline}</p>
      </div>
      <div className="seller-actions">
        <button
          type="button"
          className={`btn small-btn ${on ? 'btn-outline' : 'btn-primary'}`}
          onClick={() => toggleFollow(s.id)}
        >
          {on ? 'FOLLOWING' : 'FOLLOW'}
        </button>
        <Link className="text-link" to={`/shop?category=${encodeURIComponent(s.category)}`}>
          VIEW PRODUCTS
        </Link>
      </div>
    </article>
  );
};

export function FollowingPage() {
  const { following } = useStore();
  const list = SELLERS.filter(s => following.includes(s.id));
  return (
    <>
      <Head eyebrow="YOUR FAVOURITES" title="Following" em="sellers." />
      {list.length ? (
        <div className="seller-list">{list.map(s => <SellerCard key={s.id} s={s} />)}</div>
      ) : (
        <Empty
          icon={<Store size={28} />}
          title="Not following anyone yet"
          text="Follow verified houses to keep up with their new arrivals."
          to="/sellers"
          cta="Browse sellers"
        />
      )}
    </>
  );
}

/* ---------- Notifications: dark hero + Today / Earlier grouping ---------- */
export function NotificationsPage() {
  const { readNotes, markRead: markLocal, notify } = useStore();
  const [tab, setTab] = useState('All');
  const pageRef = useRef(null);

  useEffect(() => {
    window.scrollTo(0, 0);
    if (!pageRef.current) return undefined;
    const ctx = gsap.context(() => initInnerPageMotion(pageRef.current), pageRef);
    return () => ctx.revert();
  }, [tab]);

  const [server, setServer] = useState([]);
  const markRead = ids => {
    markLocal(ids);
    server.filter(n => ids.includes(n._id) && !n.readAt).forEach(n => notificationsApi.read(n._id).catch(e => notify(e.message)));
  };
  useEffect(() => { notificationsApi.list().then(setServer).catch(e => notify(e.message)); }, []); // eslint-disable-line

  const items = useMemo(() => {
    const fromOrders = server.map(n => ({
      id: n._id, kind: 'Orders', title: n.title, text: n.message, when: n.createdAt,
      to: n.order ? `/track/${n.order}` : '/account/orders', readAt: n.readAt,
    }));

    const promoNotes = COUPONS.map((c, idx) => ({
      id: `promo-${c.code}`,
      kind: 'Offers',
      title: c.title,
      text: `Use code ${c.code} at checkout — ${c.text}`,
      when: new Date(Date.now() - idx * 86400000).toISOString(),
      to: '/deals',
    }));

    const sysNote = {
      id: 'welcome-update',
      kind: 'Updates',
      title: 'Welcome to SLICKO Luxury Edit',
      text: 'Explore new winter tailoring, footwear drops, and partner labels.',
      when: new Date(Date.now() - 2 * 86400000).toISOString(),
      to: '/shop',
    };

    return [...fromOrders, ...promoNotes, sysNote].sort(
      (a, b) => new Date(b.when) - new Date(a.when)
    );
  }, [server]);

  const unreadIds = items.filter(i => !i.readAt && !readNotes.includes(i.id)).map(i => i.id);
  const filtered = tab === 'All' ? items : items.filter(i => i.kind === tab);

  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);
  const todayItems = filtered.filter(i => new Date(i.when) >= startOfToday);
  const earlierItems = filtered.filter(i => new Date(i.when) < startOfToday);

  const renderGroup = (title, group) =>
    group.length > 0 && (
      <section className="slk-notes-group" data-slk-stagger-group>
        <h2 className="slk-notes-group-title">{title}</h2>
        <div className="slk-note-list">
          {group.map(n => {
            const isUnread = !n.readAt && !readNotes.includes(n.id);
            const Icon = n.kind === 'Orders' ? Truck : n.kind === 'Offers' ? Tag : Bell;
            return (
              <Link
                key={n.id}
                to={n.to}
                onClick={() => markRead([n.id])}
                className="slk-note-card"
                data-slk-item
              >
                <span className="slk-note-ico">
                  <Icon size={18} />
                </span>
                <div className="slk-note-body">
                  <b>{n.title}</b>
                  <p>{n.text}</p>
                  <small>
                    {new Date(n.when).toLocaleString('en-IN', {
                      dateStyle: 'medium',
                      timeStyle: 'short',
                    })}
                  </small>
                </div>
                <span className="slk-note-right">
                  {isUnread && <i className="slk-unread-dot" aria-label="Unread" />}
                  <ChevronRight size={16} />
                </span>
              </Link>
            );
          })}
        </div>
      </section>
    );

  return (
    <main className="slk-ref-page" ref={pageRef}>
      <section className="slk-ref-hero">
        <div className="slk-ref-hero-inner">
          <div className="slk-ref-hero-copy" data-slk-hero>
            <h1>Notifications</h1>
            <p>Stay updated with your orders, seasonal offers and editorial drops.</p>
          </div>
        </div>
        <div className="slk-ref-hero-media">
          <img
            src="https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=1000&q=85"
            alt="SLICKO Notifications"
            style={{ objectPosition: 'center 46%' }}
          />
        </div>
      </section>

      <div className="slk-notes-wrap">
        <div className="slk-notes-toolbar">
          <div className="slk-ref-chips" role="tablist" aria-label="Notification filter">
            {['All', 'Orders', 'Offers', 'Updates'].map(t => (
              <button
                key={t}
                type="button"
                role="tab"
                aria-selected={tab === t}
                className={`slk-ref-chip${tab === t ? ' active' : ''}`}
                onClick={() => setTab(t)}
              >
                {t}
              </button>
            ))}
          </div>

          {unreadIds.length > 0 && (
            <button
              type="button"
              className="slk-notes-mark-all"
              onClick={() => markRead(unreadIds)}
            >
              Mark all as read ({unreadIds.length})
            </button>
          )}
        </div>

        {filtered.length ? (
          <>
            {renderGroup('Today', todayItems)}
            {renderGroup('Earlier', earlierItems)}
          </>
        ) : (
          <Empty
            icon={<Bell size={28} />}
            title="All caught up"
            text="No notifications in this category right now."
            to="/shop"
            cta="Explore Collection"
          />
        )}
      </div>
    </main>
  );
}

/* ---------- Settings & Address Workspace (Reference 10) ---------- */
const Switch = ({ checked, onChange, label }) => (
  <button
    type="button"
    role="switch"
    aria-checked={checked}
    aria-label={label}
    className={`switch ${checked ? 'on' : ''}`}
    onClick={() => onChange(!checked)}
  >
    <i />
  </button>
);

// POST /users/me/password
function ChangePasswordForm() {
  const { changePassword } = useStore();
  const [form, setForm] = useState({ currentPassword: '', newPassword: '', confirm: '' });
  const [state, setState] = useState({ busy: false, error: '', ok: '' });
  const set = k => e => setForm({ ...form, [k]: e.target.value });
  const submit = async e => {
    e.preventDefault();
    if (form.newPassword !== form.confirm) return setState({ busy: false, error: 'New passwords do not match.', ok: '' });
    setState({ busy: true, error: '', ok: '' });
    try {
      await changePassword({ currentPassword: form.currentPassword, newPassword: form.newPassword });
      setForm({ currentPassword: '', newPassword: '', confirm: '' });
      setState({ busy: false, error: '', ok: 'Password updated.' });
    } catch (err) { setState({ busy: false, error: err.message, ok: '' }); }
  };
  return (
    <form className="slk-pref-row" onSubmit={submit} style={{ display: 'block' }}>
      <div className="slk-pref-copy"><b>Change password</b><small>Use at least 8 characters.</small></div>
      <div className="form-grid" style={{ marginTop: 10 }}>
        <label>Current password<input type="password" required autoComplete="current-password" value={form.currentPassword} onChange={set('currentPassword')} /></label>
        <label>New password<input type="password" required minLength={8} autoComplete="new-password" value={form.newPassword} onChange={set('newPassword')} /></label>
        <label>Confirm new password<input type="password" required minLength={8} autoComplete="new-password" value={form.confirm} onChange={set('confirm')} /></label>
      </div>
      {state.error && <p role="alert" className="slk-inline-error">{state.error}</p>}
      {state.ok && <p role="status" className="slk-inline-ok">{state.ok}</p>}
      <button type="submit" className="btn btn-primary small-btn" style={{ marginTop: 10 }} disabled={state.busy}>{state.busy ? 'Saving…' : 'Update password'}</button>
    </form>
  );
}

export function SettingsPage() {
  const { user, settings, updateSettings, logout, logoutAll } = useStore();
  const [section, setSection] = useState('addresses');
  const [confirmLogout, setConfirmLogout] = useState(false);
  const [confirmAll, setConfirmAll] = useState(false);
  const pageRef = useRef(null);

  useEffect(() => {
    window.scrollTo(0, 0);
    if (!pageRef.current) return undefined;
    const ctx = gsap.context(() => initInnerPageMotion(pageRef.current), pageRef);
    return () => ctx.revert();
  }, []);

  const navItems = [
    { id: 'addresses', label: 'Addresses', icon: MapPin },
    { id: 'payments', label: 'Payments', icon: CreditCard },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'preferences', label: 'Preferences', icon: Settings },
    { id: 'security', label: 'Security', icon: Lock },
    { id: 'help', label: 'Help & Support', icon: HelpCircle },
  ];

  return (
    <main className="slk-ref-page" ref={pageRef}>
      <section className="slk-ref-hero">
        <div className="slk-ref-hero-inner">
          <div className="slk-ref-hero-copy" data-slk-hero>
            <h1>Settings</h1>
            <p>Manage your account preferences, saved addresses and delivery details.</p>
          </div>
        </div>
        <div className="slk-ref-hero-media">
          <img
            src="https://images.unsplash.com/photo-1524592094714-0f0654e20314?auto=format&fit=crop&w=1000&q=85"
            alt="SLICKO Settings"
          />
        </div>
      </section>

      <div className="slk-settings-wrap">
        <div className="slk-settings-grid">
          <aside className="slk-settings-nav" aria-label="Settings sections">
            {navItems.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                className={`slk-settings-nav-btn${section === id ? ' active' : ''}`}
                onClick={() => setSection(id)}
              >
                <Icon size={16} />
                <span>{label}</span>
              </button>
            ))}
            <Link to="/account" className="slk-settings-nav-btn" style={{ marginTop: 6, borderTop: '1px solid var(--slk-border)', paddingTop: 12 }}>
              <UserRound size={16} />
              <span>My Profile</span>
            </Link>
          </aside>

          <div className="slk-settings-col">
            {(section === 'addresses' || section === 'preferences' || section === 'notifications') && (
              <>
                {section !== 'preferences' && section !== 'notifications' && (
                  <div className="slk-settings-panel">
                    <AddressBook />
                  </div>
                )}

                <div className="slk-settings-panel">
                  <div className="slk-settings-panel-head">
                    <h2>Preferences</h2>
                  </div>

                  <div className="slk-pref-row">
                    <div className="slk-pref-copy">
                      <b>Email Notifications</b>
                      <small>Receive order updates and seasonal offers</small>
                    </div>
                    <Switch
                      label="Email Notifications"
                      checked={settings.emailNotifications ?? settings.notifications}
                      onChange={v => updateSettings({ emailNotifications: v, notifications: v })}
                    />
                  </div>

                  <div className="slk-pref-row">
                    <div className="slk-pref-copy">
                      <b>SMS Notifications</b>
                      <small>Get important delivery alerts via SMS</small>
                    </div>
                    <Switch
                      label="SMS Notifications"
                      checked={settings.smsNotifications ?? settings.notifications}
                      onChange={v => updateSettings({ smsNotifications: v })}
                    />
                  </div>

                  <div className="slk-pref-row">
                    <div className="slk-pref-copy">
                      <b>Marketing & Offers</b>
                      <small>Receive curated drops and private sale invitations</small>
                    </div>
                    <Switch
                      label="Marketing & Offers"
                      checked={settings.marketingOffers ?? true}
                      onChange={v => updateSettings({ marketingOffers: v })}
                    />
                  </div>

                  <div className="slk-pref-row">
                    <div className="slk-pref-copy">
                      <b>Dark Mode</b>
                      <small>Switch between Cinematic Ivory and Midnight Dark themes</small>
                    </div>
                    <Switch
                      label="Dark Mode"
                      checked={!!settings.dark}
                      onChange={v => updateSettings({ dark: v })}
                    />
                  </div>

                  <div className="slk-pref-row">
                    <div className="slk-pref-copy">
                      <b>Language Preference</b>
                      <small>Store interface preference</small>
                    </div>
                    <select
                      value={settings.language}
                      onChange={e => updateSettings({ language: e.target.value })}
                      style={{ height: 34, padding: '0 10px', borderRadius: 6, border: '1px solid var(--slk-border)', background: 'var(--slk-surface-alt)', color: 'var(--slk-text)' }}
                    >
                      {['English', 'हिन्दी', 'தமிழ்', 'తెలుగు', 'ಕನ್ನಡ', 'മലയാളം'].map(l => (
                        <option key={l}>{l}</option>
                      ))}
                    </select>
                  </div>
                </div>
              </>
            )}

            {section === 'payments' && (
              <div className="slk-settings-panel">
                <PaymentsPage />
              </div>
            )}

            {section === 'security' && (
              <div className="slk-settings-panel">
                <div className="slk-settings-panel-head">
                  <h2>Security & Session</h2>
                </div>
                <div className="slk-pref-row">
                  <div className="slk-pref-copy">
                    <b>Signed-in Account</b>
                    <small>{user?.email || 'Local browser session'}</small>
                  </div>
                  <button
                    type="button"
                    className="btn btn-outline small-btn"
                    onClick={() => setConfirmLogout(true)}
                  >
                    Log Out
                  </button>
                </div>
                <div className="slk-pref-row">
                  <div className="slk-pref-copy">
                    <b>Log out of all devices</b>
                    <small>Ends every active session for this account, including this one.</small>
                  </div>
                  <button type="button" className="btn btn-outline small-btn" onClick={() => setConfirmAll(true)}>
                    Log Out Everywhere
                  </button>
                </div>
                <ChangePasswordForm />
              </div>
            )}

            {section === 'help' && (
              <div className="slk-settings-panel">
                <div className="slk-settings-panel-head">
                  <h2>Help & Support</h2>
                </div>
                <div className="slk-pref-row">
                  <div className="slk-pref-copy">
                    <b>Customer Care & Returns</b>
                    <small>Read answers on delivery, 7-day exchanges, and payment queries.</small>
                  </div>
                  <Link className="btn btn-primary small-btn" to="/help">
                    Open Help Centre
                  </Link>
                </div>
                <div className="slk-pref-row">
                  <div className="slk-pref-copy">
                    <b>Frequently Asked Questions</b>
                    <small>Sizing, vouchers, order tracking & cancellations.</small>
                  </div>
                  <Link className="btn btn-outline small-btn" to="/faq">
                    View FAQs
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {confirmAll && (
        <ConfirmModal
          title="Log out of every device?"
          text="You will be signed out here and on every other browser or phone using this account."
          confirmLabel="Log Out Everywhere"
          onCancel={() => setConfirmAll(false)}
          onConfirm={async () => { setConfirmAll(false); await logoutAll(); }}
        />
      )}
      {confirmLogout && (
        <ConfirmModal
          title="Log out of SLICKO?"
          text="Your saved addresses and bag will stay stored for when you sign back in."
          confirmLabel="Log Out"
          onCancel={() => setConfirmLogout(false)}
          onConfirm={() => {
            setConfirmLogout(false);
            logout();
          }}
        />
      )}
    </main>
  );
}

/* ---------- Track / order details ---------- */
const RETURN_REASONS = ['Size does not fit', 'Item is damaged or defective', 'Received the wrong item', 'Quality not as expected', 'Changed my mind'];
function ReturnModal({ onCancel, onSubmit, busy }) {
  const [reason, setReason] = useState(RETURN_REASONS[0]);
  const [customerNote, setNote] = useState('');
  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" onClick={onCancel}>
      <form className="modal-card" onClick={e => e.stopPropagation()} onSubmit={e => { e.preventDefault(); onSubmit({ reason, customerNote: customerNote.trim() }); }}>
        <div className="modal-icon"><Undo2 size={26} /></div>
        <h3>Return these items?</h3>
        <p>Tell us why and we will arrange a pickup.</p>
        <label className="slk-modal-field">Reason
          <select value={reason} onChange={e => setReason(e.target.value)}>{RETURN_REASONS.map(r => <option key={r}>{r}</option>)}</select>
        </label>
        <label className="slk-modal-field">Note for the pickup team (optional)
          <textarea rows={2} maxLength={300} value={customerNote} onChange={e => setNote(e.target.value)} placeholder="Please arrange pickup" />
        </label>
        <div className="modal-actions">
          <button type="button" className="btn btn-outline" onClick={onCancel}>Cancel</button>
          <button type="submit" className="btn btn-primary" disabled={busy}>{busy ? 'Sending…' : 'Request return'}</button>
        </div>
      </form>
    </div>
  );
}

export function TrackOrder() {
  const { orderId } = useParams();
  const { orders, updateOrder, user, refreshOrders, notify } = useStore();
  const order = orders.find(o => o.id === orderId);
  const [, tick] = useState(0);
  const [modal, setModal] = useState('');
  const [working, setWorking] = useState(false);
  const pageRef = useRef(null);

  // Pull the latest status from the backend when the page opens.
  useEffect(() => { refreshOrders().catch(() => {}); }, [orderId]); // eslint-disable-line

  // POST /orders/:orderId/cancel
  const cancelOrder = async () => {
    setWorking(true);
    try { await ordersApi.cancel(order.id); await refreshOrders(); setModal(''); notify('Your order has been cancelled.'); }
    catch (e) { setModal(''); notify(e.message); }
    finally { setWorking(false); }
  };
  // POST /returns/orders/:orderId
  const requestReturn = async ({ reason, customerNote }) => {
    setWorking(true);
    try {
      const items = order.items.filter(i => i.orderItemId).map(i => ({ orderItemId: i.orderItemId, quantity: i.quantity }));
      await returnsApi.create(order.id, { reason, customerNote, items });
      updateOrder(order.id, { returnRequested: new Date().toISOString() });
      await refreshOrders().catch(() => {});
      setModal(''); notify('Return requested. We will arrange the pickup.');
    } catch (e) { setModal(''); notify(e.message); }
    finally { setWorking(false); }
  };
  // POST /payments/orders/:orderId/razorpay → Razorpay → POST /payments/orders/:orderId/verify
  const payNow = async () => {
    setWorking(true);
    try { await payForOrder(order, user); await refreshOrders(); notify('Payment received. Thank you!'); }
    catch (e) { notify(e.cancelled ? 'Payment was not completed.' : e.message); }
    finally { setWorking(false); }
  };

  useEffect(() => {
    const t = setInterval(() => tick(v => v + 1), 10000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    window.scrollTo(0, 0);
    if (!pageRef.current) return undefined;
    const ctx = gsap.context(() => {
      initInnerPageMotion(pageRef.current);
    }, pageRef);
    return () => ctx.revert();
  }, [orderId]);

  if (!order) {
    return (
      <main className="page-shell slk-page">
        <div className="state-panel">
          This order is not available in this browser. <Link className="text-link" to="/account/orders">Back to my orders</Link>
        </div>
      </main>
    );
  }

  const stage = orderStage(order);
  const items = order.items;

  return (
    <main className="page-shell slk-page track-page" ref={pageRef}>
      <nav className="slk-breadcrumb" aria-label="Breadcrumb" data-slk-hero>
        <Link to="/account/orders">My orders</Link>
        <ChevronRight size={13} />
        <span>Track order</span>
      </nav>

      <div className="tracking-card" data-slk-hero>
        <span className="eyebrow">ORDER JOURNEY</span>
        <h1>
          {order.cancelled ? 'Order' : 'On its'} <em>{order.cancelled ? 'cancelled.' : stage >= 3 ? 'delivered.' : 'way.'}</em>
        </h1>

        <div className="track-products">
          <h4>Selected products ({items.length})</h4>
          <div>
            {items.map((p, i) => (
              <figure key={i}>
                <img src={p.thumbnail || p.images?.[0]} alt={p.title} />
                <figcaption>
                  {money(p.price)}
                  {p.quantity > 1 ? ` × ${p.quantity}` : ''}
                </figcaption>
              </figure>
            ))}
          </div>
        </div>

        <div className="track-details">
          <h4>Order details</h4>
          <div><span>Expected delivery date</span><b>{fmtDate(order.expectedDelivery || order.createdAt)}</b></div>
          <div><span>Tracking ID</span><b>{order.trackingId || order.orderNumber || order.id}</b></div>
          <div><span>Order reference</span><b>{order.orderNumber || order.id}</b></div>
          <div><span>Payment</span><b>{order.payment}</b></div>
          <div><span>Total</span><b>{money(order.total)}</b></div>
          <div><span>Delivering to</span><b>{addressText(order.address)}</b></div>
        </div>

        {!order.cancelled && (
          <div className="track-status">
            <h4>Order status</h4>
            <ol>
              {STAGES.map((s, i) => (
                <li key={s} className={i <= stage ? 'done' : ''}>
                  <i>{i <= stage ? <Check size={12} /> : ''}</i>
                  <div>
                    <b>{s}</b>
                    <small>{i > stage ? 'Awaiting update' : order.backend ? (i === stage ? `Updated ${fmtDate(order.updatedAt || order.createdAt)}` : 'Completed') : fmtDate(new Date(new Date(order.createdAt).getTime() + i * 60000))}</small>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        )}

        {order.returnRequested && (
          <p className="form-note">
            <Check size={15} /> Return requested on {fmtDate(order.returnRequested)}. Pickup will be arranged within 2 days.
          </p>
        )}

        <div className="track-actions">
          {order.awaitingPayment && (
            <button type="button" className="btn btn-primary" disabled={working} onClick={payNow}>
              {working ? 'PLEASE WAIT…' : 'PAY NOW'}
            </button>
          )}
          {!order.cancelled && stage < 3 && (
            <button type="button" className="btn btn-outline" disabled={working} onClick={() => setModal('cancel')}>
              CANCEL ORDER
            </button>
          )}
          {!order.cancelled && stage >= 3 && !order.returnRequested && (
            <button type="button" className="btn btn-outline" disabled={working} onClick={() => setModal('return')}>
              RETURN ITEMS
            </button>
          )}
          <Link className="btn btn-primary" to="/">BACK TO HOME</Link>
        </div>

        {!order.backend && <p className="demo-warning">Demo tracking: the order advances one step every minute so you can try every state.</p>}
      </div>

      {modal === 'cancel' && (
        <ConfirmModal
          title="Cancel this order?"
          text="This order will be cancelled and you will not be charged."
          confirmLabel="Cancel order"
          onCancel={() => setModal('')}
          onConfirm={cancelOrder}
        />
      )}
      {modal === 'return' && <ReturnModal busy={working} onCancel={() => setModal('')} onSubmit={requestReturn} />}
    </main>
  );
}
