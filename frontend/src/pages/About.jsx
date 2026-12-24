import React from 'react';
import { Link } from 'react-router-dom';
import { Target, Eye, Truck, ShieldCheck, CreditCard, Headphones } from 'lucide-react';
import { IMG } from '../images';

export default function About() {
  return (
    <>
      <section className="page-hero about">
        <div className="wrap ph-in">
          <div>
            <span className="pill">Our story</span>
            <h1>Fashion. Lifestyle. <span className="grad-text">Beyond.</span></h1>
            <p>SLICKO brings fashion, beauty, footwear, home and tech together in one confident, effortless shopping experience.</p>
          </div>
          <img src={IMG.about} alt="SLICKO fashion" className="ph-img" />
        </div>
      </section>
      <section className="wrap section two-col">
        <div><h2>The SLICKO story</h2><p>SLICKO started with a simple idea: shopping should feel as good as wearing what you bought. We bring together trusted sellers and carefully chosen products so you can find everyday essentials and statement pieces in one place.</p></div>
        <img className="rounded" src={IMG.fashion2} alt="" loading="lazy" />
      </section>
      <section className="wrap grid-2">
        <div className="panel"><Target /><h3>Our mission</h3><p>Make premium fashion and lifestyle products accessible, with transparent prices and a smooth experience from browse to doorstep.</p></div>
        <div className="panel"><Eye /><h3>Our vision</h3><p>To be the most loved destination for style-conscious shoppers — a marketplace people trust and return to.</p></div>
      </section>
      <section className="wrap section">
        <h2 className="center">Why shoppers trust SLICKO</h2>
        <div className="grid-4">
          <div className="panel"><Truck /><h4>Fast delivery</h4><p>Quick dispatch and live order tracking.</p></div>
          <div className="panel"><ShieldCheck /><h4>Secure payments</h4><p>Protected checkout, every time.</p></div>
          <div className="panel"><CreditCard /><h4>Flexible payment</h4><p>Pay on delivery available.</p></div>
          <div className="panel"><Headphones /><h4>24/7 support</h4><p>Real help whenever you need it.</p></div>
        </div>
        <p className="center"><Link to="/new-arrivals" className="btn btn-primary lg">Start Shopping</Link></p>
      </section>
    </>
  );
}
