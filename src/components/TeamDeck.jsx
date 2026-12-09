import { useEffect, useRef, useState } from 'react';
import './TeamDeck.css';

function useIsMobile(breakpoint = 680) {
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

export default function TeamDeck({
  members = [],
  logoSrc = '/assets/csea-burgundy.png',
}) {
  const sectionRef = useRef(null);
  const timersRef = useRef([]);
  const isMobile = useIsMobile(680);

  // 0 = only deck visible, 1..3 = cards dealt and flipped one by one
  const [dealtCount, setDealtCount] = useState(0);
  const [flippedMap, setFlippedMap] = useState({});
  const [hasTriggeredScroll, setHasTriggeredScroll] = useState(false);

  const orderedMembers = members.slice(0, 3);

  const clearTimers = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  };

  const runDealSequence = () => {
    clearTimers();
    setDealtCount(0);
    setFlippedMap({});

    const total = orderedMembers.length;
    for (let i = 0; i < total; i++) {
      const dealDelay = 200 + i * 620;
      const flipDelay = dealDelay + 240;

      const dealId = window.setTimeout(() => {
        setDealtCount(i + 1);
      }, dealDelay);

      const flipId = window.setTimeout(() => {
        setFlippedMap((prev) => ({ ...prev, [i]: true }));
      }, flipDelay);

      timersRef.current.push(dealId, flipId);
    }
  };

  useEffect(() => {
    const node = sectionRef.current;
    if (!node || hasTriggeredScroll) return;

    if (typeof IntersectionObserver === 'undefined') {
      setHasTriggeredScroll(true);
      runDealSequence();
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const hit = entries.some((entry) => entry.isIntersecting);
        if (hit) {
          setHasTriggeredScroll(true);
          observer.disconnect();
          runDealSequence();
        }
      },
      {
        threshold: 0.25,
        rootMargin: '0px 0px -30px 0px',
      }
    );

    observer.observe(node);
    return () => {
      observer.disconnect();
      clearTimers();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hasTriggeredScroll, orderedMembers.length]);

  useEffect(() => {
    return () => clearTimers();
  }, []);

  const toggleCardFlip = (idx) => {
    setFlippedMap((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  // Single click/tap on deck deals all 3 cards one by one (or replays when already dealt)
  const handleDeckClick = () => {
    setHasTriggeredScroll(true);
    runDealSequence();
  };

  return (
    <div
      ref={sectionRef}
      className={`team-deck-wrapper ${isMobile ? 'is-mobile-flow' : 'is-desktop-flow'}`}
    >
      {/* Revealed Cards (Above Deck on Desktop, Below Deck on Mobile) */}
      <div className="revealed-cards-row" aria-live="polite">
        {orderedMembers.map((person, idx) => {
          const isDealt = idx < dealtCount;
          const isFlipped = Boolean(flippedMap[idx]);

          return (
            <div
              key={person.id ?? person.name ?? idx}
              className={`playing-card-slot ${isDealt ? 'is-dealt' : 'is-in-deck'} ${
                isFlipped ? 'is-flipped' : ''
              }`}
              onClick={() => isDealt && toggleCardFlip(idx)}
              role="button"
              tabIndex={isDealt ? 0 : -1}
              onKeyDown={(e) => {
                if (!isDealt) return;
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  toggleCardFlip(idx);
                }
              }}
              aria-label={
                isDealt
                  ? `${person.name}, ${person.designation}. Click to flip card.`
                  : `Card ${idx + 1} waiting in deck`
              }
            >
              <div className="playing-card-inner">
                {/* Back Face: Burgundy Card with csea-burgundy.png */}
                <div className="playing-card-face playing-card-back">
                  <div className="card-back-frame">
                    <img
                      src={logoSrc}
                      alt="CSEA Logo"
                      className="csea-deck-logo"
                      loading="lazy"
                    />
                    <span className="card-back-label">CSEA · CEG</span>
                  </div>
                </div>

                {/* Front Face: Grand Vintage Rosy Vignette & Member Details */}
                <div className="playing-card-face playing-card-front">
                  <div className="vintage-card-mat">
                    <span className="corner-flourish corner-tl" aria-hidden="true" />
                    <span className="corner-flourish corner-tr" aria-hidden="true" />
                    <span className="corner-flourish corner-bl" aria-hidden="true" />
                    <span className="corner-flourish corner-br" aria-hidden="true" />

                    <div className="card-portrait-wrap">
                      <img
                        src={person.imgUrl}
                        alt={person.name}
                        className="card-portrait-img"
                        loading="lazy"
                      />
                    </div>

                    <div className="vintage-divider" aria-hidden="true">
                      <span>✦</span>
                    </div>

                    <div className="card-member-meta">
                      <span className="card-role-badge">{person.designation}</span>
                      <h3 className="card-member-name">{person.name}</h3>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Burgundy Card Deck */}
      <div className="deck-bottom-dock">
        <button
          type="button"
          className="burgundy-card-deck"
          onClick={handleDeckClick}
          aria-label="Tap to deal all three CSEA team cards one by one"
        >
          <span className="deck-layer deck-layer-3" aria-hidden="true" />
          <span className="deck-layer deck-layer-2" aria-hidden="true" />
          <span className="deck-top-card">
            <span className="deck-inner-border">
              <img
                src={logoSrc}
                alt="CSEA Burgundy Deck Logo"
                className="deck-logo-img"
                loading="lazy"
              />
              <span className="card-back-label">CSEA · CEG</span>
              <span className="deck-caption">
                {dealtCount > 0 && dealtCount < orderedMembers.length
                  ? `Dealing ${dealtCount} / ${orderedMembers.length}`
                  : dealtCount === orderedMembers.length
                  ? 'Tap to Deal Again'
                  : 'Tap to Deal'}
              </span>
            </span>
          </span>
        </button>
        {/*
        <p className="deck-helper-text">
          {isMobile
            ? 'Tap the deck once to deal all 3 cards downward · Tap a card to flip'
            : 'Scroll or tap the deck to deal HOD, President & Treasurer · Tap a card to flip'}
        </p>
        */}
      </div>
    </div>
  );
}