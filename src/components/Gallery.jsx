import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { galleryYears, oldTab } from '../data/gallery.js';
import FilmRoll from './FilmRoll.jsx';
import SectionTitle from './SectionTitle.jsx';
import './Gallery.css';

const slugify = (value) =>
  value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');

const resolveYearIndex = (tabParam) => {
  if (!tabParam || !galleryYears.length) return 0;
  const maxIndex = galleryYears.length - 1;
  return Math.max(0, Math.min(maxIndex, galleryYears.length - Number(tabParam)));
};

const supportsHover = () =>
  typeof window !== 'undefined' &&
  window.matchMedia?.('(hover: hover) and (pointer: fine)').matches;

function Gallery() {
  const [year, setYear] = useState(() => resolveYearIndex(oldTab));
  const [hoveredRollId, setHoveredRollId] = useState(null);
  const [focusedRollId, setFocusedRollId] = useState(null);
  const [canHover, setCanHover] = useState(() => supportsHover());
  const rollsListRef = useRef(null);

  useEffect(() => {
    const updateFromHistory = () => {
      const tab = new URLSearchParams(window.location.search).get('image_tab');
      setYear(resolveYearIndex(tab));
    };
    window.addEventListener('popstate', updateFromHistory);
    return () => window.removeEventListener('popstate', updateFromHistory);
  }, []);

  useEffect(() => {
    const mq = window.matchMedia?.('(hover: hover) and (pointer: fine)');
    if (!mq) return undefined;
    const onChange = () => setCanHover(mq.matches);
    mq.addEventListener?.('change', onChange);
    return () => mq.removeEventListener?.('change', onChange);
  }, []);

  const currentYearData = galleryYears[year] || galleryYears[0];

  const validEvents = useMemo(
    () =>
      (currentYearData?.events || []).filter(
        (event) => Array.isArray(event.images) && event.images.length > 0
      ),
    [currentYearData]
  );

  // On mobile/touch (no hover), track the single roll closest to viewport center
  const updateFocusedRoll = useCallback(() => {
    if (canHover) return;
    const container = rollsListRef.current;
    if (!container) return;

    const sections = Array.from(container.querySelectorAll('[data-roll-id]'));
    if (!sections.length) {
      setFocusedRollId(null);
      return;
    }

    const viewportCenter = window.innerHeight / 2;
    let bestId = null;
    let bestDist = Infinity;

    sections.forEach((el) => {
      const rect = el.getBoundingClientRect();
      if (rect.bottom <= 0 || rect.top >= window.innerHeight) return;
      const elCenter = rect.top + rect.height / 2;
      const dist = Math.abs(elCenter - viewportCenter);
      if (dist < bestDist) {
        bestDist = dist;
        bestId = el.getAttribute('data-roll-id');
      }
    });

    setFocusedRollId(bestId);
  }, [canHover]);

  useEffect(() => {
    if (canHover) {
      setFocusedRollId(null);
      return undefined;
    }

    let rafId = 0;
    const handleScrollOrResize = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = 0;
        updateFocusedRoll();
      });
    };

    updateFocusedRoll();
    window.addEventListener('scroll', handleScrollOrResize, { passive: true });
    window.addEventListener('resize', handleScrollOrResize, { passive: true });
    return () => {
      window.removeEventListener('scroll', handleScrollOrResize);
      window.removeEventListener('resize', handleScrollOrResize);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [canHover, updateFocusedRoll, validEvents]);

  const handleHoverChange = useCallback((rollId, isHovered) => {
    setHoveredRollId((prev) => {
      if (isHovered) return rollId;
      return prev === rollId ? null : prev;
    });
  }, []);

  const handleFocusRoll = useCallback(
    (rollId) => {
      if (!canHover) {
        setFocusedRollId(rollId);
      }
    },
    [canHover]
  );

  const chooseYear = (index) => {
    setYear(index);
    setHoveredRollId(null);
    setFocusedRollId(null);
    const url = new URL(window.location.href);
    if (index > 0) url.searchParams.set('image_tab', String(galleryYears.length - index));
    else url.searchParams.delete('image_tab');
    url.hash = 'gallery';
    window.history.pushState({}, '', url);
  };

  const jumpToEvent = (eventId) => {
    const el = document.getElementById(eventId);
    if (!el) return;
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    el.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
  };

  const activeAutoRollId = canHover ? hoveredRollId : focusedRollId;

  return (
    <section id="gallery" className="section">
      <SectionTitle>Gallery</SectionTitle>

      <div className="gallery-filters">
        <div className="gallery-filter-group gallery-year-desktop">
          <div className="tabs" role="group" aria-label="Filter by academic year">
            {galleryYears.map((item, index) => (
              <button
                type="button"
                aria-pressed={year === index}
                className={year === index ? 'selected' : ''}
                key={item.label}
                onClick={() => chooseYear(index)}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        <div className="gallery-year-mobile" role="group" aria-label="Select academic year">
          <span className="gallery-year-mobile-label">Academic Year</span>
          <div className="gallery-year-stepper">
            <button
              type="button"
              className="gallery-year-step-btn"
              onClick={() => chooseYear(Math.max(0, year - 1))}
              disabled={year <= 0}
              aria-label="Newer academic year"
            >
              ‹
            </button>
            <span className="gallery-year-current" aria-live="polite">
              {currentYearData?.label}
            </span>
            <button
              type="button"
              className="gallery-year-step-btn"
              onClick={() => chooseYear(Math.min(galleryYears.length - 1, year + 1))}
              disabled={year >= galleryYears.length - 1}
              aria-label="Older academic year"
            >
              ›
            </button>
          </div>
        </div>

        {validEvents.length > 1 && (
          <nav className="gallery-event-pills" aria-label="Jump to event film roll">
            {validEvents.map((event) => {
              const eventId = `film-roll-${slugify(currentYearData.label)}-${slugify(event.title)}`;
              return (
                <button
                  key={event.title}
                  type="button"
                  className="gallery-event-pill"
                  onClick={() => jumpToEvent(eventId)}
                >
                  {event.title}
                </button>
              );
            })}
          </nav>
        )}
      </div>

      {validEvents.length > 0 ? (
        <div className="film-rolls-list" ref={rollsListRef}>
          {validEvents.map((event, index) => {
            const eventId = `film-roll-${slugify(currentYearData.label)}-${slugify(event.title)}`;
            return (
              <FilmRoll
                key={`${currentYearData.label}-${event.title}`}
                id={eventId}
                title={event.title}
                yearLabel={currentYearData.label}
                images={event.images}
                reversed={index % 2 === 1}
                isAutoSliding={activeAutoRollId === eventId}
                onHoverChange={handleHoverChange}
                onFocusRoll={handleFocusRoll}
              />
            );
          })}
        </div>
      ) : (
        <p className="gallery-empty-state">
          No gallery photos available for {currentYearData?.label} yet.
        </p>
      )}
    </section>
  );
}

export default Gallery;
