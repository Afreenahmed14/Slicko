import React, { useEffect, useRef } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowRight, Check, Package, ShieldCheck, Truck } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { fmtDate } from '../../utils';
import { gsap, animateOrderSuccess } from '../../utils/gsapAnimations';
import './OrderSuccess.css';

export default function OrderSuccess() {
  const { orderId } = useParams();
  const { orders } = useStore();
  const order = orders.find(o => o.id === orderId);
  const pageRef = useRef(null);

  useEffect(() => {
    window.scrollTo(0, 0);
    if (!pageRef.current) return undefined;
    const ctx = gsap.context(() => {
      animateOrderSuccess(pageRef.current);
    }, pageRef);
    return () => ctx.revert();
  }, [orderId]);

  return (
    <main className="page-shell slk-page slk-success-page" ref={pageRef}>
      <div className="slk-success-card slk-card">
        <div className="slk-success-emblem">
          <div className="slk-success-ring" aria-hidden="true" />
          <div className="slk-success-badge">
            <Check size={34} strokeWidth={2.5} />
          </div>
        </div>

        <span className="eyebrow" data-slk-success-item>
          THANK YOU FOR CHOOSING SLICKO
        </span>
        <h1 data-slk-success-item>
          Order <em>confirmed.</em>
        </h1>
        <p data-slk-success-item>
          Your pieces have been reserved and our atelier team is preparing them for dispatch.
        </p>

        <div className="slk-success-meta" data-slk-success-item>
          <div>
            <span>ORDER REFERENCE</span>
            <b>{order?.orderNumber || orderId}</b>
          </div>
          <div>
            <span>ORDER TOTAL</span>
            <b>₹{(order?.total || 0).toLocaleString('en-IN')}</b>
          </div>
          {order?.expectedDelivery && (
            <div>
              <span>ESTIMATED DELIVERY</span>
              <b>{fmtDate(order.expectedDelivery)}</b>
            </div>
          )}
          {order?.payment && (
            <div>
              <span>PAYMENT METHOD</span>
              <b>{order.payment}</b>
            </div>
          )}
        </div>

        <div className="slk-success-perks" data-slk-success-item>
          <span><Package size={14} /> Quality inspected</span>
          <span><Truck size={14} /> Live parcel tracking active</span>
          <span><ShieldCheck size={14} /> 14-day easy returns</span>
        </div>

        <div className="slk-success-actions" data-slk-success-item>
          <Link className="btn btn-primary" to={`/track/${orderId}`}>
            TRACK YOUR ORDER <ArrowRight size={15} />
          </Link>
          <Link className="btn btn-outline" to="/shop">
            CONTINUE SHOPPING
          </Link>
        </div>
      </div>
    </main>
  );
}
