import React, { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { products } from '../api/services';
import ProductCard from '../components/ProductCard';
import { Loading, ErrorBox, Empty } from '../components/States';
import { IMG } from '../images';

const LIMIT = 12;
const SORTS = { newest: '-createdAt', 'price-asc': 'price', 'price-desc': '-price', discount: '-discountPercentage' };

// Shared by Deals and New Arrivals. All data comes from GET /products.
export default function ProductList({ mode }) {
  const deals = mode === 'deals';
  const [sp, setSp] = useSearchParams();
  const page = Number(sp.get('page') || 1);
  const sort = sp.get('sort') || (deals ? 'discount' : 'newest');
  const search = sp.get('search') || '';
  const category = sp.get('category') || '';
  const [state, setState] = useState({ loading: true, error: '', items: [], total: undefined });

  const load = useCallback(() => {
    setState(s => ({ ...s, loading: true, error: '' }));
    products.list({ page, limit: LIMIT, sort: SORTS[sort], search, category, ...(deals ? { deals: true } : {}) })
      .then(r => setState({ loading: false, error: '', items: deals ? r.items.filter(p => p.discount > 0) : r.items, total: r.total }))
      .catch(e => setState({ loading: false, error: e.message, items: [], total: undefined }));
  }, [page, sort, search, category, deals]);
  useEffect(() => { load(); }, [load]);

  const set = (k, v) => { const n = new URLSearchParams(sp); v ? n.set(k, v) : n.delete(k); if (k !== 'page') n.delete('page'); setSp(n); };
  const pages = state.total ? Math.ceil(state.total / LIMIT) : null;
  const hasNext = pages ? page < pages : state.items.length === LIMIT;

  return (
    <>
      <section className={`page-hero ${deals ? 'deals' : 'arrivals'}`}>
        <div className="wrap ph-in">
          <div>
            <span className="pill">{deals ? 'Limited-time offers' : 'Just landed'}</span>
            <h1>{deals ? <>Hot <span className="grad-text">Deals</span> · Up to 60% OFF</> : <>New <span className="grad-text">Arrivals</span></>}</h1>
            <p>{deals ? 'Premium fashion and lifestyle picks at prices that won’t last.' : 'The freshest drops in fashion, beauty, footwear and more.'}</p>
          </div>
          <img src={deals ? IMG.fashion3 : IMG.fashion} alt="" className="ph-img" />
        </div>
      </section>

      <section className="wrap section">
        <div className="toolbar">
          <span>{search ? `Results for “${search}”` : category ? category : deals ? 'All deals' : 'All products'}</span>
          <label>Sort by <select value={sort} onChange={e => set('sort', e.target.value)}>
            <option value="newest">Newest</option><option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option><option value="discount">Biggest discount</option>
          </select></label>
        </div>
        {state.loading ? <Loading text="Loading products…" /> : state.error ? <ErrorBox message={state.error} onRetry={load} />
          : !state.items.length ? <Empty title="Nothing here yet" text={deals ? 'No discounted products right now.' : 'No products found.'} />
          : <div className="grid">{state.items.map(p => <ProductCard key={p.id} p={p} label={deals ? undefined : 'New Arrival'} />)}</div>}
        {(page > 1 || hasNext) && !state.loading && (
          <div className="pager">
            <button className="btn btn-ghost" disabled={page <= 1} onClick={() => set('page', page - 1)}>Previous</button>
            <span>Page {page}{pages ? ` of ${pages}` : ''}</span>
            <button className="btn btn-ghost" disabled={!hasNext} onClick={() => set('page', page + 1)}>Next</button>
          </div>
        )}
      </section>
    </>
  );
}
