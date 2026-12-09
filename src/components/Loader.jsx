import { useEffect, useRef, useState } from 'react';
import GridScan from './GridScan.jsx';
import './Loader.css';

export default function Loader({ duration = 2400 }) {
  const imgRef = useRef(null);
  const labelRef = useRef(null);
  const blocksRef = useRef([]);
  const [imgReady, setImgReady] = useState(false);
  const [animDone, setAnimDone] = useState(false);
  const [fading, setFading] = useState(false);
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (imgRef.current?.complete) {
      setImgReady(true);
    }
  }, []);

  useEffect(() => {
    const start = performance.now();
    let raf = 0;
    let lastPct = -1;

    const tick = (now) => {
      const t = Math.min(1, (now - start) / duration);
      const pct = Math.min(100, Math.round(t * 100));
      if (pct !== lastPct) {
        lastPct = pct;
        if (labelRef.current) {
          labelRef.current.textContent = `BOOTING CSEA // CEG  ${pct}%`;
        }
        const filled = Math.round((pct / 100) * 10);
        blocksRef.current.forEach((el, i) => {
          if (el) el.classList.toggle('is-filled', i < filled);
        });
      }
      if (t < 1) {
        raf = requestAnimationFrame(tick);
      } else {
        setAnimDone(true);
      }
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [duration]);

  useEffect(() => {
    if (!animDone || !imgReady) return undefined;
    const fadeTimer = setTimeout(() => setFading(true), 350);
    const doneTimer = setTimeout(() => setDone(true), 800);
    return () => {
      clearTimeout(fadeTimer);
      clearTimeout(doneTimer);
    };
  }, [animDone, imgReady]);

  if (done) return null;

  return (
    <div
      className={`csea-loader${fading ? ' is-fading' : ''}`}
      role="status"
      aria-live="polite"
      aria-label="Booting CSEA CEG"
      style={{ '--boot-duration': `${duration}ms` }}
    >
      <GridScan
        className="site-grid-scan-background"
        linesColor="#4d4757"
        scanColor="#7B1E3A"
        cells={8}
        depth={3}
        scanDuration={duration / 1000}
        scanDelay={0}
        clickEffect="ping"
        lightMode
      />
      <div className="csea-loader__crt">
        <div className="csea-loader__monitor">
          <div className="csea-loader__screen">
            <img
              ref={imgRef}
              src="/assets/Red-building loader.jpeg"
              alt="College of Engineering Guindy Red Building"
              className="csea-loader__building-img"
              onLoad={() => setImgReady(true)}
              onError={() => setImgReady(true)}
            />
            <div className="csea-loader__scanline" aria-hidden="true" />
            <div className="csea-loader__crt-lines" aria-hidden="true" />
          </div>
          <div className="csea-loader__bezel-bottom" aria-hidden="true">
            <span className="csea-loader__led" />
          </div>
        </div>

        <div className="csea-loader__stand-neck" aria-hidden="true" />
        <div className="csea-loader__stand-base" aria-hidden="true" />

        <div className="csea-loader__progress-box" aria-hidden="true">
          {Array.from({ length: 10 }, (_, i) => (
            <span
              key={i}
              ref={(el) => {
                blocksRef.current[i] = el;
              }}
              className="csea-loader__block"
            />
          ))}
        </div>

        <p ref={labelRef} className="csea-loader__label">
          BOOTING CSEA // CEG &nbsp;0%
        </p>
      </div>
    </div>
  );
}
