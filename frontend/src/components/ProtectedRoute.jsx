import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
export default function ProtectedRoute({ children }) {
  const { isAuthed, ready } = useAuth();
  const loc = useLocation();
  if (!ready) return <div className="state-box">Loading…</div>;
  return isAuthed ? children : <Navigate to="/login" replace state={{ from: loc.pathname }} />;
}
