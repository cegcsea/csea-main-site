import RotatingText from './RotatingText.jsx';
import './SectionTitle.css';

function SectionTitle({ children }) {
  const title = typeof children === 'string' ? children : String(children ?? '');
  const rotations = [title];

  return <h2 className="section-title">
    <RotatingText
      texts={rotations}
      highlight
      highlightColor="#7B1E3A"
      staggerFrom="last"
      staggerDuration={0.025}
      splitLevelClassName="text-rotate-overflow"
      rotationInterval={2000}
      mainClassName="section-title__rotator"
      elementLevelClassName="section-title__letter"
    />
  </h2>;
}

export default SectionTitle;
