import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { orders } from '../api/services';
import { Loading, ErrorBox, Empty } from '../components/States';
import { money } from '../components/ProductCard';

export default function Orders() {
  const [list, setList] = useState(null); const [err, setErr] = useState(''); const [track, setTrack] = useState({});
  const { state } = useLocation();
  const load = () => { setErr(''); orders.mine().then(setList).catch(e => setErr(e.message)); };
  useEffect(() => { load(); }, []); // eslint-disable-line
  const doTrack = id => orders.track(id).then(t => setTrack(s => ({ ...s, [id]: t }))).catch(e => setTrack(s => ({ ...s, [id]: { error: e.message } })));
  return (
    <section className="wrap section">
      <h1 className="h-page">My Orders</h1>
      {state?.placed && <div className="notice">Your order has been placed. Thank you for shopping with SLICKO!</div>}
      {err ? <ErrorBox message={err} onRetry={load} /> : !list ? <Loading /> : !list.length ? <Empty title="No orders yet" text="Orders you place will appear here."><Link className="btn btn-primary" to="/new-arrivals">Start Shopping</Link></Empty>
        : <div className="list">{list.map(o => { const id = o._id || o.id; const t = track[id]; return (
          <div className="panel" key={id}>
            <div className="ord-head"><b>Order #{String(id).slice(-8).toUpperCase()}</b><span className="status">{o.status || o.orderStatus || 'Placed'}</span></div>
            <p className="muted">{o.createdAt && new Date(o.createdAt).toLocaleDateString()} · Total {money(o.totalAmount ?? o.total ?? o.totalPrice)}</p>
            <button className="btn btn-ghost sm" onClick={() => doTrack(id)}>Track order</button>
            {t && <pre className="track">{t.error ? t.error : JSON.stringify(t, null, 2)}</pre>}
          </div>); })}</div>}
    </section>
  );
}
