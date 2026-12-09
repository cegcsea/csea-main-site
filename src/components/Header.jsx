import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { sections, cookiesUrl } from '../data/site.js';
import DepthText from './DepthText.jsx';
import TextLoop from './TextLoop.jsx';
import Shuffle from './Shuffle.jsx';
import './Header.css';

const nodes = [
  { id: 'home', label: 'Home', kind: 'wine', x: 20, y: 23, href: '/' },
  { id: 'about', label: 'About', kind: 'rose', x: 33, y: 29, href: '/#about' },
  { id: 'vision', label: 'Vision', kind: 'wine', x: 43, y: 15, href: '/#vision' },
  { id: 'former', label: 'Former Team', kind: 'white', x: 41, y: 49, href: '/former-team' },
  { id: 'study', label: 'Study Materials ↗', kind: 'wine', x: 34, y: 78, href: 'https://drive.google.com/drive/folders/1K5URK7ZMEXfmAE0yy2e5qN0xqSfJ8LnL?usp=sharing', external: true },
  { id: 'events', label: 'Events', kind: 'white', x: 56, y: 30, href: '/#events' },
  { id: 'sponsors', label: 'Sponsors', kind: 'rose', x: 71, y: 18, href: '/#sponsors' },
  { id: 'team', label: 'Team', kind: 'white', x: 85, y: 32, href: '/#team' },
  { id: 'cookies', label: "Cookies'26", kind: 'wine', x: 69, y: 52, href: cookiesUrl, external: true },
  { id: 'gallery', label: 'Gallery', kind: 'rose', x: 55, y: 62, href: '/gallery' },
  { id: 'bearers', label: 'Office Bearers', kind: 'rose', x: 82, y: 66, href: '/#bearers' },
  { id: 'placement', label: 'Placement Experiences ↗', kind: 'white', x: 65, y: 85, href: 'https://placement.cseaceg.org.in', external: true },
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
  const [pointer, setPointer] = useState(null);
  const [isMobile, setIsMobile] = useState(() => typeof window !== 'undefined' && window.matchMedia('(max-width: 700px)').matches);
  const location = useLocation();

  useEffect(() => {
    const query = window.matchMedia('(max-width: 700px)');
    const update = () => setIsMobile(query.matches);
    update();
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);

  const updateMagnification = (event) => {
    if (event.pointerType === 'touch') return;
    const rect = event.currentTarget.getBoundingClientRect();
    setPointer({ x: event.clientX - rect.left, y: event.clientY - rect.top, width: rect.width, height: rect.height });
  };
  const magnificationAt = ([x, y]) => {
    if (!pointer) return 1;
    const dx = (x / 100) * pointer.width - pointer.x;
    const dy = (y / 100) * pointer.height - pointer.y;
    const radius = Math.max(100, Math.min(220, pointer.width * 0.2));
    const reach = Math.min(Math.hypot(dx, dy) / radius, 1);
    const falloff = Math.cos((reach * Math.PI) / 2) ** 2;
    return Number((1 + 0.36 * falloff).toFixed(3));
  };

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
  return <>
  <header className={`network-header${onHome ? ' home-network-layout' : ''}`}>
    {onHome && <div className="welcome-panel"><div className="hero-copy"><p className="eyebrow"><Shuffle text="Welcome to" /></p><h1><DepthText text="CSEA" faceColor="#7B1E3A" layers={34} depth={isMobile ? 5.5 : 4.5} depthColor={isMobile ? '#111111' : '#FFFFFF'} extrusionColor={isMobile ? '#111111' : '#7B1E3A'} gradientDepth={false} hoverPush={0.5} float={isMobile} tilt={isMobile ? 10 : 7.5} pointerTracking smoothing={0.14} perspective={isMobile ? 700 : 900} autoOrbit orbitSpeed={isMobile ? 0.5 : 0.35} fontSize="clamp(3rem,12vw,7rem)" fontWeight={900} shadow outline={false} intro className="welcome-csea-ink" /></h1><p><Shuffle text="College of Engineering Guindy" /></p><a className="button" href="#events">Explore events</a></div></div>}
    <nav className="network-nav" aria-label="Main navigation" onPointerMove={updateMagnification} onPointerLeave={() => setPointer(null)}>
      <svg className="network-lines" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        {edges.map(([from, to]) => <line key={`${from}-${to}`} x1={points[from][0]} y1={points[from][1]} x2={points[to][0]} y2={points[to][1]} />)}
      </svg>
      <Link className="network-center" style={{ "--node-scale": magnificationAt(points.csea), "--root-node-size": isMobile ? "95px" : "187.5px" }} to="/" aria-label="CSEA home"><img src="/assets/csea_black.png" alt="" /></Link>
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
        return <div key={node.id} className={`network-node network-node-${node.id} ${node.kind}${isActive ? ' active' : ''}`} style={{ '--x': `${node.x}%`, '--y': `${node.y}%`, '--node-scale': magnificationAt(points[node.id]) }}>{label}</div>;
      })}
    </nav>
  </header>
  <div className="network-divider">
    <TextLoop
      text="we code ✦ we create ✦ we learn ✦ we teach"
      shape="wave"
      speed={60}
      direction="forward"
      separator="✦"
      curviness={26}
      tilt={0}
      fontSize={15}
      fontWeight={800}
      letterSpacing={2}
      uppercase={false}
      ribbon
      ribbonColor="#7B1E3A"
      ribbonWidth={23}
      edgeFade={0}
      cross={false}
      crossAngle={16}
      draggable={false}
      scrollBoost={0}
      outline={false}
      pauseOnHover
    />
  </div>
  </>;
}
export default Header;













