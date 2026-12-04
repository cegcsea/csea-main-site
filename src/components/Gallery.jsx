import { useEffect, useState } from 'react';
import { galleryYears, oldTab } from '../data/gallery.js';
import SectionTitle from './SectionTitle.jsx';
import BounceCards from './BounceCards.jsx';
import './Gallery.css';

function Gallery() {
  const initialYear = oldTab ? Math.max(0, Math.min(3, 4 - Number(oldTab))) : 0;
  const [year, setYear] = useState(initialYear);
  const [eventFilter, setEventFilter] = useState('All');

  useEffect(() => {
    const updateFromHistory = () => {
      const tab = new URLSearchParams(window.location.search).get('image_tab');
      setYear(tab ? Math.max(0, Math.min(3, 4 - Number(tab))) : 0);
      setEventFilter('All');
    };
    window.addEventListener('popstate', updateFromHistory);
    return () => window.removeEventListener('popstate', updateFromHistory);
  }, []);

  const chooseYear = (index) => {
    setYear(index);
    setEventFilter('All');
    const url = new URL(window.location.href);
    if (index > 0) url.searchParams.set('image_tab', String(4 - index));
    else url.searchParams.delete('image_tab');
    url.hash = 'gallery';
    window.history.pushState({}, '', url);
  };

  const groups = galleryYears[year].groups;
  const eventNames = ['All', ...groups.map((group) => group.title)];
  const visibleGroups = eventFilter === 'All' ? groups : groups.filter((group) => group.title === eventFilter);

  return (
    <section id="gallery" className="section">
      <SectionTitle>Gallery</SectionTitle>
      <div className="gallery-filters">
        <div className="tabs" role="tablist" aria-label="Gallery years">
          {galleryYears.map((item, index) => (
            <button
              role="tab"
              aria-selected={year === index}
              className={year === index ? 'selected' : ''}
              key={item.label}
              onClick={() => chooseYear(index)}
            >
              {item.label}
            </button>
          ))}
        </div>
        <div className="tabs tabs--events" role="tablist" aria-label="Gallery events">
          {eventNames.map((name) => (
            <button
              role="tab"
              aria-selected={eventFilter === name}
              className={eventFilter === name ? 'selected' : ''}
              key={name}
              onClick={() => setEventFilter(name)}
            >
              {name}
            </button>
          ))}
        </div>
      </div>
      {visibleGroups.map((group) => (
        <section className="gallery-group" key={`${year}-${group.title}`}>
          <h3 className="gallery-heading">{group.title}</h3>
          <div className="gallery-bounce-wrap">
            <BounceCards
              images={group.files.map((file, index) => ({
                src: `/${group.folder}/${file}`,
                alt: `${group.title} event photo ${index + 1}`
              }))}
              containerWidth={500}
              containerHeight={320}
              cardSize={200}
              spread={85}
              rotation={10}
              arc={0}
              pushDistance={160}
              hoverScale={1.06}
              bounciness={0.6}
              animationDelay={0.2}
              animationStagger={0.06}
              borderWidth={5}
              borderColor="#7B1E3A"
              radius={25}
              shadow
              enableHover
            />
          </div>
        </section>
      ))}
    </section>
  );
}

export default Gallery;
