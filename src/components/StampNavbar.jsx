import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { sections, cookiesUrl } from '../data/site.js';
import './StampNavbar.css';

const NAV_SEALS = [
  { id: 'about', label: 'About', code: '02', shape: 'rect', tilt: -2.4, href: '/#about' },
  { id: 'vision', label: 'Vision', code: '03', shape: 'rect', tilt: 1.8, href: '/#vision' },
  { id: 'events', label: 'Events', code: '04', shape: 'rect', tilt: -1.6, href: '/#events' },
  { id: 'sponsors', label: 'Sponsors', code: '05', shape: 'rect', tilt: 2.1, href: '/#sponsors' },
  { id: 'team', label: 'Team', code: '06', shape: 'rect', tilt: -2.2, href: '/#team' },
  { id: 'bearers', label: 'Office Bearers', code: '07', shape: 'rect', tilt: 1.4, href: '/#bearers' },
  { id: 'former', label: 'Former Team', code: '08', shape: 'rect', tilt: -1.8, href: '/former-team' },
  { id: 'gallery', label: 'Gallery', code: '09', shape: 'rect', tilt: 2.0, href: '/gallery' },
  { id: 'cookies', label: "Cookies'26", code: '10', shape: 'rect', tilt: -2.5, href: cookiesUrl, external: true },
  {
    id: 'study',
    label: 'Study Materials ↗',
    code: '11',
    shape: 'rect',
    tilt: 1.5,
    href: 'https://drive.google.com/drive/folders/1K5URK7ZMEXfmAE0yy2e5qN0xqSfJ8LnL?usp=sharing',
    external: true,
  },
  {
    id: 'placement',
    label: 'Placements ↗',
    code: '12',
    shape: 'round',
    tilt: -1.7,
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

  const renderSealItem = (item) => {
    const isActive = checkActive(item);
    const className = `ink-seal-link seal-${item.shape}${isActive ? ' is-active' : ''}`;
    const style = { '--seal-tilt': `${item.tilt}deg` };

    const inner =
      item.shape === 'round' ? (
        /*<span className="round-seal-ring">
          <span className="seal-top-arc">CEG · {item.code}</span>
          <span className="seal-center-word">{item.label}</span>
          <span className="seal-bottom-arc">✦ CSEA ✦</span>
        </span>*/
        <span className="rect-seal-frame">
          <span className="rect-seal-header">
            <span>DCSE · {item.code}</span>
            <span>✦</span>
          </span>
          <span className="rect-seal-word">{item.label}</span>
        </span>
      ) : (
        <span className="rect-seal-frame">
          <span className="rect-seal-header">
            <span>DCSE · {item.code}</span>
            <span>✦</span>
          </span>
          <span className="rect-seal-word">{item.label}</span>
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
          style={style}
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
          style={style}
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
        style={style}
        onClick={() => setMenuOpen(false)}
      >
        {inner}
      </Link>
    );
  };

  return (
    <>
      <nav className="stamp-navbar" aria-label="Primary vintage seal navigation">
        <div className="stamp-navbar-inner">
          {/* Brand Official Seal */}
          <Link to="/" className="brand-official-seal" aria-label="CSEA Home">
            <span className="brand-seal-outer">
              <span className="brand-seal-emblem">
                <img
                  src="/assets/csea-cream.png"
                  alt="CSEA Logo"
                  className="stamp-brand-logo"
                />
              </span>
              <span className="brand-seal-text">
                <strong>CSEA · CEG</strong>
                <small>GUINDY · EST. 1989</small>
              </span>
            </span>
          </Link>

          {/* Desktop Mixed Round & Rectangular Seals */}
          <div className="stamp-links-desktop">
            {NAV_SEALS.map(renderSealItem)}
          </div>

          {/* Mobile Round Seal Menu Trigger */}
          <button
            type="button"
            className={`seal-menu-toggle${menuOpen ? ' is-open' : ''}`}
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-expanded={menuOpen}
            aria-label="Toggle navigation seals"
          >
            <span className="round-seal-ring">
              <span className="seal-top-arc">CSEA</span>
              <span className="seal-center-word">{menuOpen ? 'CLOSE' : 'MENU'}</span>
              <span className="seal-bottom-arc">{menuOpen ? '✕' : '☰'}</span>
            </span>
          </button>
        </div>

        {/* Mobile Seal Sheet Drawer */}
        {menuOpen && (
          <div className="stamp-mobile-drawer">
            <div className="stamp-mobile-grid">
              {NAV_SEALS.map(renderSealItem)}
            </div>
          </div>
        )}
      </nav>

      {/* Spacer matching fixed navbar height */}
      <div className="stamp-navbar-spacer" aria-hidden="true" />
    </>
  );
}