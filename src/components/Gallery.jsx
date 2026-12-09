import { useEffect, useState } from 'react';
import { galleryYears, oldTab } from '../data/gallery.js';
import SectionTitle from './SectionTitle.jsx';
import InfiniteSpiral from './InfiniteSpiral.jsx';
import './Gallery.css';

function Gallery() {
  const initialYear = oldTab ? Math.max(0, Math.min(3, 4 - Number(oldTab))) : 0;
  const [year, setYear] = useState(initialYear);
  const [viewportWidth, setViewportWidth] = useState(() => typeof window === 'undefined' ? 1280 : window.innerWidth);

  useEffect(() => {
    const updateFromHistory = () => {
      const tab = new URLSearchParams(window.location.search).get('image_tab');
      setYear(tab ? Math.max(0, Math.min(3, 4 - Number(tab))) : 0);
    };
    window.addEventListener('popstate', updateFromHistory);
    return () => window.removeEventListener('popstate', updateFromHistory);
  }, []);

  useEffect(() => {
    const updateWidth = () => setViewportWidth(window.innerWidth);
    window.addEventListener('resize', updateWidth, { passive: true });
    return () => window.removeEventListener('resize', updateWidth);
  }, []);

  const chooseYear = (index) => {
    setYear(index);
    const url = new URL(window.location.href);
    if (index > 0) url.searchParams.set('image_tab', String(4 - index));
    else url.searchParams.delete('image_tab');
    url.hash = 'gallery';
    window.history.pushState({}, '', url);
  };

  const groups = galleryYears[year].groups;
  const spiralItems = groups.flatMap((group) => group.files.map((file, index) => ({
    id: `${group.folder}-${file}`,
    src: `/${group.folder}/${file}`,
    alt: `${group.title} photo ${index + 1}`,
    label: `${group.title}, photo ${index + 1}`,
  })));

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
      <div className="gallery-spiral-wrap">
        <InfiniteSpiral
          items={spiralItems}
          animationMode="all"
          speed={0.55}
          radius={viewportWidth <= 700 ? Math.min(210, Math.max(155, viewportWidth * 0.47)) : 255}
          cardWidth={viewportWidth <= 700 ? Math.min(138, Math.max(112, viewportWidth * 0.34)) : 150}
          cardHeight={viewportWidth <= 700 ? Math.min(138, Math.max(112, viewportWidth * 0.34)) : 150}
          verticalSpacing={viewportWidth <= 700 ? 76 : 90}
          perspective={1000}
          cardRadius={0}
          centerScale={1.2}
          edgeBlur={6}
          cardsPerTurn={7}
          pauseOnHover
          imageFit="cover"
          className="gallery-spiral"
        />
      </div>
    </section>
  );
}

export default Gallery;
