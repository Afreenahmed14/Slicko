import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Check } from 'lucide-react';
import Logo from './Logo';

export default function Footer() {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = e => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubscribed(true);
    setEmail('');
  };

  return (
    <footer className="footer">
      <div className="footer-top">
        <div className="footer-brand-col">
          <Logo light />
          <p className="footer-note">
            An international fashion & lifestyle marketplace curated for modern silhouettes, craft, and considered everyday luxury.
          </p>
          <span className="footer-badge">EST. 2026 · CURATED MARKETPLACE</span>
        </div>

        <div>
          <h4>DISCOVER</h4>
          <Link to="/shop?category=New%20Arrivals">New Arrivals</Link>
          <Link to="/shop?category=Women's%20Clothing">Women's Edit</Link>
          <Link to="/shop?category=Men's%20Clothing">Men's Edit</Link>
          <Link to="/shop?category=Luxe">SLICKO Luxe</Link>
          <Link to="/categories">All Departments</Link>
        </div>

        <div>
          <h4>CLIENT CARE</h4>
          <Link to="/account">My Account</Link>
          <Link to="/account/orders">Track an Order</Link>
          <Link to="/sellers">Brand Directory</Link>
          <Link to="/faq">FAQs & Returns</Link>
          <Link to="/help">Concierge Support</Link>
        </div>

        <div>
          <h4>THE SLICKO LETTER</h4>
          <p>Private trunk shows, seasonal campaigns, and early access to limited drops.</p>
          {subscribed ? (
            <p className="footer-subscribed" role="status">
              <Check size={14} /> You're on the private list.
            </p>
          ) : (
            <form className="newsletter" onSubmit={handleSubscribe}>
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="Enter your email"
                aria-label="Email address for newsletter"
                required
              />
              <button type="submit">
                JOIN <ArrowUpRight size={14} />
              </button>
            </form>
          )}
        </div>
      </div>

      <div className="footer-bottom">
        <span>© {new Date().getFullYear()} SLICKO. All rights reserved.</span>
        <span>FASHION · FOOTWEAR · LIFESTYLE</span>
        <span>
          <Link to="/faq">Privacy</Link> · <Link to="/faq">Terms</Link> · <Link to="/help">Shipping</Link>
        </span>
      </div>
    </footer>
  );
}
