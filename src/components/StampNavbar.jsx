import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { sections, cookiesUrl } from '../data/site.js';
import './StampNavbar.css';

const NAV_STAMPS = [
  //{ id: 'home', label: 'Home', code: '01', href: '/' },
  { id: 'about and vision', label: 'About & Vision', code: '02', href: '/#about' },
  //{ id: 'vision', label: 'Vision', code: '03', href: '/#vision' },
  { id: 'events', label: 'Events & Sponsors', code: '04', href: '/#events' },
  //{ id: 'sponsors', label: 'Sponsors', code: '05', href: '/#sponsors' },
  { id: 'team and bearers', label: 'Team & Office Bearers', code: '06', href: '/#team' },
  //{ id: 'bearers', label: 'Office Bearers', code: '07', href: '/#bearers' },
  { id: 'former', label: 'Former Team', code: '08', href: '/former-team' },
  { id: 'gallery', label: 'Gallery', code: '09', href: '/gallery' },
  { id: 'cookies', label: "Cookies'26 ↗", code: '10', href: cookiesUrl, external: true },
  {
    id: 'study',
    label: 'Study Materials ↗',
    code: '11',
    href: 'https://drive.google.com/drive/folders/1K5URK7ZMEXfmAE0yy2e5qN0xqSfJ8LnL?usp=sharing',
    external: true,
  },
  {
    id: 'placement',
    label: 'Placements ↗',
    code: '12',
    href: 'https://placement.cseaceg.org.in',
    external: true,
  },
];

export default function StampNavbar() {
  const [activeSection, setActiveSection] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname, location.hash]);

  useEffect(() => {
    if (location.pathname !== '/') return undefined;
    const observed = sections
      .map((id) => document.getElementById(id))
      .filter(Boolean);
    if (!observed.length) return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        });
      },
      { rootMargin: '-30% 0px -55%' }
    );

    observed.forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, [location.pathname]);

  const checkActive = (item) => {
    if (item.external) return false;
    if (item.href === '/') {
      return location.pathname === '/' && !activeSection;
    }
    if (item.href.startsWith('/#')) {
      return location.pathname === '/' && activeSection === item.href.slice(2);
    }
    return location.pathname === item.href;
  };

  const renderStampItem = (item) => {
    const isActive = checkActive(item);
    const className = `postage-stamp-link${isActive ? ' is-active' : ''}`;
    const inner = (
      <span className="stamp-inner-box">
        <span className="stamp-meta">
          <span>CEG · {item.code}</span>
          <span>✦</span>
        </span>
        <span className="stamp-label">{item.label}</span>
      </span>
    );

    if (item.external) {
      return (
        <a
          key={item.id}
          href={item.href}
          target="_blank"
          rel="noopener noreferrer"
          className={className}
        >
          {inner}
        </a>
      );
    }

    if (item.href.startsWith('/#')) {
      return (
        <a
          key={item.id}
          href={item.href}
          className={className}
          onClick={() => {
            setActiveSection(item.href.slice(2));
            setMenuOpen(false);
          }}
        >
          {inner}
        </a>
      );
    }

    return (
      <Link
        key={item.id}
        to={item.href}
        className={className}
        onClick={() => setMenuOpen(false)}
      >
        {inner}
      </Link>
    );
  };

  return (
    <>
      <nav className="stamp-navbar" aria-label="Primary stamp navigation">
        <div className="stamp-navbar-inner">
          {/* Brand Postage Seal */}
          <Link to="/" className="stamp-brand" aria-label="CSEA Home">
            <span className="stamp-brand-perforation">
              <img
                src="/assets/csea-cream.png"
                alt="CSEA Logo"
                className="stamp-brand-logo"
              />
              <span className="stamp-brand-text">
                <strong>CSEA · CEG</strong>
                <small>EST. 1989 · MADRAS</small>
              </span>
            </span>
          </Link>

          {/* Circular Vintage Postmark Accent */}
          <div className="postmark-seal" aria-hidden="true">
            <span>GUINDY</span>
            <hr />
            <span>DCSE</span>
          </div>

          {/* Desktop Stamp Strip */}
          <div className="stamp-links-desktop">
            {NAV_STAMPS.map(renderStampItem)}
          </div>

          {/* Mobile Menu Toggle Stamp */}
          <button
            type="button"
            className={`stamp-menu-toggle${menuOpen ? ' is-open' : ''}`}
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-expanded={menuOpen}
            aria-label="Toggle navigation stamps"
          >
            <span className="stamp-inner-box">
              <span className="stamp-label">{menuOpen ? 'Close ✕' : 'Menu ☰'}</span>
            </span>
          </button>
        </div>

        {/* Mobile Stamp Sheet Drawer */}
        {menuOpen && (
          <div className="stamp-mobile-drawer">
            <div className="stamp-mobile-grid">
              {NAV_STAMPS.map(renderStampItem)}
            </div>
          </div>
        )}
      </nav>

      {/* Spacer so content below never hides behind the fixed navbar */}
      <div className="stamp-navbar-spacer" aria-hidden="true" />
    </>
  );
}