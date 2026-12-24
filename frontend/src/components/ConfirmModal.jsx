import React, { useEffect, useRef } from 'react';
import { AlertCircle } from 'lucide-react';
import { gsap, prefersReducedMotion } from '../utils/gsapAnimations';

export default function ConfirmModal({ title, text, confirmLabel = 'Confirm', onCancel, onConfirm }) {
  const cardRef = useRef(null);
  useEffect(() => {
    const el = cardRef.current;
    if (!el || prefersReducedMotion()) return undefined;
    const tween = gsap.fromTo(
      el,
      { scale: 0.94, y: 16, opacity: 0 },
      { scale: 1, y: 0, opacity: 1, duration: 0.3, ease: 'power3.out', clearProps: 'transform,opacity' }
    );
    return () => tween.kill();
  }, []);

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" onClick={onCancel}>
      <div className="modal-card" ref={cardRef} onClick={e => e.stopPropagation()}>
        <div className="modal-icon"><AlertCircle size={26} /></div>
        <h3>{title}</h3>
        <p>{text}</p>
        <div className="modal-actions">
          <button type="button" className="btn btn-outline" onClick={onCancel}>Cancel</button>
          <button type="button" className="btn btn-primary" onClick={onConfirm}>{confirmLabel}</button>
        </div>
      </div>
    </div>
  );
}

