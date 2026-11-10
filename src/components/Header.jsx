import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { sections, cookiesUrl } from '../data/site.js';
import './Header.css';

const nodes = [
  { id: 'home', label: 'Home', kind: 'wine', x: 20, y: 23, href: '/' },
  { id: 'about', label: 'About', kind: 'rose', x: 33, y: 29, href: '/#about' },
  { id: 'vision', label: 'Vision', kind: 'wine', x: 43, y: 15, href: '/#vision' },
  { id: 'former', label: 'Former Team', kind: 'white', x: 41, y: 49, href: '/former-team' },
  { id: 'study', label: 'Study Materials ↗', kind: 'wine', x: 36, y: 78, href: 'https://drive.google.com/drive/folders/1K5URK7ZMEXfmAE0yy2e5qN0xqSfJ8LnL?usp=sharing', external: true },
  { id: 'events', label: 'Events', kind: 'white', x: 56, y: 30, href: '/#events' },
  { id: 'sponsors', label: 'Sponsors', kind: 'rose', x: 71, y: 18, href: '/#sponsors' },
  { id: 'team', label: 'Team', kind: 'white', x: 85, y: 32, href: '/#team' },
  { id: 'cookies', label: "Cookies'26", kind: 'wine', x: 69, y: 52, href: cookiesUrl, external: true },
  { id: 'gallery', label: 'Gallery', kind: 'rose', x: 55, y: 62, href: '/gallery' },
  { id: 'bearers', label: 'Office Bearers', kind: 'rose', x: 82, y: 66, href: '/#bearers' },
  { id: 'placement', label: 'Placement Experiences ↗', kind: 'white', x: 64, y: 81, href: 'https://placement.cseaceg.org.in', external: true },
];
const edges = [
  ['home', 'about'], ['home', 'csea'], ['about', 'csea'], ['about', 'vision'],
  ['vision', 'events'], ['vision', 'former'], ['former', 'csea'], ['former', 'study'],
  ['former', 'gallery'], ['csea', 'study'], ['study', 'placement'], ['events', 'sponsors'],
  ['events', 'cookies'], ['sponsors', 'team'], ['team', 'bearers'], ['cookies', 'bearers'],
  ['cookies', 'gallery'], ['gallery', 'placement'],
];
const points = { csea: [14, 49], ...Object.fromEntries(nodes.map((node) => [node.id, [node.x, node.y]])) };

function Header() {
  const [active, setActive] = useState('');
  const location = useLocation();

  useEffect(() => {
    if (location.pathname !== '/') return undefined;
    const observed = sections.map((id) => document.getElementById(id)).filter(Boolean);
    const observer = new IntersectionObserver((entries) => entries.forEach((entry) => {
      if (entry.isIntersecting) setActive(entry.target.id);
    }), { rootMargin: '-35% 0px -55%' });
    observed.forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, [location.pathname]);

  const onHome = location.pathname === '/';
  return <header className={`network-header${onHome ? ' home-network-layout' : ''}`}>
    {onHome && <div className="welcome-panel"><div className="hero-copy"><p className="eyebrow">Welcome to</p><h1>CSEA</h1><p>Computer Science and Engineering Association</p><p>College of Engineering Guindy</p><a className="button" href="#events">Explore events</a></div></div>}
    <nav className="network-nav" aria-label="Main navigation">
      <svg className="network-lines" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        {edges.map(([from, to]) => <line key={`${from}-${to}`} x1={points[from][0]} y1={points[from][1]} x2={points[to][0]} y2={points[to][1]} />)}
      </svg>
      <Link className="network-center" to="/" aria-label="CSEA home"><span>CSEA</span><small>CEG</small></Link>
      {nodes.map((node) => {
        const label = node.external
          ? <a href={node.href} target="_blank" rel="noopener noreferrer">{node.label}</a>
          : node.href === '/'
            ? <Link to="/">{node.label}</Link>
            : node.href === '/gallery'
              ? <Link to="/gallery">{node.label}</Link>
              : node.href === '/former-team'
                ? <Link to="/former-team">{node.label}</Link>
                : <a href={node.href} onClick={() => setActive(node.href.slice(2))}>{node.label}</a>;
        const isActive = (node.href.startsWith('/#') && location.pathname === '/' && active === node.href.slice(2)) || (node.href === '/gallery' && location.pathname === '/gallery') || (node.href === '/former-team' && location.pathname === '/former-team');
        return <div key={node.id} className={`network-node ${node.kind}${isActive ? ' active' : ''}`} style={{ '--x': `${node.x}%`, '--y': `${node.y}%` }}>{label}</div>;
      })}
    </nav>
  </header>;
}
export default Header;
