import React, { useRef, useState } from 'react';
import { Mail } from 'lucide-react';
import { home } from '../../api/services';

export default function Newsletter() {
  const [email, setEmail] = useState(''); const [msg, setMsg] = useState(null); const [busy, setBusy] = useState(false);
  const lock = useRef(false);
  const submit = async e => {
    e.preventDefault();
    if (lock.current) return;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return setMsg({ bad: true, t: 'Please enter a valid email address.' });
    lock.current = true; setBusy(true); setMsg(null);
    try { await home.subscribe(email); setMsg({ t: 'You’re subscribed. Thank you!' }); setEmail(''); }
    catch (err) {
      // A missing endpoint is reported as such — never a fake success.
      setMsg({ bad: true, t: err.status === 404 ? 'Newsletter sign-up isn’t available yet (the backend subscription endpoint is not set up).' : err.status === 409 ? 'This email is already subscribed.' : err.message });
    } finally { lock.current = false; setBusy(false); }
  };
  return (
    <div className="wrap"><form className="news" onSubmit={submit} noValidate>
      <div className="news-t"><Mail size={26} /><span><b>Stay in the Loop!</b>Get the latest deals, new arrivals and exclusive offers.</span></div>
      <input type="email" aria-label="Email address" placeholder="Enter your email address" value={email} onChange={e => setEmail(e.target.value)} />
      <button className="btn btn-primary" disabled={busy}>{busy ? 'Subscribing…' : 'Subscribe →'}</button>
      {msg && <p className={msg.bad ? 'err' : 'ok'} role="status">{msg.t}</p>}
    </form></div>
  );
}
