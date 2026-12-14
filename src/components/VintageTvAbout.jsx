import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import './VintageTvAbout.css';

const ABOUT_CHANNELS = [
  {
    id: 'legacy',
    band: 'LEGACY',
    code: 'CH 01',
    title: '35+ Years of Knowledge Advancement',
    subtitle: 'Computer Science & Engineering Association · CEG',
    summary:
      'The Computer Science and Engineering Association (CSEA) of College of Engineering Guindy is an association with a legacy of more than 35 years, established for the primary goal of "Knowledge Advancement".',
    mobileSummary:
      'CSEA at CEG has a 35+ year legacy of "Knowledge Advancement" within DCSE.',
    highlights: [
      'Brainchild of the Department of Computer Science and Engineering (DCSE) at CEG',
      'Bridges students, faculty, and a global alumni network',
      'One of the most active engineering associations in Chennai',
    ],
    mobileHighlights: [
      'Student & faculty association under DCSE, CEG',
      'Global alumni network & peer learning',
    ],
    badgeText: 'EST. 1989 · CEG',
  },
  {
    id: 'community',
    band: 'COMMUNITY',
    code: 'CH 02',
    title: 'Technocrats, Specialists & Global Reach',
    subtitle: 'Advancing Computer Science Across Generations',
    summary:
      'CSEA ensures that the role of technocrats and specialists in various industries is well represented while promoting the progression of Computer Science and emerging technologies for students and the global community.',
    mobileSummary:
      'Promotes Computer Science and emerging tech across students and global alumni.',
    highlights: [
      'Peer-driven technical culture and collaborative learning',
      'Strong alumni mentorship connecting campus to industry',
      'Platform for innovation, research, and leadership',
    ],
    mobileHighlights: [
      'Industry & alumni guidance for students',
      'Culture of innovation and collaboration',
    ],
    badgeText: 'DCSE · MADRAS',
  },
  {
    id: 'mission',
    band: 'MISSION',
    code: 'CH 03',
    title: 'By the Students, For the Students',
    subtitle: 'Interactive Growth & Technological Awareness',
    summary:
      'From hands-on workshops and technical sessions to department-wide initiatives, CSEA fosters an interactive environment where students learn from one another and stay at the forefront of computing.',
    mobileSummary:
      'Interactive workshops, sessions, and events built by students for students.',
    highlights: [
      'Student-led sessions, hackathons, and technical events',
      'Encourages practical problem-solving and community impact',
      'Celebrates both technical depth and creative collaboration',
    ],
    mobileHighlights: [
      'Student-run sessions & technical events',
      'Hands-on growth & community spirit',
    ],
    badgeText: 'CSEA · LIVE',
  },
];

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
        <span>NO SIGNAL · TUNING CSEA ARCHIVE...</span>
      </div>
    </div>
  );
}

function VintageTvAbout({ channels = ABOUT_CHANNELS }) {
  const safeChannels = useMemo(
    () => (Array.isArray(channels) && channels.length > 0 ? channels : ABOUT_CHANNELS),
    [channels]
  );

  const [currentIndex, setCurrentIndex] = useState(0);
  const [isStatic, setIsStatic] = useState(true);
  const [isPaused, setIsPaused] = useState(false);
  const tuneTimerRef = useRef(null);

  const triggerStaticBurst = useCallback((durationMs = 340) => {
    setIsStatic(true);
    if (tuneTimerRef.current) clearTimeout(tuneTimerRef.current);
    tuneTimerRef.current = setTimeout(() => {
      setIsStatic(false);
    }, durationMs);
  }, []);

  useEffect(() => {
    triggerStaticBurst(750);
    return () => {
      if (tuneTimerRef.current) clearTimeout(tuneTimerRef.current);
    };
  }, [triggerStaticBurst]);

  const currentChannel = safeChannels[currentIndex] || safeChannels[0];

  const handleSelectChannel = useCallback(
    (index) => {
      setCurrentIndex(index);
      triggerStaticBurst(340);
    },
    [triggerStaticBurst]
  );

  const handlePrev = useCallback(() => {
    setCurrentIndex((prev) => (prev - 1 + safeChannels.length) % safeChannels.length);
    triggerStaticBurst(240);
  }, [safeChannels.length, triggerStaticBurst]);

  const handleNext = useCallback(() => {
    setCurrentIndex((prev) => (prev + 1) % safeChannels.length);
    triggerStaticBurst(240);
  }, [safeChannels.length, triggerStaticBurst]);

  // Auto-advance every 3 seconds
  useEffect(() => {
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduced || isPaused || safeChannels.length <= 1) return undefined;

    const interval = window.setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % safeChannels.length);
      setIsStatic(true);
      if (tuneTimerRef.current) clearTimeout(tuneTimerRef.current);
      tuneTimerRef.current = window.setTimeout(() => {
        setIsStatic(false);
      }, 240);
    }, 3000);

    return () => window.clearInterval(interval);
  }, [isPaused, safeChannels.length]);

  const handleKeyDown = (e) => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      handlePrev();
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      handleNext();
    }
  };

  const knobRotation = (currentIndex * 45) % 360;

  return (
    <div
      className="vtv-wrapper"
      onKeyDown={handleKeyDown}
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onFocus={() => setIsPaused(true)}
      onBlur={() => setIsPaused(false)}
      tabIndex={0}
      aria-label="Vintage TV About CSEA Viewer"
    >
      {/* Channel Selector Buttons */}
      <div className="vtv-filter-bar" role="group" aria-label="Select About CSEA broadcast channel">
        {safeChannels.map((ch, idx) => {
          const active = idx === currentIndex;
          return (
            <button
              key={ch.id}
              type="button"
              className={`vtv-cat-btn ${active ? 'is-active' : ''}`}
              aria-pressed={active}
              onClick={() => handleSelectChannel(idx)}
            >
              <span>{ch.code}</span>
              <span className="vtv-cat-count">{ch.band}</span>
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

        {/* Main Vintage Cabinet */}
        <div className="vtv-cabinet">
          <div className="vtv-cabinet-inner">
            {/* CRT Screen Bezel & Display */}
            <div className="vtv-crt-bezel">
              <div className="vtv-crt-screen">
                <StaticGrainCanvas active={isStatic} />

                <div className={`vtv-broadcast-content ${isStatic ? 'is-tuning' : ''}`}>
                  <div className="vtv-ch-header">
                    <span>
                      {currentChannel.code} / {String(safeChannels.length).padStart(2, '0')}
                    </span>
                    <span>{currentChannel.band}</span>
                  </div>

                  <div className="vtv-about-body">
                    <h3 className="vtv-ob-name">{currentChannel.title}</h3>
                    <p className="vtv-ob-role">{currentChannel.subtitle}</p>

                    <p className="vtv-about-summary vtv-about-summary--desktop">
                      {currentChannel.summary}
                    </p>
                    <p className="vtv-about-summary vtv-about-summary--mobile">
                      {currentChannel.mobileSummary || currentChannel.summary}
                    </p>

                    <ul className="vtv-about-highlights vtv-about-highlights--desktop">
                      {currentChannel.highlights.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                    <ul className="vtv-about-highlights vtv-about-highlights--mobile">
                      {(currentChannel.mobileHighlights || currentChannel.highlights).map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="vtv-details-box">
                    <span className="vtv-about-footer-note">
                      COLLEGE OF ENGINEERING, GUINDY · ANNA UNIVERSITY
                    </span>
                  </div>
                </div>

                {/* CRT Scanlines & Vignette Overlay */}
                <div className="vtv-crt-scanlines" aria-hidden="true" />
                <div className="vtv-crt-vignette" aria-hidden="true" />
              </div>
            </div>

            {/* Right Control Panel (Desktop) / Bottom Control Strip (Portrait Mobile) */}
            <aside className="vtv-control-panel" aria-label="TV channel controls">
              <div className="vtv-badge">{currentChannel.badgeText}</div>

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
                <button type="button" className="vtv-nav-btn" onClick={handlePrev}>
                  PREV
                </button>
                <button type="button" className="vtv-nav-btn" onClick={handleNext}>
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

export default VintageTvAbout;