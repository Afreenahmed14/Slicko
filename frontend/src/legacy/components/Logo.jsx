import React from 'react';
import { Link } from 'react-router-dom';

// Official SLICKO logo supplied by the user.
export default function Logo({ light = false }) {
  return <Link className={`brand brand-image ${light ? 'brand-light' : ''}`} to="/" aria-label="SLICKO home">
    <img src="/images/slicko-logo.webp" alt="SLICKO — Fashion, Lifestyle, Beyond" />
  </Link>;
}
