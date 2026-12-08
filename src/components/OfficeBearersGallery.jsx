import CircularGallery from './CircularGallery.jsx';

function OfficeBearersGallery({ data }) {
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
      itemSize={0.8}
      itemAspect={0.95}
      className="office-bearers-gallery"
    />
  </div>;
}

export default OfficeBearersGallery;
