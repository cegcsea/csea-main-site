import { useEffect, useState } from 'react';
import CircularGallery from './CircularGallery.jsx';

function OfficeBearersGallery({ data }) {
  const [mobile, setMobile] = useState(() => typeof window !== 'undefined' && window.matchMedia('(max-width: 700px)').matches);
  useEffect(() => {
    const query = window.matchMedia('(max-width: 700px)');
    const update = () => setMobile(query.matches);
    update();
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);
  const items = data.map((person) => ({
    image: person.imgUrl,
    text: person.name,
    description: person.designation,
    alt: `${person.name}, ${person.designation}`,
  }));

  return <div className="office-bearers-gallery-wrap">
    <CircularGallery
      items={items}
      bend={3}
      textColor="#7B1E3A"
      borderRadius={0}
      scrollEase={0.05}
      wave={0}
      fadeEdges={0}
      shadow={1}
      itemSize={mobile ? 0.62 : 0.8}
      itemAspect={0.95}
      className="office-bearers-gallery"
    />
  </div>;
}

export default OfficeBearersGallery;
