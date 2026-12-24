import React from 'react';
import { Truck, ShieldCheck, RotateCcw, Headphones, Percent } from 'lucide-react';
const B = [[Truck, 'Fast Delivery', 'Across India'], [ShieldCheck, 'Secure Payments', '100% safe & encrypted'], [RotateCcw, 'Easy Returns', 'Hassle-free returns'], [Headphones, '24/7 Support', "We're always here"], [Percent, 'Best Deals', 'Huge savings every day']];
export default function ShoppingBenefits() {
  return (
    <section className="wrap sec" aria-labelledby="why-h">
      <div className="sec-head"><div><h2 id="why-h"><i />Why Shop with SLICKO</h2><p>A better, safer and more convenient shopping experience</p></div></div>
      <ul className="benefits">{B.map(([I, t, s]) => <li key={t}><I size={22} /><span><b>{t}</b>{s}</span></li>)}</ul>
    </section>
  );
}
