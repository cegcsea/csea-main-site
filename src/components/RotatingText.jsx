import { useEffect, useState } from 'react';
import './RotatingText.css';

function RotatingText({
  texts = [],
  rotationInterval = 2000,
  staggerDuration = 0.025,
  mainClassName = '',
  splitLevelClassName = '',
  elementLevelClassName = '',
  highlight = false,
  highlightColor = '#7B1E3A',
}) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [entering, setEntering] = useState(true);
  const [cycle, setCycle] = useState(0);
  const activeText = texts[currentIndex] ?? '';

  useEffect(() => {
    const timer = window.setInterval(() => {
      setEntering(false);
      window.setTimeout(() => {
        if (texts.length > 1) setCurrentIndex((index) => (index + 1) % texts.length);
        setCycle((value) => value + 1);
        setEntering(true);
      }, 280);
    }, rotationInterval);
    return () => window.clearInterval(timer);
  }, [rotationInterval, texts.length]);

  return <span
    className={`rotating-text ${highlight ? 'rotating-text--highlight' : ''} ${mainClassName}`.trim()}
    style={highlight ? { '--rotating-highlight': highlightColor } : undefined}
    aria-label={texts.join(', ')}
  >
    <span key={cycle} className={`rotating-text__word ${splitLevelClassName} ${entering ? 'is-entering' : 'is-leaving'}`.trim()}>
      {Array.from(activeText).map((letter, index) => <span
        className={`rotating-text__letter ${elementLevelClassName}`.trim()}
        style={{ '--letter-delay': `${(activeText.length - index - 1) * staggerDuration}s` }}
        aria-hidden="true"
        key={`${currentIndex}-${index}`}
      >{letter === ' ' ? '\u00a0' : letter}</span>)}
    </span>
  </span>;
}

export default RotatingText;
