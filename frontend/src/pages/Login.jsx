import React, { useEffect, useRef, useState } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { ArrowRight, Eye, EyeOff, KeyRound, ShieldCheck } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import Logo from '../components/Logo';
import { auth } from '../api/services';
import { gsap, initInnerPageMotion } from '../utils/gsapAnimations';

const AUTH_IMAGE =
  'https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&w=1400&q=85';

function PasswordInput({ value, onChange, placeholder = 'Enter password', minLength, show, setShow }) {
  return (
    <div className="password-field">
      <input
        type={show ? 'text' : 'password'}
        required
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        minLength={minLength}
      />
      <button
        type="button"
        onClick={() => setShow(!show)}
        aria-label={show ? 'Hide password' : 'Show password'}
      >
        {show ? <EyeOff size={16} /> : <Eye size={16} />}
      </button>
    </div>
  );
}

export default function Login() {
  const { user, signIn } = useStore();
  const location = useLocation();
  const gate = location.state || {};
  const pageRef = useRef(null);

  // The reset e-mail links here with ?token=<64 hex chars>
  const urlToken = new URLSearchParams(location.search).get('token') || '';

  // mode: login | signup | forgot | reset
  const [mode, setMode] = useState(urlToken ? 'reset' : gate.mode || 'login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [token, setToken] = useState(urlToken);
  const [newPass, setNewPass] = useState('');
  const [confirm, setConfirm] = useState('');
  const [show, setShow] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState(gate.reason || '');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  useEffect(() => {
    if (!pageRef.current) return undefined;
    const ctx = gsap.context(() => {
      initInnerPageMotion(pageRef.current);
    }, pageRef);
    return () => ctx.revert();
  }, [mode]);

  if (user) return <Navigate to={gate.from || '/'} replace />;

  const go = next => {
    setMode(next);
    setError('');
    setNotice('');
    setShow(false);
  };

  const submitAuth = async e => {
    e.preventDefault();
    setError('');
    setNotice('');
    setBusy(true);
    try {
      // POST /auth/register { firstName, lastName?, email, password }  or  POST /auth/login { email, password }
      const [firstName, ...rest] = name.trim().split(/\s+/);
      await signIn(mode, mode === 'signup'
        ? { firstName, lastName: rest.join(' '), email: email.trim(), password }
        : { email: email.trim(), password });
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const sendCode = async e => {
    e?.preventDefault();
    setError('');
    setNotice('');
    setBusy(true);
    try {
      // POST /auth/forgot-password { email } — the backend e-mails a reset link containing the token.
      await auth.forgot(email.trim());
      setMode('reset');
      setNotice('If an account exists for that email, a reset link has been sent. Paste the token from the email below.');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const submitReset = async e => {
    e.preventDefault();
    setError('');
    if (newPass !== confirm) return setError('Passwords do not match.');
    setBusy(true);
    try {
      // POST /auth/reset-password { token (64 hex chars), password }
      await auth.reset({ token: token.trim(), password: newPass });
      setPassword('');
      setNewPass('');
      setConfirm('');
      setToken('');
      setMode('login');
      setNotice('Your password has been reset. Please sign in with your new password.');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const art = (
    <div className="auth-art" style={{ backgroundImage: `url("${AUTH_IMAGE}")` }}>
      <div className="auth-art-overlay" aria-hidden="true" />
      <div className="auth-art-copy" data-slk-hero>
        <span className="eyebrow light-eyebrow">WELCOME TO SLICKO</span>
        <h1>
          Make room
          <br />
          for <em>your style.</em>
        </h1>
        <p>Curated international silhouettes, footwear, and timeless essentials.</p>
        <div className="auth-art-meta">
          <ShieldCheck size={14} /> Private member wishlist, fast checkout & live parcel tracking
        </div>
      </div>
    </div>
  );

  const feedback = (
    <>
      {error && <p role="alert" className="auth-error">{error}</p>}
      {notice && <p role="status" className="auth-success">{notice}</p>}
    </>
  );

  if (mode === 'forgot') {
    return (
      <main className="auth-page slk-auth-page" ref={pageRef}>
        {art}
        <div className="auth-form-stage">
          <form className="auth-card slk-card" onSubmit={sendCode} data-slk-hero>
            <span className="eyebrow">ACCOUNT RECOVERY</span>
            <h2>Forgot password?</h2>
            <p>Enter the email address you signed up with and we’ll email you a link to reset your password.</p>
            <label>
              Email address
              <input
                type="email"
                required
                autoFocus
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="you@example.com"
              />
            </label>
            {feedback}
            <button type="submit" className="btn btn-primary full-btn" disabled={busy}>
              {busy ? 'PLEASE WAIT…' : 'SEND RESET LINK'} <ArrowRight size={15} />
            </button>
            <div className="auth-switch">
              Remembered it?{' '}
              <button type="button" onClick={() => go('login')}>
                Back to sign in
              </button>
            </div>
          </form>
        </div>
      </main>
    );
  }

  if (mode === 'reset') {
    return (
      <main className="auth-page slk-auth-page" ref={pageRef}>
        {art}
        <div className="auth-form-stage">
          <form className="auth-card slk-card" onSubmit={submitReset} data-slk-hero>
            <span className="eyebrow">RESET PASSWORD</span>
            <h2>Choose a new password.</h2>
            <p>Open the reset link from your email (or paste its token here) and choose a new password.</p>
            <label>
              Reset token
              <input
                pattern="[0-9a-fA-F]{64}"
                title="The 64-character token from your reset email"
                required
                autoFocus={!token}
                value={token}
                onChange={e => setToken(e.target.value.replace(/\s/g, ''))}
                placeholder="64-character token from the email"
              />
            </label>
            <label>
              New password
              <PasswordInput
                value={newPass}
                onChange={e => setNewPass(e.target.value)}
                placeholder="At least 8 characters"
                minLength={8}
                show={show}
                setShow={setShow}
              />
            </label>
            <label>
              Confirm new password
              <PasswordInput
                value={confirm}
                onChange={e => setConfirm(e.target.value)}
                placeholder="Re-enter new password"
                minLength={8}
                show={show}
                setShow={setShow}
              />
            </label>
            {feedback}
            <button type="submit" className="btn btn-primary full-btn" disabled={busy}>
              {busy ? 'PLEASE WAIT…' : 'RESET PASSWORD'} <KeyRound size={15} />
            </button>
            <div className="auth-switch">
              Need a new link?{' '}
              <button type="button" onClick={() => go('forgot')}>
                Request again
              </button>{' '}
              ·{' '}
              <button type="button" onClick={() => go('login')}>
                Back to sign in
              </button>
            </div>
          </form>
        </div>
      </main>
    );
  }

  return (
    <main className="auth-page slk-auth-page" ref={pageRef}>
      {art}
      <div className="auth-form-stage">
        <form className="auth-card slk-card" onSubmit={submitAuth} data-slk-hero>
          <div style={{ marginBottom: 14 }}>
            <Logo />
          </div>
          <div className="auth-tabs" role="tablist">
            {[
              ['login', 'Sign in'],
              ['signup', 'Sign up'],
            ].map(([m, t]) => (
              <button
                type="button"
                role="tab"
                aria-selected={mode === m}
                key={m}
                className={mode === m ? 'active' : ''}
                onClick={() => go(m)}
              >
                {t}
              </button>
            ))}
          </div>

          <h2>{mode === 'login' ? 'Welcome back.' : 'Create your account.'}</h2>
          <p>Sign in to access your saved wishlist, bag, and order tracking.</p>

          {mode === 'signup' && (
            <label>
              Full name
              <input
                required
                value={name}
                onChange={e => setName(e.target.value)}
                placeholder="Your full name"
              />
            </label>
          )}
          <label>
            Email address
            <input
              type="email"
              required
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="you@example.com"
            />
          </label>
          <label>
            Password
            <PasswordInput
              value={password}
              onChange={e => setPassword(e.target.value)}
              minLength={mode === 'signup' ? 8 : undefined}
              show={show}
              setShow={setShow}
            />
          </label>

          {mode === 'login' && (
            <div className="forgot-row">
              <button type="button" className="forgot-link" onClick={() => go('forgot')}>
                Forgot password?
              </button>
            </div>
          )}

          {feedback}

          <button type="submit" className="btn btn-primary full-btn" disabled={busy}>
            {mode === 'login' ? 'SIGN IN' : 'CREATE ACCOUNT'} <ArrowRight size={15} />
          </button>

          <div className="auth-switch">
            {mode === 'login' ? 'New to SLICKO?' : 'Already have an account?'}{' '}
            <button type="button" onClick={() => go(mode === 'login' ? 'signup' : 'login')}>
              {mode === 'login' ? 'Create an account' : 'Sign in'}
            </button>
          </div>
        </form>
      </div>
    </main>
  );
}
