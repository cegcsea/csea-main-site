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
  const cardRefs = useRef([]);
  const timersRef = useRef([]);
  const isMobile = useIsMobile(680);

  // Desktop: dealtCount 0..3; Mobile: per-card dealtMap triggered on focus of each card
  const [dealtCount, setDealtCount] = useState(0);
  const [dealtMap, setDealtMap] = useState({});
  const [flippedMap, setFlippedMap] = useState({});
  const hasTriggeredRef = useRef(false);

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
      const dealDelay = 120 + i * 420;
      const flipDelay = dealDelay + 220;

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
    clearTimers();

    if (isMobile) {
      const cards = cardRefs.current.slice(0, orderedMembers.length).filter(Boolean);
      if (cards.length === 0) return undefined;

      if (typeof IntersectionObserver === 'undefined') {
        const allTrue = {};
        cards.forEach((_, i) => {
          allTrue[i] = true;
        });
        setDealtMap(allTrue);
        setFlippedMap(allTrue);
        return undefined;
      }

      const triggeredCards = new Set();
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            const idx = Number(entry.target.dataset.cardIndex);
            if (!Number.isInteger(idx) || triggeredCards.has(idx)) return;
            triggeredCards.add(idx);
            observer.unobserve(entry.target);

            setDealtMap((prev) => ({ ...prev, [idx]: true }));
            const flipId = window.setTimeout(() => {
              setFlippedMap((prev) => ({ ...prev, [idx]: true }));
            }, 220);
            timersRef.current.push(flipId);
          });
        },
        {
          threshold: 0.45,
          rootMargin: '-10% 0px -10% 0px',
        }
      );

      cards.forEach((el) => observer.observe(el));
      return () => {
        observer.disconnect();
      };
    }

    const node = sectionRef.current;
    if (!node || hasTriggeredRef.current) return undefined;

    if (typeof IntersectionObserver === 'undefined') {
      hasTriggeredRef.current = true;
      runDealSequence();
      return undefined;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const hit = entries.some((entry) => entry.isIntersecting);
        if (hit && !hasTriggeredRef.current) {
          hasTriggeredRef.current = true;
          observer.disconnect();
          runDealSequence();
        }
      },
      {
        threshold: 0.08,
        rootMargin: '0px 0px -20px 0px',
      }
    );

    observer.observe(node);
    return () => {
      observer.disconnect();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isMobile, orderedMembers.length]);

  useEffect(() => {
    return () => clearTimers();
  }, []);

  const toggleCardFlip = (idx) => {
    setFlippedMap((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  return (
    <div
      ref={sectionRef}
      className={`team-deck-wrapper ${isMobile ? 'is-mobile-flow' : 'is-desktop-flow'}`}
    >
      {/* Revealed Cards (Above Deck on Desktop, Below Deck on Mobile) */}
      <div className="revealed-cards-row" aria-live="polite">
        {orderedMembers.map((person, idx) => {
          const isDealt = isMobile ? Boolean(dealtMap[idx]) : idx < dealtCount;
          const isFlipped = Boolean(flippedMap[idx]);

          return (
            <div
              key={person.id ?? person.name ?? idx}
              ref={(el) => {
                cardRefs.current[idx] = el;
              }}
              data-card-index={idx}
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
    </div>
  );
}