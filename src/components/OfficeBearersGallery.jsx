import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  EXCHANGE_CATEGORIES,
  getBearersByCategory,
  officeBearersList,
} from '../data/cseaExchangeBearers.js';
import RotaryExchangePhone from './RotaryExchangePhone.jsx';
import ExchangeProfileCard from './ExchangeProfileCard.jsx';
import ExchangeProfileModal from './ExchangeProfileModal.jsx';
import './OfficeBearersGallery.css';

function useIsMobile(breakpoint = 768) {
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth <= breakpoint : false
  );

  useEffect(() => {
    const mq = window.matchMedia(`(max-width: ${breakpoint}px)`);
    const update = () => setIsMobile(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, [breakpoint]);

  return isMobile;
}

function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false
  );

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReduced(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  return reduced;
}

function InfiniteMarqueeTrack({
  items,
  direction = 'ltr',
  speedPxPerSec = 32,
  paused,
  onSelectBearer,
  ariaLabel,
}) {
  const trackRef = useRef(null);
  const seqRef = useRef(null);
  const offsetRef = useRef(0);
  const [isInteracting, setIsInteracting] = useState(false);

  const loopedItems = useMemo(() => [...items, ...items], [items]);

  useEffect(() => {
    if (paused || isInteracting) return undefined;

    let rafId = 0;
    let lastTime = performance.now();

    const step = (now) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      const seqWidth = seqRef.current?.scrollWidth || 0;
      if (seqWidth > 0 && trackRef.current) {
        const delta = speedPxPerSec * dt;
        if (direction === 'ltr') {
          offsetRef.current += delta;
          if (offsetRef.current >= 0) {
            offsetRef.current -= seqWidth;
          }
        } else {
          offsetRef.current -= delta;
          if (Math.abs(offsetRef.current) >= seqWidth) {
            offsetRef.current += seqWidth;
          }
        }
        trackRef.current.style.transform = `translate3d(${offsetRef.current.toFixed(2)}px, 0, 0)`;
      }

      rafId = requestAnimationFrame(step);
    };

    if (direction === 'ltr' && offsetRef.current === 0) {
      const w = seqRef.current?.scrollWidth || 600;
      offsetRef.current = -w;
    }

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [direction, speedPxPerSec, paused, isInteracting, items]);

  return (
    <div
      className="exchange-marquee-viewport"
      role="region"
      aria-label={ariaLabel}
      onMouseEnter={() => setIsInteracting(true)}
      onMouseLeave={() => setIsInteracting(false)}
      onFocusCapture={() => setIsInteracting(true)}
      onBlurCapture={() => setIsInteracting(false)}
      onTouchStart={() => setIsInteracting(true)}
      onTouchEnd={() => setIsInteracting(false)}
    >
      <div ref={trackRef} className="exchange-marquee-track">
        <div ref={seqRef} className="exchange-marquee-sequence">
          {items.map((person, idx) => (
            <ExchangeProfileCard
              key={`a-${person.id}-${idx}`}
              bearer={person}
              onSelect={onSelectBearer}
            />
          ))}
        </div>
        <div className="exchange-marquee-sequence" aria-hidden="true">
          {loopedItems.slice(items.length).map((person, idx) => (
            <ExchangeProfileCard
              key={`b-${person.id}-${idx}`}
              bearer={person}
              onSelect={onSelectBearer}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

function OfficeBearersGallery({ data }) {
  const sourceList = useMemo(
    () => (Array.isArray(data) && data.length > 0 ? officeBearersList : officeBearersList),
    [data]
  );

  const isMobile = useIsMobile(768);
  const reducedMotion = usePrefersReducedMotion();

  const [selectedCategory, setSelectedCategory] = useState(null);
  const [activeBearer, setActiveBearer] = useState(null);

  const categoryCounts = useMemo(() => {
    const counts = {};
    EXCHANGE_CATEGORIES.forEach((cat) => {
      counts[cat] = getBearersByCategory(cat).length;
    });
    return counts;
  }, []);

  const filteredMembers = useMemo(() => {
    if (!selectedCategory) return [];
    return getBearersByCategory(selectedCategory);
  }, [selectedCategory]);

  // Split all members across Row 1 and Row 2 in default desktop state
  const { rowOneBearers, rowTwoBearers } = useMemo(() => {
    const half = Math.ceil(sourceList.length / 2);
    return {
      rowOneBearers: sourceList.slice(0, half),
      rowTwoBearers: sourceList.slice(half),
    };
  }, [sourceList]);

  const handleSelectCategory = useCallback((category) => {
    setSelectedCategory(category);
  }, []);

  const handleReset = useCallback(() => {
    setSelectedCategory(null);
  }, []);

  const renderProfilesArea = () => {
    if (selectedCategory) {
      return (
        <div
          key={`category-${selectedCategory}`}
          className="exchange-filtered-row"
          aria-live="polite"
        >
          {filteredMembers.map((member, index) => (
            <ExchangeProfileCard
              key={member.id}
              bearer={member}
              onSelect={setActiveBearer}
              staggerIndex={index}
            />
          ))}
        </div>
      );
    }

    if (isMobile) {
      return (
        <InfiniteMarqueeTrack
          items={sourceList}
          direction="rtl"
          speedPxPerSec={30}
          paused={reducedMotion}
          onSelectBearer={setActiveBearer}
          ariaLabel="All CSEA Office Bearers"
        />
      );
    }

    return (
      <div className="exchange-desktop-rows">
        <InfiniteMarqueeTrack
          items={rowOneBearers}
          direction="ltr"
          speedPxPerSec={30}
          paused={reducedMotion}
          onSelectBearer={setActiveBearer}
          ariaLabel="CSEA Office Bearers Row 1"
        />
        <InfiniteMarqueeTrack
          items={rowTwoBearers}
          direction="rtl"
          speedPxPerSec={36}
          paused={reducedMotion}
          onSelectBearer={setActiveBearer}
          ariaLabel="CSEA Office Bearers Row 2"
        />
      </div>
    );
  };

  const phoneBlock = (
    <div className="exchange-phone-slot">
      <RotaryExchangePhone
        categories={EXCHANGE_CATEGORIES}
        selectedCategory={selectedCategory}
        onSelectCategory={handleSelectCategory}
        onResetAll={handleReset}
        categoryCounts={categoryCounts}
        totalCount={sourceList.length}
      />
    </div>
  );

  const selectedLabelBlock = (
    <div className="exchange-active-banner" aria-live="polite">
      <span className="exchange-banner-label">
        {selectedCategory
          ? `SELECTED CATEGORY: ${selectedCategory.toUpperCase()} (${filteredMembers.length})`
          : `ALL OFFICE BEARERS (${sourceList.length})`}
      </span>
      {selectedCategory && (
        <button
          type="button"
          className="exchange-inline-reset"
          onClick={handleReset}
        >
          ALL MEMBERS
        </button>
      )}
    </div>
  );

  return (
    <div className="csea-exchange-wrapper">
      <header className="csea-exchange-header">
        <p className="csea-exchange-kicker">CSEA EXCHANGE</p>
        <p className="csea-exchange-subtitle">
          Connecting you to the people behind CSEA.
        </p>
      </header>

      {isMobile ? (
        <div className="csea-exchange-mobile-stack">
          {phoneBlock}
          {selectedLabelBlock}
          {renderProfilesArea()}
        </div>
      ) : (
        <div className="csea-exchange-desktop-stack">
          {selectedLabelBlock}
          {renderProfilesArea()}
          {phoneBlock}
        </div>
      )}

      <ExchangeProfileModal
        bearer={activeBearer}
        onClose={() => setActiveBearer(null)}
      />
    </div>
  );
}

export default OfficeBearersGallery;