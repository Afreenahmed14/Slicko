import React from 'react';
import { AlertCircle } from 'lucide-react';
export default function ConfirmModal({ title, text, confirmLabel = 'Confirm', onCancel, onConfirm }) {
  return <div className="modal-backdrop" role="dialog" aria-modal="true" onClick={onCancel}><div className="modal-card" onClick={e => e.stopPropagation()}><div className="modal-icon"><AlertCircle size={26}/></div><h3>{title}</h3><p>{text}</p><div className="modal-actions"><button className="btn btn-outline" onClick={onCancel}>Cancel</button><button className="btn btn-primary" onClick={onConfirm}>{confirmLabel}</button></div></div></div>;
}
