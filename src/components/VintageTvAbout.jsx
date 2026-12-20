import { useCallback, useEffect, useRef, useState } from 'react';
import './VintageTvAbout.css';

const ABOUT_PARAGRAPH =
  'The Computer Science and Engineering Association (CSEA) of College of Engineering Guindy is an association with a legacy of more than 35 years, established for the primary goal of “Knowledge Advancement”. Being the brainchild of Department of Computer Science and Engineering (DCSE) of CEG, one of the oldest engineering colleges of the country, the association ensures that the role of technocrats and specialists in various industries is implied. It extends to develop and promote the progression of Computer Science and technologies to its students as well as the members of the global community through its rich alumni support. Comprising students and faculty, CSEA is one of the most active Engineering Associations in the city.';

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

function randomSliceVars(leftMin, leftMax, dy) {
  const left = Math.round(leftMin + Math.random() * (leftMax - leftMin));
  const width = 14;
  const right = Math.max(4, 100 - left - width);
  const top = Math.round(20 + Math.random() * 34);
  const height = 24;
  const bottom = Math.max(12, 100 - top - height);
  return {
    clipPath: `inset(${top}% ${right}% ${bottom}% ${left}%)`,
    '--glitch-dy': `${dy}px`,
  };
}

function VintageTvAbout() {
  const [isStatic, setIsStatic] = useState(false);
  const [glitchSlices, setGlitchSlices] = useState(null);
  const [isHovered, setIsHovered] = useState(false);
  const wrapperRef = useRef(null);
  const timerRef = useRef(null);
  const glitchTimerRef = useRef(null);
  const hasScrolledInRef = useRef(false);

  const triggerSignalLoss = useCallback((durationMs = 1000) => {
    setIsStatic(true);
    if (timerRef.current) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => {
      setIsStatic(false);
    }, durationMs);
  }, []);

  const triggerGlitch = useCallback((durationMs = 260) => {
    setGlitchSlices(null);
    if (glitchTimerRef.current) window.clearTimeout(glitchTimerRef.current);
    window.requestAnimationFrame(() => {
      setGlitchSlices({
        key: Date.now(),
        a: randomSliceVars(10, 34, -4),
        b: randomSliceVars(54, 76, 4),
      });
    });
    glitchTimerRef.current = window.setTimeout(() => {
      setGlitchSlices(null);
    }, durationMs);
  }, []);

  useEffect(() => {
    const el = wrapperRef.current;
    if (!el) return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && !hasScrolledInRef.current) {
            hasScrolledInRef.current = true;
            triggerSignalLoss(1000);
            observer.disconnect();
          }
        });
      },
      { threshold: 0.25 }
    );

    observer.observe(el);
    return () => {
      observer.disconnect();
      if (timerRef.current) window.clearTimeout(timerRef.current);
      if (glitchTimerRef.current) window.clearTimeout(glitchTimerRef.current);
    };
  }, [triggerSignalLoss]);

  useEffect(() => {
    if (!isHovered) return undefined;

    triggerGlitch();
    const interval = window.setInterval(() => {
      triggerGlitch();
    }, 2000);

    return () => window.clearInterval(interval);
  }, [isHovered, triggerGlitch]);

  const handleTvKeyDown = (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      triggerGlitch();
    }
  };

  const broadcastMarkup = (
    <>
      <div className="vtv-ch-header">
        <span>CSEA · CEG</span>
        <span>EST. 1991</span>
      </div>

      <div className="vtv-about-body">
        <p className="vtv-about-summary">{ABOUT_PARAGRAPH}</p>
      </div>

      <div className="vtv-details-box">
        <span className="vtv-about-footer-note">
          COLLEGE OF ENGINEERING, GUINDY
        </span>
        <span className="vtv-about-footer-note">
          ANNA UNIVERSITY
        </span>
      </div>
    </>
  );

  return (
    <div ref={wrapperRef} className="vtv-wrapper" aria-label="About CSEA">
      {/* Vintage TV Set Built with CSS */}
      <div
        className="vtv-set"
        role="button"
        tabIndex={0}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        onClick={() => triggerGlitch()}
        onKeyDown={handleTvKeyDown}
        aria-label="About CSEA television — hover or click for glitch effect"
      >
        {/* Small Left & Right TV Horns */}
        <div className="vtv-horns" aria-hidden="true">
          <span className="vtv-horn vtv-horn--left" />
          <span className="vtv-horn vtv-horn--right" />
        </div>

        {/* Main Vintage Cabinet */}
        <div className="vtv-cabinet">
          <div className="vtv-cabinet-inner">
            {/* CRT Screen Bezel & Display */}
            <div className="vtv-crt-bezel">
              <div className={`vtv-crt-screen${glitchSlices ? ' is-glitching' : ''}`}>
                <StaticGrainCanvas active={isStatic} />

                <div className={`vtv-broadcast-content${isStatic ? ' is-tuning' : ''}`}>
                  {broadcastMarkup}
                </div>

                {glitchSlices && (
                  <>
                    <div
                      key={`${glitchSlices.key}-a`}
                      className="vtv-broadcast-content vtv-glitch-slice vtv-glitch-slice--a"
                      style={glitchSlices.a}
                      aria-hidden="true"
                    >
                      {broadcastMarkup}
                    </div>
                    <div
                      key={`${glitchSlices.key}-b`}
                      className="vtv-broadcast-content vtv-glitch-slice vtv-glitch-slice--b"
                      style={glitchSlices.b}
                      aria-hidden="true"
                    >
                      {broadcastMarkup}
                    </div>
                  </>
                )}

                {/* CRT Scanlines & Vignette Overlay */}
                <div className="vtv-crt-scanlines" aria-hidden="true" />
                <div className="vtv-crt-vignette" aria-hidden="true" />
              </div>
            </div>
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
