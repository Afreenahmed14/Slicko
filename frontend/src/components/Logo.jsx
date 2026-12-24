import React from 'react';
import { Link } from 'react-router-dom';

// Dual-contrast official SLICKO logos:
// - Dark surfaces (Header, Footer, or Dark Mode) render white-ink slicko-logo-dark.png
// - Light surfaces in Light Mode render dark-ink slicko-logo-light.png
export default function Logo({ light = false }) {
  return (
    <Link
      className={`brand brand-image ${light ? 'brand-light on-dark-bg' : 'on-light-bg'}`}
      to="/"
      aria-label="SLICKO home"
    >
      <img
        className="logo-img-darkbg"
        src="/images/slicko-logo-dark.png"
        alt="SLICKO — Fashion, Lifestyle, Beyond"
      />
      <img
        className="logo-img-lightbg"
        src="/images/slicko-logo-light.png"
        alt="SLICKO — Fashion, Lifestyle, Beyond"
      />
    </Link>
  );
}
