import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import './HourglassLoader.css';

export default function HourglassLoader({ duration = 750 }) {
  const location = useLocation();
  const isInitialMountRef = useRef(true);
  const prevPathRef = useRef(location.pathname);
  const [visible, setVisible] = useState(false);
  const [cycleKey, setCycleKey] = useState(0);

  useEffect(() => {
    // Skip on initial page load / hard reload so Anna University drawing plays untouched
    if (isInitialMountRef.current) {
      isInitialMountRef.current = false;
      prevPathRef.current = location.pathname;
      return;
    }

    // Trigger hourglass loader only when navigating between pages (pathname changes)
    if (prevPathRef.current !== location.pathname) {
      prevPathRef.current = location.pathname;
      setCycleKey((k) => k + 1);
      setVisible(true);

      const timer = window.setTimeout(() => {
        setVisible(false);
      }, duration);

      return () => window.clearTimeout(timer);
    }

    return undefined;
  }, [location.pathname, duration]);

  if (!visible) return null;

  return (
    <div
      key={cycleKey}
      className="hg-loader-overlay"
      role="status"
      aria-live="polite"
      aria-label="Loading page"
    >
      <div className="hg-loader-card">
        <div className="hg-loader-frame">
          <svg
            className="hg-loader-svg"
            viewBox="0 0 120 156"
            width="104"
            height="136"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="hgBrassGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#8C672A" />
                <stop offset="45%" stopColor="#E9CA82" />
                <stop offset="100%" stopColor="#7A561E" />
              </linearGradient>

              <clipPath id="hgTopBulbClip">
                <path d="M 32 22 L 88 22 C 88 52, 64 68, 62 78 L 58 78 C 56 68, 32 52, 32 22 Z" />
              </clipPath>

              <clipPath id="hgBottomBulbClip">
                <path d="M 58 78 L 62 78 C 64 88, 88 104, 88 134 L 32 134 C 32 104, 56 88, 58 78 Z" />
              </clipPath>
            </defs>

            {/* Decorative side brass pillars */}
            <rect x="21" y="16" width="5" height="124" rx="2.5" fill="url(#hgBrassGrad)" stroke="#29221F" strokeWidth="1.5" />
            <rect x="94" y="16" width="5" height="124" rx="2.5" fill="url(#hgBrassGrad)" stroke="#29221F" strokeWidth="1.5" />

            {/* Glass chamber backdrop */}
            <path
              d="M 32 22 L 88 22 C 88 52, 64 68, 62 78 C 64 88, 88 104, 88 134 L 32 134 C 32 104, 56 88, 58 78 C 56 68, 32 52, 32 22 Z"
              fill="#FFFBF3"
              fillOpacity="0.88"
            />

            {/* Upper sand draining */}
            <g clipPath="url(#hgTopBulbClip)">
              <rect
                className="hg-sand-top"
                x="26"
                y="26"
                width="68"
                height="54"
                fill="#702B3B"
              />
            </g>

            {/* Falling sand stream */}
            <line
              className="hg-sand-stream"
              x1="60"
              y1="78"
              x2="60"
              y2="132"
              stroke="#702B3B"
              strokeWidth="2.6"
              strokeLinecap="round"
            />

            {/* Lower sand mound filling */}
            <g clipPath="url(#hgBottomBulbClip)">
              <path
                className="hg-sand-bottom"
                d="M 26 134 L 26 94 Q 60 76 94 94 L 94 134 Z"
                fill="#702B3B"
              />
            </g>

            {/* Glass outline & highlight */}
            <path
              d="M 32 22 L 88 22 C 88 52, 64 68, 62 78 C 64 88, 88 104, 88 134 L 32 134 C 32 104, 56 88, 58 78 C 56 68, 32 52, 32 22 Z"
              fill="none"
              stroke="#29221F"
              strokeWidth="2.5"
            />
            <path
              d="M 39 28 C 39 48, 52 62, 55 72"
              fill="none"
              stroke="#FFFFFF"
              strokeWidth="2"
              strokeLinecap="round"
              opacity="0.7"
            />

            {/* Top & bottom ornate brass caps */}
            <rect x="16" y="8" width="88" height="9" rx="3" fill="url(#hgBrassGrad)" stroke="#29221F" strokeWidth="2" />
            <rect x="22" y="17" width="76" height="5" rx="2" fill="url(#hgBrassGrad)" stroke="#29221F" strokeWidth="1.5" />

            <rect x="22" y="134" width="76" height="5" rx="2" fill="url(#hgBrassGrad)" stroke="#29221F" strokeWidth="1.5" />
            <rect x="16" y="139" width="88" height="9" rx="3" fill="url(#hgBrassGrad)" stroke="#29221F" strokeWidth="2" />
          </svg>
        </div>

        <div className="hg-loader-caption">
          <span className="hg-loader-tag">CSEA · CEG</span>
          <strong className="hg-loader-text">Turning the Page…</strong>
        </div>
      </div>
    </div>
  );
}