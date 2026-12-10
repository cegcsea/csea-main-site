import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import rawBearers from '../data/bearers.js';
import './VintageTvBearers.css';

const CATEGORIES = [
  'All',
  'Chairpersons',
  'Gen Sec',
  'Contents',
  'Courses',
  'Design',
  'Events',
  'HR',
  'IR',
  'Logistics',
  'MNM',
  'QAC',
  'Tech',
  'CD',
];

function inferCategory(person) {
  if (person.category && CATEGORIES.includes(person.category)) {
    return person.category;
  }
  const role = (person.designation || '').toLowerCase();
  if (role.includes('chairperson')) return 'Chairpersons';
  if (role.includes('general secretary')) return 'Gen Sec';
  if (role.includes('contents')) return 'Contents';
  if (role.includes('courses')) return 'Courses';
  if (role.includes('design')) return 'Design';
  if (role.includes('events')) return 'Events';
  if (role.includes('hr')) return 'HR';
  if (role.includes('industrial relations')) return 'IR';
  if (role.includes('logistics')) return 'Logistics';
  if (role.includes('marketing') || role.includes('media')) return 'MNM';
  if (role.includes('quality assurance')) return 'QAC';
  if (role.includes('tech')) return 'Tech';
  if (role.includes('community development')) return 'CD';
  return 'All';
}

function StaticGrainCanvas({ active }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    if (!active) return undefined;
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) return undefined;

    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    let rafId = 0;
    let lastDraw = 0;

    const w = 180;
    const h = 120;
    canvas.width = w;
    canvas.height = h;

    const renderNoise = () => {
      const imgData = ctx.createImageData(w, h);
      const buf = imgData.data;
      for (let i = 0; i < buf.length; i += 4) {
        const v = (Math.random() * 255) | 0;
        // Warm vintage cream/sepia/ink static tint
        buf[i] = Math.min(255, (v * 1.04) | 0);
        buf[i + 1] = Math.min(255, (v * 0.94) | 0);
        buf[i + 2] = Math.min(255, (v * 0.82) | 0);
        buf[i + 3] = 255;
      }
      ctx.putImageData(imgData, 0, 0);
    };

    renderNoise();
    if (reduced) return undefined;

    const loop = (now) => {
      if (now - lastDraw > 55) {
        lastDraw = now;
        renderNoise();
      }
      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, [active]);

  if (!active) return null;

  return (
    <div className="vtv-static-layer" aria-live="polite">
      <canvas ref={canvasRef} className="vtv-static-canvas" aria-hidden="true" />
      <div className="vtv-nosignal-badge">
        <span className="vtv-nosignal-dot" aria-hidden="true" />
        <span>NO SIGNAL · TUNING CSEA BROADCAST...</span>
      </div>
    </div>
  );
}

function VintageTvBearers({ bearers = rawBearers }) {
  const normalizedList = useMemo(
    () =>
      (Array.isArray(bearers) ? bearers : []).map((person) => ({
        ...person,
        category: inferCategory(person),
      })),
    [bearers]
  );

  const [selectedCategory, setSelectedCategory] = useState('All');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isStatic, setIsStatic] = useState(true);

  const tuneTimerRef = useRef(null);

  const triggerStaticBurst = useCallback((durationMs = 360) => {
    setIsStatic(true);
    if (tuneTimerRef.current) clearTimeout(tuneTimerRef.current);
    tuneTimerRef.current = setTimeout(() => {
      setIsStatic(false);
    }, durationMs);
  }, []);

  // Initial no-signal static grain on load
  useEffect(() => {
    triggerStaticBurst(850);
    return () => {
      if (tuneTimerRef.current) clearTimeout(tuneTimerRef.current);
    };
  }, [triggerStaticBurst]);

  const filteredBearers = useMemo(() => {
    if (selectedCategory === 'All') return normalizedList;
    return normalizedList.filter((person) => person.category === selectedCategory);
  }, [normalizedList, selectedCategory]);

  const safeIndex =
    filteredBearers.length === 0
      ? 0
      : ((currentIndex % filteredBearers.length) + filteredBearers.length) % filteredBearers.length;

  const currentBearer = filteredBearers[safeIndex] || null;

  const handleSelectCategory = useCallback(
    (category) => {
      setSelectedCategory(category);
      setCurrentIndex(0);
      triggerStaticBurst(380);
    },
    [triggerStaticBurst]
  );

  const handlePrev = useCallback(() => {
    if (filteredBearers.length === 0) return;
    setCurrentIndex((prev) => (prev - 1 + filteredBearers.length) % filteredBearers.length);
    triggerStaticBurst(240);
  }, [filteredBearers.length, triggerStaticBurst]);

  const handleNext = useCallback(() => {
    if (filteredBearers.length === 0) return;
    setCurrentIndex((prev) => (prev + 1) % filteredBearers.length);
    triggerStaticBurst(240);
  }, [filteredBearers.length, triggerStaticBurst]);

  const handleKeyDown = (e) => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      handlePrev();
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      handleNext();
    }
  };

  const knobRotation = selectedCategory === 'All' ? 0 : (CATEGORIES.indexOf(selectedCategory) * 26) % 360;

  return (
    <div className="vtv-wrapper" onKeyDown={handleKeyDown} tabIndex={0} aria-label="Vintage TV Office Bearers Viewer">
      {/* Category Filter Buttons */}
      <div className="vtv-filter-bar" role="group" aria-label="Filter Office Bearers by category">
        {CATEGORIES.map((category) => {
          const count =
            category === 'All'
              ? normalizedList.length
              : normalizedList.filter((p) => p.category === category).length;
          const active = selectedCategory === category;
          return (
            <button
              key={category}
              type="button"
              className={`vtv-cat-btn ${active ? 'is-active' : ''}`}
              aria-pressed={active}
              onClick={() => handleSelectCategory(category)}
            >
              <span>{category}</span>
              <span className="vtv-cat-count">{count}</span>
            </button>
          );
        })}
      </div>

      {/* Vintage TV Set Built with CSS + SVG */}
      <div className="vtv-set">
        {/* Rabbit-Ear Antenna SVG */}
        <svg className="vtv-antenna" viewBox="0 0 220 90" aria-hidden="true">
          <line x1="110" y1="78" x2="36" y2="12" stroke="#29221F" strokeWidth="4" strokeLinecap="round" />
          <circle cx="36" cy="12" r="5" fill="#702B3B" stroke="#29221F" strokeWidth="2" />
          <line x1="110" y1="78" x2="184" y2="12" stroke="#29221F" strokeWidth="4" strokeLinecap="round" />
          <circle cx="184" cy="12" r="5" fill="#702B3B" stroke="#29221F" strokeWidth="2" />
          <ellipse cx="110" cy="80" rx="26" ry="9" fill="#F5EBDD" stroke="#29221F" strokeWidth="3" />
        </svg>

        {/* Main Wooden/Burgundy Vintage Cabinet */}
        <div className="vtv-cabinet">
          <div className="vtv-cabinet-inner">
            {/* CRT Screen Bezel & Display */}
            <div className="vtv-crt-bezel">
              <div className="vtv-crt-screen">
                <StaticGrainCanvas active={isStatic || !currentBearer} />

                {currentBearer && (
                  <div className={`vtv-broadcast-content ${isStatic ? 'is-tuning' : ''}`}>
                    <div className="vtv-ch-header">
                      <span>CH {String(safeIndex + 1).padStart(2, '0')} / {String(filteredBearers.length).padStart(2, '0')}</span>
                      <span>{currentBearer.category.toUpperCase()}</span>
                    </div>

                    <div className="vtv-portrait-box">
                      <img
                        src={currentBearer.imgUrl}
                        alt={`${currentBearer.name} — ${currentBearer.designation}`}
                      />
                    </div>

                    <div className="vtv-details-box">
                      <h3 className="vtv-ob-name">{currentBearer.name}</h3>
                      <p className="vtv-ob-role">{currentBearer.designation}</p>
                      {currentBearer.linkedin && currentBearer.linkedin !== '#' && (
                        <a
                          href={currentBearer.linkedin}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="vtv-ob-link"
                        >
                          LinkedIn ↗
                        </a>
                      )}
                    </div>
                  </div>
                )}

                {/* CRT Scanlines & Vignette Overlay */}
                <div className="vtv-crt-scanlines" aria-hidden="true" />
                <div className="vtv-crt-vignette" aria-hidden="true" />
              </div>
            </div>

            {/* Right Control Panel: Channel Knobs, Prev/Next & Speaker Grille */}
            <aside className="vtv-control-panel" aria-label="TV channel controls">
              <div className="vtv-badge">CSEA · 26–27</div>

              <div className="vtv-knob-group">
                <div
                  className="vtv-rotary-knob"
                  style={{ transform: `rotate(${knobRotation}deg)` }}
                  aria-hidden="true"
                >
                  <span className="vtv-knob-pointer" />
                </div>
                <span className="vtv-knob-label">BAND</span>
              </div>

              <div className="vtv-nav-buttons">
                <button
                  type="button"
                  className="vtv-nav-btn"
                  onClick={handlePrev}
                  disabled={filteredBearers.length === 0}
                >
                PREV
                </button>
                <button
                  type="button"
                  className="vtv-nav-btn"
                  onClick={handleNext}
                  disabled={filteredBearers.length === 0}
                >
                  NEXT
                </button>
              </div>

              <button
                type="button"
                className="vtv-static-toggle"
                onClick={() => triggerStaticBurst(650)}
              >
                STATIC
              </button>

              {/* Horizontal Speaker Slats */}
              <div className="vtv-speaker-grille" aria-hidden="true">
                <span />
                <span />
                <span />
                <span />
                <span />
                <span />
              </div>
            </aside>
          </div>
        </div>

        {/* Angled Vintage TV Legs */}
        <div className="vtv-legs" aria-hidden="true">
          <span className="vtv-leg vtv-leg--left" />
          <span className="vtv-leg vtv-leg--right" />
        </div>
      </div>
    </div>
  );
}

export default VintageTvBearers;