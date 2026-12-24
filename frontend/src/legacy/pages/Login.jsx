import React, { useState } from 'react';
import { Navigate } from 'react-router-dom';
import { ArrowRight, Eye, EyeOff, KeyRound, MailCheck } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { authenticate, requestPasswordReset, resetPassword } from '../api';

const AUTH_IMAGE = 'https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&w=1200&q=85';

function PasswordInput({ value, onChange, placeholder = 'Enter password', minLength, show, setShow }) {
  return <div className="password-field"><input type={show ? 'text' : 'password'} required value={value} onChange={onChange} placeholder={placeholder} minLength={minLength}/><button type="button" onClick={() => setShow(!show)} aria-label="Show or hide password">{show ? <EyeOff size={16}/> : <Eye size={16}/>}</button></div>;
}

export default function Login() {
  const { user, saveUser } = useStore();
  // mode: login | signup | forgot (email step) | reset (code + new password step)
  const [mode, setMode] = useState('login');
  const [name, setName] = useState(''); const [email, setEmail] = useState(''); const [password, setPassword] = useState('');
  const [code, setCode] = useState(''); const [newPass, setNewPass] = useState(''); const [confirm, setConfirm] = useState('');
  const [demoCode, setDemoCode] = useState(null); const [show, setShow] = useState(false);
  const [error, setError] = useState(''); const [notice, setNotice] = useState(''); const [busy, setBusy] = useState(false);

  // Once signed in, always land on the Home page (not the profile page).
  if (user) return <Navigate to="/" replace/>;

  const go = next => { setMode(next); setError(''); setNotice(''); setShow(false); };

  const submitAuth = async e => {
    e.preventDefault(); setError(''); setNotice(''); setBusy(true);
    try {
      const result = await authenticate(mode, { name, email, password });
      if (result.token) localStorage.setItem('slicko_token', result.token);
      saveUser(result.user);
    } catch (err) { setError(err.message); } finally { setBusy(false); }
  };

  const sendCode = async e => {
    e?.preventDefault(); setError(''); setNotice(''); setBusy(true);
    try {
      const res = await requestPasswordReset(email);
      setDemoCode(res); setCode(''); setMode('reset');
    } catch (err) { setError(err.message); } finally { setBusy(false); }
  };

  const submitReset = async e => {
    e.preventDefault(); setError('');
    if (newPass !== confirm) return setError('Passwords do not match.');
    setBusy(true);
    try {
      await resetPassword({ email, code, password: newPass });
      setPassword(''); setNewPass(''); setConfirm(''); setCode(''); setDemoCode(null);
      setMode('login'); setNotice('Your password has been reset. Please sign in with your new password.');
    } catch (err) { setError(err.message); } finally { setBusy(false); }
  };

  const art = <div className="auth-art" style={{ backgroundImage: `linear-gradient(90deg,rgba(33,22,14,.9),rgba(33,22,14,.35)),url("${AUTH_IMAGE}")` }}><span className="eyebrow light-eyebrow">WELCOME TO SLICKO</span><h1>Make room<br/>for <em>your style.</em></h1><p>Fashion. Lifestyle. Beyond.</p></div>;
  const feedback = <>{error && <p role="alert" className="auth-error">{error}</p>}{notice && <p role="status" className="auth-success">{notice}</p>}</>;

  if (mode === 'forgot') return <main className="auth-page">{art}
    <form className="auth-card" onSubmit={sendCode}>
      <h2>Forgot password?</h2>
      <p>Enter the email address you signed up with and we’ll give you a code to reset your password.</p>
      <label>Email address<input type="email" required autoFocus value={email} onChange={e => setEmail(e.target.value)} placeholder="Email address"/></label>
      {feedback}
      <button className="btn btn-primary full-btn" disabled={busy}>{busy ? 'PLEASE WAIT…' : 'SEND RESET CODE'} <ArrowRight size={15}/></button>
      <div className="auth-switch">Remembered it? <button type="button" onClick={() => go('login')}>Back to sign in</button></div>
    </form></main>;

  if (mode === 'reset') return <main className="auth-page">{art}
    <form className="auth-card" onSubmit={submitReset}>
      <h2>Reset your password.</h2>
      <p>Enter the 6-digit code for <b>{email}</b> and choose a new password.</p>
      {demoCode && <div className="demo-code" role="status"><MailCheck size={16}/><span>Demo mode: no email is sent. Your code is <b>{demoCode.code}</b> (valid for {demoCode.minutes} minutes).</span></div>}
      <label>6-digit code<input inputMode="numeric" pattern="[0-9]{6}" maxLength={6} required autoFocus value={code} onChange={e => setCode(e.target.value.replace(/\D/g, ''))} placeholder="123456"/></label>
      <label>New password<PasswordInput value={newPass} onChange={e => setNewPass(e.target.value)} placeholder="At least 8 characters" minLength={8} show={show} setShow={setShow}/></label>
      <label>Confirm new password<PasswordInput value={confirm} onChange={e => setConfirm(e.target.value)} placeholder="Re-enter new password" minLength={8} show={show} setShow={setShow}/></label>
      {feedback}
      <button className="btn btn-primary full-btn" disabled={busy}>{busy ? 'PLEASE WAIT…' : 'RESET PASSWORD'} <KeyRound size={15}/></button>
      <div className="auth-switch">Didn’t get a code? <button type="button" onClick={sendCode}>Send again</button> · <button type="button" onClick={() => go('login')}>Back to sign in</button></div>
    </form></main>;

  return <main className="auth-page">{art}
    <form className="auth-card" onSubmit={submitAuth}>
      <div className="auth-tabs">{[['login', 'Sign in'], ['signup', 'Sign up']].map(([m, t]) => <button type="button" key={m} className={mode === m ? 'active' : ''} onClick={() => go(m)}>{t}</button>)}</div>
      <h2>{mode === 'login' ? 'Welcome back.' : 'Create your account.'}</h2>
      <p>Sign in to enjoy a more personal shopping experience.</p>
      {mode === 'signup' && <label>Full name<input required value={name} onChange={e => setName(e.target.value)} placeholder="Your name"/></label>}
      <label>Email address<input type="email" required value={email} onChange={e => setEmail(e.target.value)} placeholder="Email address"/></label>
      <label>Password<PasswordInput value={password} onChange={e => setPassword(e.target.value)} minLength={mode === 'signup' ? 8 : undefined} show={show} setShow={setShow}/></label>
      {mode === 'login' && <div className="forgot-row"><button type="button" className="forgot-link" onClick={() => go('forgot')}>Forgot password?</button></div>}
      {feedback}
      <button className="btn btn-primary full-btn" disabled={busy}>{mode === 'login' ? 'SIGN IN' : 'CREATE ACCOUNT'} <ArrowRight size={15}/></button>
      <small className="demo-warning">Demo sign-in: details are stored locally; no real authentication service is connected.</small>
      <div className="auth-switch">{mode === 'login' ? 'New to SLICKO?' : 'Already have an account?'} <button type="button" onClick={() => go(mode === 'login' ? 'signup' : 'login')}>{mode === 'login' ? 'Create an account' : 'Sign in'}</button></div>
    </form></main>;
}
