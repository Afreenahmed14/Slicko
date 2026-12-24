import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { BRAND_EDIT_GROUPS } from '../../../api';
import { SELLERS } from '../../../utils';
import ProductCard from '../../ProductCard';
import { createInfiniteMarquee } from '../../../utils/gsapAnimations';

export default function BrandShowcase({ products, loading }) {
  const marqueeRef = useRef(null);
  const [dept, setDept] = useState("Men's Clothing");

  const brandNames = useMemo(() => {
    const all = [
      ...BRAND_EDIT_GROUPS.menInternational,
      ...BRAND_EDIT_GROUPS.womenInternational,
      ...BRAND_EDIT_GROUPS.menLocal,
      ...BRAND_EDIT_GROUPS.womenLocal,
      ...SELLERS.map(s => s.name),
    ];
    return [...new Set(all)];
  }, []);

  const deptBrands = useMemo(
    () =>
      dept === "Men's Clothing"
        ? [...BRAND_EDIT_GROUPS.menInternational, ...BRAND_EDIT_GROUPS.menLocal]
        : [...BRAND_EDIT_GROUPS.womenInternational, ...BRAND_EDIT_GROUPS.womenLocal],
    [dept]
  );

  const [activeBrand, setActiveBrand] = useState(BRAND_EDIT_GROUPS.menInternational[0]);

  useEffect(() => {
    setActiveBrand(deptBrands[0]);
  }, [deptBrands]);

  useEffect(() => {
    const track = marqueeRef.current;
    if (!track) return undefined;
    return createInfiniteMarquee(track, 34);
  }, []);

  const brandProducts = useMemo(() => {
    if (!products?.length) return [];
    const exact = products.filter(
      p => p.brand === activeBrand && p.parentCategory === dept && p.isBrandEdit
    );
    return exact.slice(0, 5);
  }, [products, activeBrand, dept]);

  return (
    <section className="sx-brands-section" id="brands" aria-label="Brand showcase and label directory">
      {/* Seamless Marquee Strip */}
      <div className="sx-wrap sx-brand-strip-head">
        <div>
          <span className="sx-eyebrow">PARTNER HOUSES & LABELS</span>
          <h2>Good taste has <em>no borders.</em></h2>
        </div>
        <Link to="/sellers" className="sx-text-link">
          All Trusted Sellers <ArrowUpRight size={14} />
        </Link>
      </div>

      <div className="sx-brand-marquee-wrap">
        <div className="sx-brand-marquee-track" ref={marqueeRef}>
          {[0, 1].map(copy => (
            <div className="sx-brand-marquee-group" key={copy} aria-hidden={copy === 1}>
              {brandNames.map(name => (
                <Link
                  key={`${copy}-${name}`}
                  to={`/shop?search=${encodeURIComponent(name)}`}
                  className="sx-marquee-item"
                  tabIndex={copy === 1 ? -1 : 0}
                >
                  <span>{name}</span>
                  <i aria-hidden="true" />
                </Link>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* Interactive Brand Directory */}
      {!loading && products?.length > 0 && (
        <div className="sx-wrap sx-brand-directory">
          <div className="sx-dir-top">
            <div className="sx-dir-depts" role="tablist" aria-label="Select department">
              {["Men's Clothing", "Women's Clothing"].map(d => (
                <button
                  key={d}
                  type="button"
                  role="tab"
                  aria-selected={dept === d}
                  className={dept === d ? 'active' : ''}
                  onClick={() => setDept(d)}
                >
                  {d === "Men's Clothing" ? "Men's Label Edit" : "Women's Label Edit"}
                </button>
              ))}
            </div>
            <Link to={`/shop?category=${encodeURIComponent(dept)}`} className="sx-text-link">
              Shop {dept.replace(' Clothing', '')} <ArrowUpRight size={14} />
            </Link>
          </div>

          <div className="brand-tabs" role="tablist" aria-label="Select brand">
            {deptBrands.map(name => (
              <button
                key={name}
                type="button"
                role="tab"
                aria-selected={activeBrand === name}
                className={activeBrand === name ? 'active' : ''}
                onClick={() => setActiveBrand(name)}
              >
                {name}
              </button>
            ))}
          </div>

          <div className="brand-products-heading">
            <div>
              <b>{activeBrand}</b>
              <span> · {brandProducts.length} curated pieces</span>
            </div>
            <span>INTERNATIONAL & INDIAN LABELS · SIZE OPTIONS AVAILABLE</span>
          </div>

          <div className="sx-brand-grid">
            {brandProducts.map(product => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
