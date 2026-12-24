import React from 'react';
import { useStore } from '../context/StoreContext';
import '../styles/api-feedback.css';

// Shows API errors / confirmations raised by the store (cart, wishlist, address, session).
export default function Toast() {
  const { notice } = useStore();
  if (!notice) return null;
  return <div className="slk-toast" role="status" aria-live="polite">{notice}</div>;
}
