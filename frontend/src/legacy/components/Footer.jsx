import React from 'react';
import { Link } from 'react-router-dom';
import Logo from './Logo';
export default function Footer() {
  return <footer className="footer"><div className="footer-top"><div><Logo light/><p className="footer-note">A considered edit of fashion and lifestyle.<br/>Made for the way you live.</p></div>
    <div><h4>EXPLORE</h4><Link to="/shop">New arrivals</Link><Link to="/shop?category=Luxe">SLICKO Luxe</Link><Link to="/shop?category=Women's%20Clothing">Women</Link><Link to="/shop?category=Men's%20Clothing">Men</Link></div>
    <div><h4>HELP & SUPPORT</h4><Link to="/account">My account</Link><Link to="/account">Track an order</Link><Link to="/faq">FAQs</Link><Link to="/faq">Contact us</Link></div>
    <div><h4>THE SLICKO LETTER</h4><p>New edits, private offers and a little inspiration.</p><form className="newsletter" onSubmit={(e)=>{e.preventDefault();alert('Thank you for subscribing to SLICKO.')}}><input type="email" placeholder="Your email address" required/><button>JOIN ↗</button></form></div></div>
    <div className="footer-bottom"><span>© {new Date().getFullYear()} SLICKO. All rights reserved.</span><span>FASHION · LIFESTYLE · BEYOND</span><span>Privacy · Terms · Shipping</span></div></footer>;
}
