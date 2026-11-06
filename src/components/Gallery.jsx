import { useEffect, useState } from 'react';
import { galleryYears, oldTab } from '../data/gallery.js';
import SectionTitle from './SectionTitle.jsx';
import './Gallery.css';
function Gallery() {
  const initialYear = oldTab ? Math.max(0, Math.min(3, 4 - Number(oldTab))) : 0;
  const [year, setYear] = useState(initialYear);
  useEffect(() => {
    const updateFromHistory = () => {
      const tab = new URLSearchParams(window.location.search).get('image_tab');
      setYear(tab ? Math.max(0, Math.min(3, 4 - Number(tab))) : 0);
    };
    window.addEventListener('popstate', updateFromHistory);
    return () => window.removeEventListener('popstate', updateFromHistory);
  }, []);
  const chooseYear = (index) => {
    setYear(index);
    const url = new URL(window.location.href);
    if (index > 0) url.searchParams.set('image_tab', String(4 - index));
    else url.searchParams.delete('image_tab');
    url.hash = 'gallery';
    window.history.pushState({}, '', url);
  };
  return <section id="gallery" className="section"><SectionTitle>Gallery</SectionTitle>
    <div className="tabs" role="tablist" aria-label="Gallery years">{galleryYears.map((item, index) => <button role="tab" aria-selected={year === index} className={year === index ? 'selected' : ''} key={item.label} onClick={() => chooseYear(index)}>{item.label}</button>)}</div>
    {galleryYears[year].groups.map((group) => <section className="gallery-group" key={group.title}><h3 className="gallery-heading">{group.title}</h3><div className="grid gallery">{group.files.map((file, index) => <img className={index === 0 ? 'wide' : ''} key={file} src={`/${group.folder}/${file}`} alt={`${group.title} event photo ${index + 1}`} loading="lazy" decoding="async" fetchPriority="low" />)}</div></section>)}
  </section>;
}
export default Gallery;
