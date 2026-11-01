import { useState } from 'react';
import People from './People.jsx';
import './PeopleCarousel.css';
function PeopleCarousel({ data, linked = false }) {
  const [start, setStart] = useState(0);
  const visible = Array.from({ length: Math.min(3, data.length) }, (_, offset) => data[(start + offset) % data.length]);
  const previous = () => setStart((index) => (index - 1 + data.length) % data.length);
  const next = () => setStart((index) => (index + 1) % data.length);
  return <div className="people-carousel" aria-label={linked ? 'Office Bearers' : 'Team'}>
    <button className="carousel-control" onClick={previous} aria-label="Previous people">←</button>
    <People data={visible} linked={linked} />
    <button className="carousel-control" onClick={next} aria-label="Next people">→</button>
  </div>;
}
export default PeopleCarousel;
