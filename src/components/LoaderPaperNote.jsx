import { useEffect, useRef } from 'react';
import './LoaderPaperNote.css';

const HERO_CONTENT = {
  eyebrow: 'WELCOME TO',
  titleMain: 'COMPUTER SCIENCE AND ENGINEERING ASSOCIATION',
  titleCeg: 'CEG',
  tagline: 'A Community Beyond Classrooms.',
  legacy: 'Building a Legacy of Knowledge, Creativity and Excellence Since 1991.',
  seal: 'BY STUDENTS. FOR STUDENTS.',
};

const TITLE_WORDS = HERO_CONTENT.titleMain.split(' ');
const WRITE_DURATION_MS = 4500;

export default function LoaderPaperNote() {
  const slotRef = useRef(null);
  const penRef = useRef(null);
  const charRefs = useRef([]);

  useEffect(() => {
    const slot = slotRef.current;
    const pen = penRef.current;
    const chars = charRefs.current.filter(Boolean);
    if (!slot || !pen || chars.length === 0) return undefined;

    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    if (reduced) {
      chars.forEach((el) => {
        el.style.opacity = '1';
      });
      pen.style.opacity = '0';
      return undefined;
    }

    let points = [];
    const measureChars = () => {
      const slotRect = slot.getBoundingClientRect();
      if (!slotRect.width || !slotRect.height) return;
      points = chars.map((el) => {
        const r = el.getBoundingClientRect();
        return {
          x: r.left - slotRect.left + r.width * 0.5,
          y: r.top - slotRect.top + r.height * 0.72,
        };
      });
    };

    measureChars();
    document.fonts?.ready?.then(measureChars);
    const resizeObserver = new ResizeObserver(measureChars);
    resizeObserver.observe(slot);

    const startTime = performance.now();
    let rafId = 0;

    const tick = (now) => {
      const elapsed = now - startTime;
      const t = Math.min(1, Math.max(0, elapsed / WRITE_DURATION_MS));

      if (points.length === chars.length) {
        const total = chars.length;
        const floatIdx = t * total;
        const activeIdx = Math.min(total - 1, Math.floor(floatIdx));
        const nextIdx = Math.min(total - 1, activeIdx + 1);
        const frac = floatIdx - activeIdx;

        for (let i = 0; i < total; i++) {
          chars[i].style.opacity = i <= activeIdx ? '1' : '0';
        }

        const p0 = points[activeIdx];
        const p1 = points[nextIdx];
        // Avoid interpolating across a line wrap jump
        const sameLine = Math.abs(p1.y - p0.y) < 12;
        const x = sameLine ? p0.x + (p1.x - p0.x) * frac : p0.x;
        const baseY = sameLine ? p0.y + (p1.y - p0.y) * frac : p0.y;
        const strokeBob = Math.sin(floatIdx * Math.PI * 1.6) * 2.2;

        const fadeIn = Math.min(1, t / 0.04);
        const fadeOut = t > 0.94 ? Math.max(0, (1 - t) / 0.06) : 1;

        pen.style.opacity = String(fadeIn * fadeOut);
        pen.style.transform = `translate3d(${(x - 47).toFixed(1)}px, ${(baseY + strokeBob - 47).toFixed(1)}px, 0)`;
      }

      if (t < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        chars.forEach((el) => {
          el.style.opacity = '1';
        });
        pen.style.opacity = '0';
      }
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
    };
  }, []);

  let charCounter = 0;

  return (
    <div className="loader-paper-stage" aria-hidden="true">
      <div className="csea-hero__inner loader-paper-inner">
        <div className="csea-hero__logos loader-hidden-placeholder">
          <div className="csea-hero__logo-slot">
            <img
              src="/assets/csea-cream.png"
              alt=""
              className="csea-hero__logo-img csea-hero__logo-img--csea"
            />
          </div>
          <span className="csea-hero__logo-divider" />
          <div className="csea-hero__logo-slot">
            <img
              src="/assets/ceg-burgundy.png"
              alt=""
              className="csea-hero__logo-img csea-hero__logo-img--ceg"
            />
          </div>
        </div>

        <div ref={slotRef} className="loader-scratch-slot">
          <div className="csea-hero__copy loader-scratch-copy">
            <p className="csea-hero__eyebrow loader-hidden-placeholder">
              {HERO_CONTENT.eyebrow}
            </p>

            <h1 className="csea-hero__title">
              {TITLE_WORDS.map((word, wIdx) => (
                <span key={`${word}-${wIdx}`} className="loader-title-word">
                  {Array.from(word).map((ch) => {
                    const idx = charCounter++;
                    return (
                      <span
                        key={idx}
                        ref={(el) => {
                          charRefs.current[idx] = el;
                        }}
                        className="loader-title-char"
                      >
                        {ch}
                      </span>
                    );
                  })}
                  {wIdx < TITLE_WORDS.length - 1 && ' '}
                </span>
              ))}
              <span className="csea-hero__title-sep" aria-hidden="true"> · </span>
              <span className="csea-hero__title-ceg">
                {Array.from(HERO_CONTENT.titleCeg).map((ch) => {
                  const idx = charCounter++;
                  return (
                    <span
                      key={idx}
                      ref={(el) => {
                        charRefs.current[idx] = el;
                      }}
                      className="loader-title-char"
                    >
                      {ch}
                    </span>
                  );
                })}
              </span>
            </h1>

            <p className="csea-hero__tagline loader-hidden-placeholder">
              {HERO_CONTENT.tagline}
            </p>
            <p className="csea-hero__legacy loader-hidden-placeholder">
              {HERO_CONTENT.legacy}
            </p>
            <div className="csea-hero__seal-wrap loader-hidden-placeholder">
              <span className="csea-hero__seal">{HERO_CONTENT.seal}</span>
            </div>
          </div>

          {/* Pen nib anchored at (54, 54) tilted 225deg */}
          <div ref={penRef} className="loader-pen-rig">
            <svg
              className="loader-pen-svg"
              viewBox="0 0 64 64"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <g transform="translate(54, 54) rotate(225)">
                <path
                  d="M0 0 L12 -5 L16 0 L12 5 Z"
                  fill="#C7A054"
                  stroke="#241916"
                  strokeWidth="1.6"
                  strokeLinejoin="round"
                />
                <line x1="0" y1="0" x2="10" y2="0" stroke="#241916" strokeWidth="1.2" />
                <circle cx="10" cy="0" r="1.2" fill="#241916" />
                <rect
                  x="16"
                  y="-4.5"
                  width="7"
                  height="9"
                  rx="1"
                  fill="#29221F"
                  stroke="#241916"
                  strokeWidth="1.4"
                />
                <rect
                  x="23"
                  y="-5"
                  width="3.5"
                  height="10"
                  fill="#C7A054"
                  stroke="#241916"
                  strokeWidth="1.3"
                />
                <rect
                  x="26.5"
                  y="-4.8"
                  width="34"
                  height="9.6"
                  rx="2.5"
                  fill="#7B1E3A"
                  stroke="#241916"
                  strokeWidth="1.5"
                />
                <line
                  x1="44"
                  y1="-5"
                  x2="58"
                  y2="-5"
                  stroke="#C7A054"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              </g>
            </svg>
          </div>
        </div>
      </div>
    </div>
  );
}
