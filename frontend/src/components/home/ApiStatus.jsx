import React, { useEffect, useState } from 'react';
import { missingEndpoints, onMissingChange } from '../../api/useApi';
// Development-only: lists homepage endpoints the backend doesn't serve, so gaps are visible, not hidden.
export default function ApiStatus() {
  const [, tick] = useState(0);
  useEffect(() => onMissingChange(() => tick(n => n + 1)), []);
  const list = missingEndpoints();
  if (!import.meta.env.DEV || !list.length) return null;
  return <div className="dev-banner" role="status"><b>Backend gaps (dev only):</b><ul>{list.map(([k, m]) => <li key={k}><code>{k}</code> — {m}</li>)}</ul></div>;
}
