import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import './Shuffle.css';

const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';

function Shuffle({ text, className = '', duration = 0.35, stagger = 0.03, triggerOnHover = true, respectReducedMotion = true, color }) {
  const rootRef = useRef(null);
  const timelineRef = useRef(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return undefined;
    const prefersReduced = respectReducedMotion && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const chars = Array.from(root.querySelectorAll('.shuffle-char'));
    let cancelled = false;
    let startFrame = 0;

    const play = () => {
      if (prefersReduced || timelineRef.current?.isActive()) return;
      const tl = gsap.timeline({ onComplete: () => {
        chars.forEach((char) => char.classList.remove('is-shuffling'));
        timelineRef.current = null;
      } });
      chars.forEach((char, index) => {
        const original = char.dataset.original;
        const reel = char.querySelector('.shuffle-reel');
        const face = char.querySelector('.shuffle-face');
        if (original === ' ') return;
        const interim = GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
        face.textContent = original;
        char.classList.add('is-shuffling');
        reel.innerHTML = '';
        [original, interim, original].forEach((glyph) => {
          const cell = document.createElement('span');
          cell.className = 'shuffle-glyph';
          cell.textContent = glyph;
          reel.appendChild(cell);
        });
        gsap.set(reel, { xPercent: -66.667 });
        const evenCount = Math.floor(chars.length / 2);
        const evenStart = evenCount ? (duration + Math.max(0, evenCount - 1) * stagger) * 0.7 : 0;
        const delay = index % 2 === 1 ? Math.floor(index / 2) * stagger : evenStart + Math.floor(index / 2) * stagger;
        tl.to(reel, { xPercent: 0, duration, ease: 'power3.out' }, delay);
      });
      timelineRef.current = tl;
    };

    const onEnter = () => { if (triggerOnHover) play(); };
    const onFocus = () => { if (triggerOnHover) play(); };
    root.addEventListener('mouseenter', onEnter);
    root.addEventListener('focusin', onFocus);
    const start = () => {
      if (!cancelled) startFrame = requestAnimationFrame(play);
    };
    if (document.fonts?.ready) document.fonts.ready.then(start);
    else start();
    return () => {
      cancelled = true;
      cancelAnimationFrame(startFrame);
      root.removeEventListener('mouseenter', onEnter);
      root.removeEventListener('focusin', onFocus);
      timelineRef.current?.kill();
      timelineRef.current = null;
    };
  }, [text, duration, stagger, triggerOnHover, respectReducedMotion]);

  return <span ref={rootRef} className={`shuffle-parent ${className}`} style={color ? { color } : undefined} aria-label={text}>
    {text.split(/\s+/).filter(Boolean).map((word, wordIndex) => <span className="shuffle-word-group" key={`${wordIndex}-${word}`}>
      {wordIndex > 0 && <span className="shuffle-word-space" aria-hidden="true">&nbsp;</span>}
      <span className="shuffle-word">
        {Array.from(word).map((char, index) => <span className="shuffle-char" data-original={char} aria-hidden="true" key={`${wordIndex}-${index}-${char}`}>
          <><span className="shuffle-reel"><span className="shuffle-glyph">{char}</span><span className="shuffle-glyph">{char}</span><span className="shuffle-glyph">{char}</span></span><span className="shuffle-face">{char}</span></>
        </span>)}
      </span>
    </span>)}
  </span>;
}

export default Shuffle;
