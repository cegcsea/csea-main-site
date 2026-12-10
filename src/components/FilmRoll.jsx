import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

const prefersReducedMotion = () =>
  typeof window !== 'undefined' &&
  window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

function FilmRoll({
  id,
  title,
  yearLabel,
  images,
  reversed = false,
  isAutoSliding = false,
  onHoverChange,
  onFocusRoll,
}) {
  const [unrolled, setUnrolled] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isDragging, setIsDragging] = useState(false);

  const stageRef = useRef(null);
  const trackRef = useRef(null);
  const dragRef = useRef({ active: false, startX: 0, startScrollLeft: 0, moved: false });

  const filmFrames = useMemo(
    () =>
      (images || []).map((item, index) => {
        const src = typeof item === 'string' ? item : item.src;
        const alt =
          typeof item === 'string'
            ? `${title} (${yearLabel}) photo ${index + 1}`
            : item.alt || `${title} (${yearLabel}) photo ${index + 1}`;
        return {
          id: `${yearLabel}-${title}-${src}-${index}`,
          src,
          alt,
          title,
          yearLabel,
          frameNumber: String(index + 1).padStart(2, '0'),
        };
      }),
    [images, title, yearLabel]
  );

  const triggerUnroll = useCallback(() => {
    setUnrolled(false);
    setActiveIndex(0);
    if (trackRef.current) {
      trackRef.current.scrollTo({ left: 0, behavior: 'auto' });
    }
    let raf2 = 0;
    const raf1 = window.requestAnimationFrame(() => {
      raf2 = window.requestAnimationFrame(() => {
        setUnrolled(true);
      });
    });
    return () => {
      window.cancelAnimationFrame(raf1);
      window.cancelAnimationFrame(raf2);
    };
  }, []);

  // Unroll when this roll enters the viewport or its year/title changes
  useEffect(() => {
    const node = stageRef.current;
    if (!node) return undefined;

    if (typeof IntersectionObserver === 'undefined') {
      return triggerUnroll();
    }

    let cancelFrame = null;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          cancelFrame = triggerUnroll();
          observer.disconnect();
        }
      },
      { threshold: 0.15 }
    );

    observer.observe(node);
    return () => {
      observer.disconnect();
      if (cancelFrame) cancelFrame();
    };
  }, [triggerUnroll, yearLabel, title]);

  // Auto-slide every 2 seconds when this roll is the single active focus/hover roll
  useEffect(() => {
    if (
      !unrolled ||
      !isAutoSliding ||
      isDragging ||
      filmFrames.length <= 1 ||
      prefersReducedMotion()
    ) {
      return undefined;
    }

    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1 < filmFrames.length ? prev + 1 : 0));
    }, 2000);

    return () => window.clearInterval(timer);
  }, [unrolled, isAutoSliding, isDragging, filmFrames.length]);

  // Smoothly scroll horizontally when the user steps to a frame
  useEffect(() => {
    const track = trackRef.current;
    if (!track || !unrolled) return;
    const cardEl = track.children[activeIndex];
    if (!cardEl) return;

    const targetLeft =
      cardEl.offsetLeft - track.clientWidth / 2 + cardEl.clientWidth / 2;
    track.scrollTo({
      left: Math.max(0, targetLeft),
      behavior: prefersReducedMotion() ? 'auto' : 'smooth',
    });
  }, [activeIndex, unrolled]);

  const stepFrame = (delta) => {
    if (!filmFrames.length) return;
    setUnrolled(true);
    setActiveIndex(
      (prev) => (prev + delta + filmFrames.length) % filmFrames.length
    );
  };

  const handlePointerDown = (e) => {
    onFocusRoll?.(id);
    const track = trackRef.current;
    if (!track) return;
    setIsDragging(true);
    dragRef.current = {
      active: true,
      startX: e.clientX,
      startScrollLeft: track.scrollLeft,
      moved: false,
    };
  };

  const handlePointerMove = (e) => {
    if (!dragRef.current.active || !trackRef.current) return;
    const dx = e.clientX - dragRef.current.startX;
    if (Math.abs(dx) > 5) dragRef.current.moved = true;
    trackRef.current.scrollLeft = dragRef.current.startScrollLeft - dx;
  };

  const handlePointerUp = () => {
    if (!dragRef.current.active || !trackRef.current) return;
    dragRef.current.active = false;
    setIsDragging(false);

    const track = trackRef.current;
    const cards = Array.from(track.children);
    if (!cards.length) return;

    const center = track.scrollLeft + track.clientWidth / 2;
    let closestIdx = 0;
    let bestDist = Infinity;
    cards.forEach((el, idx) => {
      const cardCenter = el.offsetLeft + el.clientWidth / 2;
      const dist = Math.abs(cardCenter - center);
      if (dist < bestDist) {
        bestDist = dist;
        closestIdx = idx;
      }
    });
    setActiveIndex(closestIdx);
  };

  if (!filmFrames.length) return null;

  return (
    <section
      id={id}
      data-roll-id={id}
      className={`film-roll-section ${reversed ? 'is-reversed' : ''}`}
      aria-roledescription="carousel"
      aria-label={`${title} (${yearLabel}) film roll`}
      onMouseEnter={() => onHoverChange?.(id, true)}
      onMouseLeave={() => onHoverChange?.(id, false)}
    >
      <div className="film-roll-header">
        <h3 className="film-roll-title">{title}</h3>
        <div className="film-header-arrows">
          <button
            type="button"
            className="film-arrow-btn"
            onClick={() => stepFrame(-1)}
            aria-label={`Previous ${title} photo`}
          >
            ←
          </button>
          <button
            type="button"
            className="film-arrow-btn"
            onClick={() => stepFrame(1)}
            aria-label={`Next ${title} photo`}
          >
            →
          </button>
        </div>
      </div>

      <div
        ref={stageRef}
        className={`film-roll-stage ${unrolled ? 'is-unrolled' : 'is-rolled'}`}
      >
        {/* Vintage Burgundy & Cream Film Canister */}
        <div className="film-canister-unit" aria-hidden="true">
          <div className="canister-spool-cap" />
          <div className="canister-body">
            <strong className="canister-event-name">{title}</strong>
            <span className="canister-year">{yearLabel}</span>
            <span className="canister-count">{filmFrames.length} EXP</span>
          </div>
          <div className="canister-spool-cap canister-spool-bottom" />
          <div className="film-leader-tongue" />
        </div>

        {/* Unrolling Film Strip */}
        <div className="film-strip-viewport">
          <div
            ref={trackRef}
            className="film-strip-track"
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
          >
            {filmFrames.map((frame, index) => {
              const isCurrent = index === activeIndex;
              return (
                <article
                  key={frame.id}
                  role="group"
                  aria-roledescription="slide"
                  aria-label={`${index + 1} of ${filmFrames.length}: ${frame.title}`}
                  tabIndex={0}
                  className={`film-frame ${isCurrent ? 'is-active' : ''}`}
                  onClick={() => {
                    if (dragRef.current.moved) {
                      dragRef.current.moved = false;
                      return;
                    }
                    setActiveIndex(index);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setActiveIndex(index);
                    }
                  }}
                >
                  <div className="film-sprocket-row film-sprocket-top" aria-hidden="true" />

                  <div className="film-photo-window">
                    <img
                      src={frame.src}
                      alt={frame.alt}
                      loading="lazy"
                      draggable={false}
                    />
                  </div>

                  <div className="film-sprocket-row film-sprocket-bottom" aria-hidden="true" />
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

export default FilmRoll;
