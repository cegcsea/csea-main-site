import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { sections, cookiesUrl } from '../data/site.js';
import './Header.css';
function Header() {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState('');
  const location = useLocation();

  useEffect(() => {
    setOpen(false);
    if (location.pathname !== '/') return undefined;
    const nodes = sections.map((id) => document.getElementById(id)).filter(Boolean);
    const observer = new IntersectionObserver((entries) => entries.forEach((entry) => {
      if (entry.isIntersecting) setActive(entry.target.id);
    }), { rootMargin: '-35% 0px -55%' });
    nodes.forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, [location.pathname]);

  useEffect(() => {
    const closeMenu = (event) => { if (event.key === 'Escape') setOpen(false); };
    window.addEventListener('keydown', closeMenu);
    return () => window.removeEventListener('keydown', closeMenu);
  }, []);

  const links = sections.map((id) => (
    <a key={id} className={location.pathname === '/' && active === id ? 'active' : ''} href={`/#${id}`} onClick={() => setOpen(false)}>
      {id === 'bearers' ? 'Office Bearers' : id[0].toUpperCase() + id.slice(1)}
    </a>
  ));
  return <header className="header">
    <Link className="brand" to="/" aria-label="CSEA home">CSEA<span>CEG</span></Link>
    <button className="menu-toggle" aria-expanded={open} aria-controls="main-nav" onClick={() => setOpen(!open)}>Menu</button>
    <nav id="main-nav" className={open ? 'nav open' : 'nav'} aria-label="Main navigation">
      {links}<a href={cookiesUrl}>Cookies'26</a>
      <Link className={location.pathname === '/gallery' ? 'active' : ''} to="/gallery" onClick={() => setOpen(false)}>Gallery</Link>
      <Link className={location.pathname === '/former-team' ? 'active' : ''} to="/former-team" onClick={() => setOpen(false)}>Former Team</Link>
      <a href="https://drive.google.com/drive/folders/1K5URK7ZMEXfmAE0yy2e5qN0xqSfJ8LnL?usp=sharing" target="_blank" rel="noopener noreferrer">Study Materials <span aria-hidden="true">↗</span></a>
      <a href="https://placement.cseaceg.org.in" target="_blank" rel="noopener noreferrer">Placement Experiences <span aria-hidden="true">↗</span></a>
    </nav>
  </header>;
}
export default Header;
