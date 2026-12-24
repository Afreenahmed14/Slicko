// SLICKO AUTH LAYER (frontend demo)
// Accounts, password hashes and reset codes live in this browser's localStorage.
// To use a real backend later, replace each function body with a fetch() to your server
// (e.g. POST /auth/login, /auth/signup, /auth/forgot-password, /auth/reset-password)
// and keep the same inputs / outputs.

const ACCOUNTS_KEY = 'slicko_accounts';
const RESET_KEY = 'slicko_reset';
const RESET_MINUTES = 10;

const readJSON = (key, fallback) => { try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; } };
const writeJSON = (key, value) => { try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* storage blocked */ } };
const norm = email => String(email || '').trim().toLowerCase();

async function hash(password, salt) {
  const text = `${salt}:${password}`;
  try {
    const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
    return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('');
  } catch {
    return btoa(unescape(encodeURIComponent(text))); // fallback when SubtleCrypto is unavailable
  }
}
const newSalt = () => Math.random().toString(36).slice(2, 12);
const accounts = () => readJSON(ACCOUNTS_KEY, {});

export async function authenticate(mode, { name, email, password }) {
  const key = norm(email); const all = accounts();
  if (mode === 'signup') {
    if (all[key]) throw new Error('An account with this email already exists. Please sign in.');
    const salt = newSalt();
    all[key] = { name: name?.trim() || key.split('@')[0], email: key, salt, hash: await hash(password, salt) };
    writeJSON(ACCOUNTS_KEY, all);
    return { user: { name: all[key].name, email: key } };
  }
  const acct = all[key];
  if (!acct) throw new Error('No account found with this email. Please create an account.');
  if (acct.hash !== await hash(password, acct.salt)) throw new Error('Incorrect password. Please try again or use “Forgot password?”.');
  return { user: { name: acct.name, email: key } };
}

// Step 1 of "Forgot password": create a 6-digit code valid for 10 minutes.
// A real backend would e-mail this code; the demo returns it so the UI can show it.
export async function requestPasswordReset(email) {
  const key = norm(email);
  if (!accounts()[key]) throw new Error('We could not find an account with this email address.');
  const code = String(Math.floor(100000 + Math.random() * 900000));
  writeJSON(RESET_KEY, { email: key, code, expires: Date.now() + RESET_MINUTES * 60000 });
  return { code, minutes: RESET_MINUTES };
}

// Step 2: verify the code and save the new password.
export async function resetPassword({ email, code, password }) {
  const key = norm(email); const req = readJSON(RESET_KEY, null);
  if (!req || req.email !== key) throw new Error('Please request a new reset code.');
  if (Date.now() > req.expires) { localStorage.removeItem(RESET_KEY); throw new Error('This code has expired. Please request a new one.'); }
  if (String(code).trim() !== req.code) throw new Error('That code is not correct. Please check and try again.');
  const all = accounts(); if (!all[key]) throw new Error('Account not found.');
  const salt = newSalt(); all[key] = { ...all[key], salt, hash: await hash(password, salt) };
  writeJSON(ACCOUNTS_KEY, all); localStorage.removeItem(RESET_KEY);
  return true;
}
