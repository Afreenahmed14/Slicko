import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { Reveal } from '../../hooks/motion';

export const SectionHead = ({ title, sub, to, label = 'View All', right, kicker }) => (
  <Reveal className="sec-head"><div>{kicker && <small className="kicker">{kicker}</small>}<h2><i />{title}</h2>{sub && <p>{sub}</p>}</div>{right || (to && <Link to={to} className="view-all">{label} <ArrowRight size={14} /></Link>)}</Reveal>
);
export const Skeleton = ({ n = 6, h = 260, cols }) => <div className={`skel-grid ${cols || ''}`} aria-hidden="true">{Array.from({ length: n }, (_, i) => <div key={i} className="skel" style={{ height: h }} />)}</div>;
export const GradBtn = ({ to, children, className = '' }) => (/^https?:/.test(to) ? <a className={`btn btn-primary ${className}`} href={to}>{children} <ArrowRight size={16} /></a> : <Link className={`btn btn-primary ${className}`} to={to || '/new-arrivals'}>{children} <ArrowRight size={16} /></Link>);
export const ImgFallback = ({ name }) => <div className="img-fallback">{name}</div>;
// Image that degrades to a labelled tile instead of a broken icon.
export function SafeImg({ src, alt, ...rest }) {
  const [bad, setBad] = React.useState(false);
  React.useEffect(() => setBad(false), [src]);
  return !src || bad ? <ImgFallback name={alt} /> : <img src={src} alt={alt} onError={() => setBad(true)} decoding="async" {...rest} />;
}
export const Arrows = ({ onPrev, onNext }) => (
  <div className="arrows"><button type="button" aria-label="Previous" onClick={onPrev}><ChevronLeft size={18} /></button><button type="button" aria-label="Next" onClick={onNext}><ChevronRight size={18} /></button></div>
);
// Graceful per-section failure message (page never crashes when one endpoint is down).
export const SectionError = ({ what, onRetry }) => (
  <div className="wrap sec"><div className="sec-err"><span>We couldn’t load {what} right now.</span>{onRetry && <button className="btn btn-ghost sm" onClick={onRetry}>Retry</button>}</div></div>
);
