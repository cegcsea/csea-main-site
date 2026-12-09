import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { EXCHANGE_CATEGORIES } from '../data/cseaExchangeBearers.js';
import './RotaryExchangePhone.css';

const STEP_ANGLE = 360 / EXCHANGE_CATEGORIES.length;

const normalizeAngle = (deg) => ((deg % 360) + 360) % 360;

const shortestDelta = (fromDeg, toDeg) => {
  const diff = ((toDeg - fromDeg + 540) % 360) - 180;
  return diff;
};

function RotaryExchangePhone({
  categories = EXCHANGE_CATEGORIES,
  selectedCategory,
  onSelectCategory,
  onResetAll,
  categoryCounts = {},
  totalCount = 0,
}) {
  const dialZoneRef = useRef(null);
  const ringRef = useRef(null);
  const dragStateRef = useRef(null);
  const continuousAngleRef = useRef(0);

  const [ringAngle, setRingAngle] = useState(0);
  const [isDragging, setIsDragging] = useState(false);

  const selectedIndex = useMemo(() => {
    if (!selectedCategory) return -1;
    return categories.indexOf(selectedCategory);
  }, [categories, selectedCategory]);

  // Aligns chosen category index with the fixed top selection indicator (0 deg)
  const targetRingAngle = useMemo(() => {
    if (selectedIndex < 0) return 0;
    return -selectedIndex * STEP_ANGLE;
  }, [selectedIndex]);

  useEffect(() => {
    if (dragStateRef.current) return;
    const current = continuousAngleRef.current;
    const delta = shortestDelta(current, targetRingAngle);
    const next = current + delta;
    continuousAngleRef.current = next;
    setRingAngle(next);
  }, [targetRingAngle]);

  const snapToNearestCategory = useCallback(
    (rawAngle) => {
      const normalized = normalizeAngle(-rawAngle);
      const rawIndex = Math.round(normalized / STEP_ANGLE) % categories.length;
      const snappedIndex = (rawIndex + categories.length) % categories.length;
      const snappedTarget = -snappedIndex * STEP_ANGLE;
      const delta = shortestDelta(rawAngle, snappedTarget);
      const finalAngle = rawAngle + delta;

      continuousAngleRef.current = finalAngle;
      setRingAngle(finalAngle);
      onSelectCategory(categories[snappedIndex]);
    },
    [categories, onSelectCategory]
  );

  const selectByIndex = useCallback(
    (index) => {
      const wrapped = ((index % categories.length) + categories.length) % categories.length;
      const desired = -wrapped * STEP_ANGLE;
      const delta = shortestDelta(continuousAngleRef.current, desired);
      const nextAngle = continuousAngleRef.current + delta;
      continuousAngleRef.current = nextAngle;
      setRingAngle(nextAngle);
      onSelectCategory(categories[wrapped]);
    },
    [categories, onSelectCategory]
  );

  const handleStep = useCallback(
    (step) => {
      const currentIdx = selectedIndex < 0 ? 0 : selectedIndex;
      selectByIndex(currentIdx + step);
    },
    [selectedIndex, selectByIndex]
  );

  const handleReset = useCallback(() => {
    const delta = shortestDelta(continuousAngleRef.current, 0);
    const nextAngle = continuousAngleRef.current + delta;
    continuousAngleRef.current = nextAngle;
    setRingAngle(nextAngle);
    onResetAll();
  }, [onResetAll]);

  const getPointerAngle = (clientX, clientY) => {
    const el = dialZoneRef.current;
    if (!el) return 0;
    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    return (Math.atan2(clientY - cy, clientX - cx) * 180) / Math.PI;
  };

  const handlePointerDown = (e) => {
    if (e.target.closest('button')) return;
    const startPointerDeg = getPointerAngle(e.clientX, e.clientY);
    dragStateRef.current = {
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      lastPointerDeg: startPointerDeg,
      currentAngle: continuousAngleRef.current,
      hasMoved: false,
    };
  };

  const handlePointerMove = (e) => {
    const drag = dragStateRef.current;
    if (!drag || drag.pointerId !== e.pointerId) return;

    const dx = e.clientX - drag.startX;
    const dy = e.clientY - drag.startY;

    if (!drag.hasMoved) {
      // Avoid accidental selection while scrolling vertically on touch/page
      if (Math.hypot(dx, dy) < 8) return;
      if (e.pointerType !== 'mouse' && Math.abs(dy) > Math.abs(dx) * 1.45) {
        dragStateRef.current = null;
        return;
      }
      drag.hasMoved = true;
      setIsDragging(true);
      dialZoneRef.current?.setPointerCapture?.(e.pointerId);
      drag.lastPointerDeg = getPointerAngle(e.clientX, e.clientY);
    }

    const pointerDeg = getPointerAngle(e.clientX, e.clientY);
    let deltaDeg = pointerDeg - drag.lastPointerDeg;
    if (deltaDeg > 180) deltaDeg -= 360;
    if (deltaDeg < -180) deltaDeg += 360;

    drag.lastPointerDeg = pointerDeg;
    drag.currentAngle += deltaDeg;
    continuousAngleRef.current = drag.currentAngle;
    setRingAngle(drag.currentAngle);
  };

  const finishDrag = (e) => {
    const drag = dragStateRef.current;
    if (!drag || drag.pointerId !== e.pointerId) return;
    dragStateRef.current = null;
    setIsDragging(false);

    if (dialZoneRef.current?.hasPointerCapture?.(e.pointerId)) {
      dialZoneRef.current.releasePointerCapture(e.pointerId);
    }

    if (drag.hasMoved) {
      snapToNearestCategory(drag.currentAngle);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
      e.preventDefault();
      handleStep(1);
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      e.preventDefault();
      handleStep(-1);
    } else if (e.key === 'Escape' && selectedCategory) {
      e.preventDefault();
      handleReset();
    }
  };

  const dialHoles = useMemo(
    () =>
      Array.from({ length: 10 }, (_, idx) => {
        const deg = -65 + idx * 24;
        const rad = ((deg - 90) * Math.PI) / 180;
        const radius = 56;
        return {
          idx,
          label: idx === 9 ? '0' : String(idx + 1),
          x: Math.cos(rad) * radius,
          y: Math.sin(rad) * radius,
        };
      }),
    []
  );

  const activeCount = selectedCategory ? categoryCounts[selectedCategory] || 0 : totalCount;

  return (
    <div className="exchange-phone-unit">
      <div className="exchange-phone-top-controls">
        <button
          type="button"
          className="exchange-step-btn"
          onClick={() => handleStep(-1)}
          aria-label="Previous category"
        >
          ‹ Prev
        </button>

        <button
          type="button"
          className={`exchange-all-btn ${!selectedCategory ? 'is-current' : ''}`}
          onClick={handleReset}
        >
          ALL MEMBERS ({totalCount})
        </button>

        <button
          type="button"
          className="exchange-step-btn"
          onClick={() => handleStep(1)}
          aria-label="Next category"
        >
          Next ›
        </button>
      </div>

      <div className="exchange-phone-assembly" aria-label="CSEA Exchange Rotary Selector">
        {/* Coiled Vintage Cord SVG */}
        <svg
          className="exchange-coiled-cord"
          viewBox="0 0 120 140"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M24 6 C10 14, 10 28, 28 32 C46 36, 46 20, 26 20 C8 20, 8 38, 28 42 C48 46, 48 30, 26 30 C8 30, 8 48, 28 52 C48 56, 48 40, 26 40 C8 40, 8 58, 28 62 C48 66, 48 50, 26 50 C8 50, 8 68, 28 72 C48 76, 48 60, 26 60 C10 60, 12 78, 34 86 C58 95, 76 112, 84 134"
            stroke="#29221F"
            strokeWidth="7"
            strokeLinecap="round"
          />
          <path
            d="M24 6 C10 14, 10 28, 28 32 C46 36, 46 20, 26 20 C8 20, 8 38, 28 42 C48 46, 48 30, 26 30 C8 30, 8 48, 28 52 C48 56, 48 40, 26 40 C8 40, 8 58, 28 62 C48 66, 48 50, 26 50 C8 50, 8 68, 28 72 C48 76, 48 60, 26 60 C10 60, 12 78, 34 86 C58 95, 76 112, 84 134"
            stroke="#702B3B"
            strokeWidth="3"
            strokeLinecap="round"
          />
        </svg>

        {/* Stationary Vintage Handset & Cradles */}
        <div className="exchange-handset-rig" aria-hidden="true">
          <div className="exchange-cradle exchange-cradle--left">
            <span className="exchange-cradle-screw" />
          </div>
          <div className="exchange-cradle exchange-cradle--right">
            <span className="exchange-cradle-screw" />
          </div>

          <div className="exchange-handset">
            <div className="exchange-handset-earpiece">
              <svg viewBox="0 0 88 64" className="exchange-perforations-svg">
                <circle cx="44" cy="32" r="26" fill="none" stroke="#29221F" strokeWidth="2.5" />
                {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => {
                  const rad = (a * Math.PI) / 180;
                  return (
                    <circle
                      key={a}
                      cx={44 + Math.cos(rad) * 14}
                      cy={32 + Math.sin(rad) * 14}
                      r="3.2"
                      fill="#29221F"
                    />
                  );
                })}
                <circle cx="44" cy="32" r="3.4" fill="#29221F" />
              </svg>
            </div>

            <div className="exchange-handset-grip" />

            <div className="exchange-handset-mouthpiece">
              <svg viewBox="0 0 88 64" className="exchange-perforations-svg">
                <circle cx="44" cy="32" r="26" fill="none" stroke="#29221F" strokeWidth="2.5" />
                {[0, 60, 120, 180, 240, 300].map((a) => {
                  const rad = (a * Math.PI) / 180;
                  return (
                    <circle
                      key={a}
                      cx={44 + Math.cos(rad) * 13}
                      cy={32 + Math.sin(rad) * 13}
                      r="3.1"
                      fill="#29221F"
                    />
                  );
                })}
                <circle cx="44" cy="32" r="3.2" fill="#29221F" />
              </svg>
            </div>
          </div>
        </div>

        {/* Vintage Telephone Base */}
        <div className="exchange-phone-base">
          {/* Corner & Trim Screws */}
          <span className="exchange-base-screw exchange-base-screw--tl" aria-hidden="true" />
          <span className="exchange-base-screw exchange-base-screw--tr" aria-hidden="true" />
          <span className="exchange-base-screw exchange-base-screw--bl" aria-hidden="true" />
          <span className="exchange-base-screw exchange-base-screw--br" aria-hidden="true" />

          {/* Engraved Nameplate */}
          <div className="exchange-engraved-plate">
            <span>CSEA EXCHANGE</span>
          </div>

          {/* Fixed Selection Indicator Pointer */}
          <div className="exchange-fixed-indicator" aria-hidden="true">
            <svg width="26" height="22" viewBox="0 0 26 22">
              <polygon
                points="13,20 2,3 24,3"
                fill="#702B3B"
                stroke="#29221F"
                strokeWidth="2.2"
              />
            </svg>
          </div>

          {/* Interactive Rotating Category Ring + Circular Rotary Dial */}
          <div
            ref={dialZoneRef}
            className={`exchange-dial-zone ${isDragging ? 'is-dragging' : ''}`}
            role="slider"
            tabIndex={0}
            aria-label="Rotate rotary selector to pick an Office Bearer category"
            aria-valuemin={0}
            aria-valuemax={categories.length - 1}
            aria-valuenow={selectedIndex < 0 ? 0 : selectedIndex}
            aria-valuetext={selectedCategory || 'All Members'}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={finishDrag}
            onPointerCancel={finishDrag}
            onKeyDown={handleKeyDown}
          >
            {/* Rotating Category Ring */}
            <div
              ref={ringRef}
              className="exchange-category-ring"
              style={{
                transform: `rotate(${ringAngle}deg)`,
                transition: isDragging ? 'none' : 'transform 0.42s cubic-bezier(0.22, 1, 0.36, 1)',
              }}
            >
              {categories.map((category, idx) => {
                const angle = idx * STEP_ANGLE;
                const isSelected = category === selectedCategory;
                return (
                  <div
                    key={category}
                    className="exchange-ring-spoke"
                    style={{ transform: `rotate(${angle}deg)` }}
                  >
                    <button
                      type="button"
                      className={`exchange-ring-label ${isSelected ? 'is-selected' : ''}`}
                      style={{ transform: `translate(-50%, 0) rotate(${-angle - ringAngle}deg)` }}
                      onClick={(e) => {
                        e.stopPropagation();
                        selectByIndex(idx);
                      }}
                    >
                      {category}
                    </button>
                  </div>
                );
              })}
            </div>

            {/* Inner Circular Rotary Dial Plate */}
            <div className="exchange-rotary-wheel" aria-hidden="true">
              <svg className="exchange-rotary-svg" viewBox="-90 -90 180 180">
                <circle
                  cx="0"
                  cy="0"
                  r="82"
                  fill="#F5EBDD"
                  stroke="#29221F"
                  strokeWidth="3"
                />
                <circle
                  cx="0"
                  cy="0"
                  r="72"
                  fill="none"
                  stroke="#B89582"
                  strokeWidth="1.5"
                  strokeDasharray="3 4"
                />
                {dialHoles.map((hole) => (
                  <g key={hole.idx} transform={`translate(${hole.x}, ${hole.y})`}>
                    <circle
                      cx="0"
                      cy="0"
                      r="10.5"
                      fill="#D9BFA7"
                      stroke="#29221F"
                      strokeWidth="2"
                    />
                    <circle cx="0" cy="0" r="8" fill="#702B3B" fillOpacity="0.16" />
                    <text
                      x="0"
                      y="-13"
                      textAnchor="middle"
                      fill="#29221F"
                      fontSize="7.5"
                      fontWeight="700"
                    >
                      {hole.label}
                    </text>
                  </g>
                ))}
              </svg>

              {/* Finger Stop */}
              <span className="exchange-finger-stop" />

              {/* Central Display Showing Selected Category */}
              <div className="exchange-center-display" aria-live="polite">
                <span className="exchange-center-eyebrow">
                  {selectedCategory ? 'EXCHANGE LINE' : 'DIRECTORY'}
                </span>
                <strong className="exchange-center-value">
                  {selectedCategory || 'CSEA'}
                </strong>
                <span className="exchange-center-count">
                  {activeCount} {activeCount === 1 ? 'Bearer' : 'Bearers'}
                </span>
              </div>
            </div>
          </div>

          {/* Front Speaker Grille Vent */}
          <div className="exchange-base-speaker" aria-hidden="true">
            <span />
            <span />
            <span />
            <span />
            <span />
          </div>
        </div>
      </div>

      <p className="exchange-instruction-hint">ROTATE TO EXPLORE THE TEAM</p>
    </div>
  );
}

export default RotaryExchangePhone;