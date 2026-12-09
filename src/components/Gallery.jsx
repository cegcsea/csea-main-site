import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { galleryYears, oldTab } from '../data/gallery.js';
import SectionTitle from './SectionTitle.jsx';
import './Gallery.css';

function Gallery() {
  const initialYear = oldTab ? Math.max(0, Math.min(3, 4 - Number(oldTab))) : 0;
  const [year, setYear] = useState(initialYear);
  const [unrolled, setUnrolled] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [selectedPhoto, setSelectedPhoto] = useState(null);

  const stageRef = useRef(null);
  const trackRef = useRef(null);
  const dragRef = useRef({ active: false, startX: 0, startScrollLeft: 0, moved: false });

  useEffect(() => {
    const updateFromHistory = () => {
      const tab = new URLSearchParams(window.location.search).get('image_tab');
      setYear(tab ? Math.max(0, Math.min(3, 4 - Number(tab))) : 0);
    };
    window.addEventListener('popstate', updateFromHistory);
    return () => window.removeEventListener('popstate', updateFromHistory);
  }, []);

  const currentYearData = galleryYears[year] || galleryYears[0];
  const groups = currentYearData?.groups || [];

  const filmFrames = useMemo(
    () =>
      groups.flatMap((group) =>
        group.files.map((file, index) => ({
          id: `${group.folder}-${file}`,
          src: `/${group.folder}/${file}`,
          alt: `${group.title} photo ${index + 1}`,
          title: group.title,
          yearLabel: currentYearData.label,
          frameNumber: String(index + 1).padStart(2, '0'),
        }))
      ),
    [groups, currentYearData.label]
  );

  const triggerUnroll = useCallback(() => {
    setUnrolled(false);
    setActiveIndex(0);
    if (trackRef.current) {
      trackRef.current.scrollTo({ left: 0, behavior: 'auto' });
    }
    const raf = window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        setUnrolled(true);
      });
    });
    return () => window.cancelAnimationFrame(raf);
  }, []);

  // Trigger unroll when section enters viewport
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
      { threshold: 0.2 }
    );

    observer.observe(node);
    return () => {
      observer.disconnect();
      if (cancelFrame) cancelFrame();
    };
  }, [triggerUnroll]);

  // Step through frames one by one after the film unrolls
  useEffect(() => {
    if (!unrolled || isPaused || selectedPhoto || filmFrames.length <= 1) {
      return undefined;
    }

    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1 < filmFrames.length ? prev + 1 : 0));
    }, 1850);

    return () => window.clearInterval(timer);
  }, [unrolled, isPaused, selectedPhoto, filmFrames.length]);

  // Smoothly scroll the film strip so the active frame stays centered/in view
  useEffect(() => {
    const track = trackRef.current;
    if (!track || !unrolled) return;
    const cardEl = track.children[activeIndex];
    if (!cardEl) return;

    const targetLeft =
      cardEl.offsetLeft - track.clientWidth / 2 + cardEl.clientWidth / 2;
    track.scrollTo({
      left: Math.max(0, targetLeft),
      behavior: 'smooth',
    });
  }, [activeIndex, unrolled]);

  const chooseYear = (index) => {
    setYear(index);
    setSelectedPhoto(null);
    const url = new URL(window.location.href);
    if (index > 0) url.searchParams.set('image_tab', String(4 - index));
    else url.searchParams.delete('image_tab');
    url.hash = 'gallery';
    window.history.pushState({}, '', url);
    triggerUnroll();
  };

  const stepFrame = (delta) => {
    if (!filmFrames.length) return;
    setUnrolled(true);
    setActiveIndex(
      (prev) => (prev + delta + filmFrames.length) % filmFrames.length
    );
  };

  const handlePointerDown = (e) => {
    const track = trackRef.current;
    if (!track) return;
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

  return (
    <section id="gallery" className="section">
      <SectionTitle>Gallery</SectionTitle>

      <div className="gallery-filters">
        <div className="gallery-filter-group">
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
      </div>

      <div
        ref={stageRef}
        className={`film-roll-stage ${unrolled ? 'is-unrolled' : 'is-rolled'}`}
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
      >
        {/* Vintage Burgundy & Cream Film Canister */}
        <div className="film-canister-unit" aria-hidden="true">
          <div className="canister-spool-cap" />
          <div className="canister-body">
            <span className="canister-brand">CSEA · 35MM</span>
            <strong className="canister-year">{currentYearData.label}</strong>
            <span className="canister-count">{filmFrames.length} EXPOSURES</span>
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
                  className={`film-frame ${isCurrent ? 'is-active' : ''}`}
                  onClick={() => {
                    if (dragRef.current.moved) {
                      dragRef.current.moved = false;
                      return;
                    }
                    setActiveIndex(index);
                    setSelectedPhoto(frame);
                  }}
                >
                  <div className="film-sprocket-row film-sprocket-top" aria-hidden="true" />

                  <div className="film-frame-meta">
                    <span>FRAME {frame.frameNumber}A</span>
                    <span>{frame.title}</span>
                  </div>

                  <div className="film-photo-window">
                    <img
                      src={frame.src}
                      alt={frame.alt}
                      loading="lazy"
                      draggable={false}
                    />
                  </div>

                  <div className="film-frame-footer">
                    <span>KODAK-STYLE ARCHIVE</span>
                    <span>{frame.yearLabel}</span>
                  </div>

                  <div className="film-sprocket-row film-sprocket-bottom" aria-hidden="true" />
                </article>
              );
            })}
          </div>
        </div>
      </div>

      {/* Film Transport Controls */}
      <div className="film-controls-bar">
        <button
          type="button"
          className="film-control-btn film-control-secondary"
          onClick={() => setIsPaused((prev) => !prev)}
        >
          {isPaused ? '▶ Resume Roll' : '❚❚ Pause Roll'}
        </button>

        <div className="film-status-readout">
          <span>
            Frame {filmFrames.length ? activeIndex + 1 : 0} of {filmFrames.length}
          </span>
          {filmFrames[activeIndex] && (
            <span className="film-current-event">
              · {filmFrames[activeIndex].title} ({filmFrames[activeIndex].yearLabel})
            </span>
          )}
        </div>

        <div className="film-controls-right">
          <button
            type="button"
            className="film-control-btn"
            onClick={() => stepFrame(-1)}
            aria-label="Previous film frame"
          >
            ← Prev Frame
          </button>
          <button
            type="button"
            className="film-control-btn"
            onClick={() => stepFrame(1)}
            aria-label="Next film frame"
          >
            Next Frame →
          </button>
        </div>
      </div>

      {/* Lightbox Modal on Frame Click */}
      {selectedPhoto && (
        <div
          className="film-lightbox"
          role="dialog"
          aria-modal="true"
          aria-label={selectedPhoto.alt}
          onClick={() => setSelectedPhoto(null)}
        >
          <div
            className="film-lightbox-card"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="film-lightbox-header">
              <span>
                FRAME {selectedPhoto.frameNumber}A · {selectedPhoto.title} (
                {selectedPhoto.yearLabel})
              </span>
              <button
                type="button"
                className="film-lightbox-close"
                onClick={() => setSelectedPhoto(null)}
                aria-label="Close photo preview"
              >
                ✕
              </button>
            </div>
            <div className="film-lightbox-img-wrap">
              <img src={selectedPhoto.src} alt={selectedPhoto.alt} />
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

export default Gallery;