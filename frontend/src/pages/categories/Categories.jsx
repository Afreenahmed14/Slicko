import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link, useNavigate } from 'react-router-dom';
import { CategoriesPage as Page } from '../Store';
import './Categories.css';

// Clicking a collection picture opens it in a pop-up that swings left and right, then settles upright.
export default function Categories() {
  const [open, setOpen] = useState(null);
  const navigate = useNavigate();

  const onClick = e => {
    const cover = e.target.closest('.slk-cat-cover');
    if (!cover || e.ctrlKey || e.metaKey) return;
    e.preventDefault();
    e.stopPropagation();
    const img = cover.querySelector('img');
    setOpen({ src: img.currentSrc || img.src, name: img.alt, href: cover.getAttribute('href') });
  };

  useEffect(() => {
    if (!open) return undefined;
    const onKey = e => { if (e.key === 'Escape') setOpen(null); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  return (
    <div onClickCapture={onClick}>
      <Page />
      {open && createPortal(
        <div className="col-pop" role="dialog" aria-modal="true" aria-label={open.name} onClick={e => e.target === e.currentTarget && setOpen(null)}>
          <figure>
            <img src={open.src} alt={open.name} />
            <h2>{open.name}</h2>
            <div>
              <button autoFocus onClick={() => setOpen(null)}>Close</button>
              <Link to={open.href} onClick={e => { e.preventDefault(); e.stopPropagation(); navigate(open.href); }}>Shop this collection</Link>
            </div>
          </figure>
        </div>,
        document.body
      )}
    </div>
  );
}
