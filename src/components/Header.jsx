import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { sections } from '../data/site.js';
import DepthText from './DepthText.jsx';
import Shuffle from './Shuffle.jsx';
import './Header.css';

const nodes = [
  { id: 'about', label: 'About', kind: 'rose', x: 34, y: 24, href: '/#about' },
  { id: 'vision', label: 'Vision', kind: 'wine', x: 40, y: 74, href: '/#vision' },
  { id: 'events', label: 'Events', kind: 'white', x: 58, y: 34, href: '/#events' },
  { id: 'sponsors', label: 'Sponsors', kind: 'rose', x: 64, y: 76, href: '/#sponsors' },
  { id: 'team', label: 'Team', kind: 'white', x: 84, y: 26, href: '/#team' },
  { id: 'bearers', label: 'Office Bearers', kind: 'rose', x: 85, y: 66, href: '/#bearers' },
];
const edges = [
  ['csea', 'about'],
  ['csea', 'vision'],
  ['about', 'vision'],
  ['about', 'events'],
  ['vision', 'sponsors'],
  ['events', 'sponsors'],
  ['events', 'team'],
  ['sponsors', 'bearers'],
  ['team', 'bearers'],
];
const points = { csea: [14, 49], ...Object.fromEntries(nodes.map((node) => [node.id, [node.x, node.y]])) };

function Header() {
  const [active, setActive] = useState('');
  const [pointer, setPointer] = useState(null);
  const [extendedBranch, setExtendedBranch] = useState(null);
  const centerRef = useRef(null);
  const overlayRef = useRef(null);
  const location = useLocation();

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
    if (location.pathname !== '/') {
      setExtendedBranch(null);
      return undefined;
    }
    const observed = sections.map((id) => document.getElementById(id)).filter(Boolean);
    const observer = new IntersectionObserver((entries) => entries.forEach((entry) => {
      if (entry.isIntersecting) setActive(entry.target.id);
    }), { rootMargin: '-35% 0px -55%' });
    observed.forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, [location.pathname]);

  const computeBranchGeometry = useCallback((nodeId, label) => {
    const targetEl = document.getElementById(nodeId);
    if (!targetEl) return null;

    const targetRect = targetEl.getBoundingClientRect();
    const overlayRect = overlayRef.current?.getBoundingClientRect();

    const originTop = overlayRect ? overlayRect.top : -window.scrollY;
    const containerWidth = overlayRect ? overlayRect.width : document.documentElement.clientWidth;

    const endY = Math.max(90, targetRect.top - originTop + 28);
    const railX = containerWidth - (window.innerWidth <= 700 ? 28 : 44);

    return {
      id: nodeId,
      label,
      railX,
      endY,
      docHeight: Math.max(document.documentElement.scrollHeight, endY + 80),
    };
  }, []);

  useEffect(() => {
    if (!extendedBranch) return undefined;
    const handleResize = () => {
      const updated = computeBranchGeometry(extendedBranch.id, extendedBranch.label);
      if (updated) setExtendedBranch(updated);
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [extendedBranch, computeBranchGeometry]);

  const handleNodeNavigate = (event, node) => {
    if (!node.href.startsWith('/#') || location.pathname !== '/') return;
    const sectionId = node.href.slice(2);
    const targetEl = document.getElementById(sectionId);
    if (!targetEl) return;

    event.preventDefault();
    setActive(sectionId);

    const geom = computeBranchGeometry(sectionId, node.label);
    if (geom) setExtendedBranch(geom);

    const top = Math.max(0, targetEl.getBoundingClientRect().top + window.scrollY - 84);
    window.scrollTo({ top, behavior: 'smooth' });
  };

  const handleBackToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    window.setTimeout(() => {
      setExtendedBranch(null);
    }, 380);
  };

  const onHome = location.pathname === '/';
  return <>
  <header className={`network-header${onHome ? ' home-network-layout' : ''}`}>
    {onHome && <div className="welcome-panel"><div className="hero-copy"><p className="eyebrow"><Shuffle text="Welcome to" /></p><h1><DepthText text="CSEA" faceColor="#7B1E3A" layers={34} depth={4.5} depthColor="#FFFFFF" extrusionColor="#7B1E3A" gradientDepth={false} hoverPush={0.5} float={false} tilt={7.5} pointerTracking smoothing={0.14} perspective={900} autoOrbit orbitSpeed={0.35} fontSize="clamp(3rem,12vw,7rem)" fontWeight={900} shadow outline={false} intro className="welcome-csea-ink" /></h1><p><Shuffle text="College of Engineering Guindy" /></p><a className="button" href="#events">Explore events</a></div></div>}
    <nav className="network-nav network-nav--animated" aria-label="Main navigation" onPointerMove={updateMagnification} onPointerLeave={() => setPointer(null)}>
      <svg className="network-lines" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        {edges.map(([from, to], idx) => (
          <line
            key={`${from}-${to}`}
            x1={points[from][0]}
            y1={points[from][1]}
            x2={points[to][0]}
            y2={points[to][1]}
            style={{ '--edge-delay': `${0.14 + idx * 0.08}s` }}
          />
        ))}
      </svg>
      <Link ref={centerRef} className="network-center" style={{ "--node-scale": magnificationAt(points.csea) }} to="/" aria-label="CSEA home"><img src="/assets/csea-cream.png" alt="CSEA logo" /></Link>
      {nodes.map((node, idx) => {
        const isActive =
          (node.href.startsWith('/#') && location.pathname === '/' && active === node.href.slice(2)) ||
          extendedBranch?.id === node.id;
        return (
          <div
            key={node.id}
            className={`network-node ${node.kind}${isActive ? ' active' : ''}`}
            style={{
              '--x': `${node.x}%`,
              '--y': `${node.y}%`,
              '--node-scale': magnificationAt(points[node.id]),
              '--node-delay': `${0.16 + idx * 0.11}s`,
            }}
          >
            <a href={node.href} onClick={(e) => handleNodeNavigate(e, node)}>
              {node.label}
            </a>
          </div>
        );
      })}
    </nav>
  </header>
  {onHome && (
    <div
      ref={overlayRef}
      className="graph-extension-overlay"
      style={{ height: extendedBranch ? `${extendedBranch.docHeight}px` : '0px' }}
      aria-live="polite"
    >
      {extendedBranch && (
        <button
          type="button"
          className="graph-extension-back-circle"
          style={{
            left: `${extendedBranch.railX}px`,
            top: `${extendedBranch.endY}px`,
          }}
          onClick={handleBackToTop}
          aria-label={`Back to hero from ${extendedBranch.label}`}
          title="Back to top"
        >
          <svg viewBox="0 0 24 24" aria-hidden="true" className="graph-extension-arrow">
            <path d="M12 19V5m0 0-6 6m6-6 6 6" />
          </svg>
        </button>
      )}
    </div>
  )}
  {onHome && <div className="network-divider-spacer" aria-hidden="true" />}
  </>;
}
export default Header;













