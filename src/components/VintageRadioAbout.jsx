import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import './VintageRadioAbout.css';

const STATIONS = [
  { band: 'AM 540', label: 'LEGACY · 35+ YRS', freq: 540 },
  { band: 'AM 880', label: 'DCSE · CEG', freq: 880 },
  { band: 'AM 1240', label: 'GLOBAL ALUMNI', freq: 1240 },
];

function RadioStaticOverlay({ active }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    if (!active) return undefined;
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) return undefined;

    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const w = 140;
    const h = 70;
    canvas.width = w;
    canvas.height = h;

    const paint = () => {
      const img = ctx.createImageData(w, h);
      const d = img.data;
      for (let i = 0; i < d.length; i += 4) {
        const v = (Math.random() * 255) | 0;
        d[i] = Math.min(255, (v * 1.05) | 0);
        d[i + 1] = Math.min(255, (v * 0.94) | 0);
        d[i + 2] = Math.min(255, (v * 0.82) | 0);
        d[i + 3] = 255;
      }
      ctx.putImageData(img, 0, 0);
    };

    paint();
    if (reduced) return undefined;

    let rafId = 0;
    let last = 0;
    const tick = (now) => {
      if (now - last > 60) {
        last = now;
        paint();
      }
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [active]);

  if (!active) return null;

  return (
    <div className="vrad-static" aria-hidden="true">
      <canvas ref={canvasRef} className="vrad-static-canvas" />
      <span className="vrad-static-tag">TUNING SIGNAL...</span>
    </div>
  );
}

function VintageRadioAbout({ text }) {
  const [stationIndex, setStationIndex] = useState(0);
  const [isTuning, setIsTuning] = useState(false);
  const timerRef = useRef(null);

  const activeStation = STATIONS[stationIndex] || STATIONS[0];

  const tuneTo = useCallback((nextIdx) => {
    const wrapped = ((nextIdx % STATIONS.length) + STATIONS.length) % STATIONS.length;
    setStationIndex(wrapped);
    setIsTuning(true);
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      setIsTuning(false);
    }, 280);
  }, []);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  // Needle position across 540 - 1600 scale
  const needlePercent = useMemo(() => {
    const minFreq = 540;
    const maxFreq = 1600;
    const pct = ((activeStation.freq - minFreq) / (maxFreq - minFreq)) * 100;
    return Math.min(92, Math.max(8, pct));
  }, [activeStation.freq]);

  const knobAngle = stationIndex * 48 - 48;

  return (
    <div className="vrad-wrap">
      <div className="vrad-chassis">
        {/* Top Trim & Brass/Ink Screws */}
        <div className="vrad-top-bar">
          <span className="vrad-screw" aria-hidden="true" />
          <div className="vrad-nameplate">CSEA BROADCAST · ABOUT</div>
          <span className="vrad-screw" aria-hidden="true" />
        </div>

        {/* Illuminated Frequency Scale Strip */}
        <div className="vrad-tuner-strip" aria-hidden="true">
          <div className="vrad-scale-ticks">
            <span>540</span>
            <span>700</span>
            <span>880</span>
            <span>1060</span>
            <span>1240</span>
            <span>1420</span>
            <span>1600</span>
          </div>
          <div className="vrad-scale-track">
            <div
              className="vrad-scale-needle"
              style={{ left: `${needlePercent}%` }}
            />
          </div>
        </div>

        {/* Main Radio Body: Left Speaker Grille + Center Text Display + Right Rotary Knobs */}
        <div className="vrad-body-grid">
          <div className="vrad-speaker-panel" aria-hidden="true">
            {Array.from({ length: 11 }, (_, i) => (
              <span key={i} className="vrad-speaker-bar" />
            ))}
          </div>

          <div className="vrad-text-window">
            <RadioStaticOverlay active={isTuning} />
            <div className="vrad-station-meta">
              <span>{activeStation.band}</span>
              <span>{activeStation.label}</span>
            </div>
            <p className={`vrad-broadcast-text ${isTuning ? 'is-tuning' : ''}`}>
              {text}
            </p>
          </div>

          <div className="vrad-dials-panel">
            <button
              type="button"
              className="vrad-dial-btn"
              onClick={() => tuneTo(stationIndex + 1)}
              aria-label="Tune to next radio frequency"
            >
              <span
                className="vrad-dial-knob"
                style={{ transform: `rotate(${knobAngle}deg)` }}
              >
                <span className="vrad-dial-marker" />
              </span>
              <span className="vrad-dial-caption">TUNE</span>
            </button>

            <div className="vrad-station-pills" role="group" aria-label="Radio stations">
              {STATIONS.map((st, idx) => (
                <button
                  key={st.band}
                  type="button"
                  className={`vrad-station-btn ${idx === stationIndex ? 'is-active' : ''}`}
                  onClick={() => tuneTo(idx)}
                >
                  {st.band}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom Feet */}
        <div className="vrad-feet" aria-hidden="true">
          <span className="vrad-foot" />
          <span className="vrad-foot" />
        </div>
      </div>
    </div>
  );
}

export default VintageRadioAbout;