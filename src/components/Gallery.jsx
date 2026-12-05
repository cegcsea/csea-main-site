import { useEffect, useState } from 'react';
import { galleryYears, oldTab } from '../data/gallery.js';
import SectionTitle from './SectionTitle.jsx';
import InfiniteSpiral from './InfiniteSpiral.jsx';
import './Gallery.css';

function Gallery() {
  const initialYear = oldTab ? Math.max(0, Math.min(3, 4 - Number(oldTab))) : 0;
  const [year, setYear] = useState(initialYear);
  const [eventFilter, setEventFilter] = useState('All Events');

  useEffect(() => {
    const updateFromHistory = () => {
      const tab = new URLSearchParams(window.location.search).get('image_tab');
      setYear(tab ? Math.max(0, Math.min(3, 4 - Number(tab))) : 0);
      setEventFilter('All Events');
    };
    window.addEventListener('popstate', updateFromHistory);
    return () => window.removeEventListener('popstate', updateFromHistory);
  }, []);

  const chooseYear = (index) => {
    setYear(index);
    setEventFilter('All Events');
    const url = new URL(window.location.href);
    if (index > 0) url.searchParams.set('image_tab', String(4 - index));
    else url.searchParams.delete('image_tab');
    url.hash = 'gallery';
    window.history.pushState({}, '', url);
  };

  const groups = galleryYears[year].groups;
  const eventNames = ['All Events', ...groups.map((group) => group.title)];
  const visibleGroups = eventFilter === 'All Events' ? groups : groups.filter((group) => group.title === eventFilter);
  const spiralItems = visibleGroups.flatMap((group) => group.files.map((file, index) => ({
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
          <span className="gallery-filter-label">Academic year</span>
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
        <div className="gallery-filter-group">
          <span className="gallery-filter-label">Event</span>
          <div className="tabs tabs--events" role="group" aria-label="Filter by event">
            {eventNames.map((name) => (
              <button
                type="button"
                aria-pressed={eventFilter === name}
                className={eventFilter === name ? 'selected' : ''}
                key={name}
                onClick={() => setEventFilter(name)}
              >
                {name}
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
          radius={255}
          cardWidth={150}
          cardHeight={150}
          verticalSpacing={90}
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
