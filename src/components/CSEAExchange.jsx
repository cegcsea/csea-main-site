import { useEffect, useMemo, useRef, useState } from 'react';
import { categories, officeBearers } from './officeBearers';
import './CSEAExchange.css';

const STEP = (Math.PI * 2) / categories.length;
const mod = (n, m) => ((n % m) + m) % m;

function ProfileCard({ person, onOpen }) {
  return (
    <button className="csea-profile" type="button" onClick={() => onOpen(person)} aria-label={`View ${person.name}, ${person.designation}`}>
      <span className="csea-profile-photo-wrap">
        <img className="csea-profile-photo" src={person.image} alt={`${person.name}, ${person.designation}`} loading="lazy" />
        <span className="csea-photo-index">CSEA · {String(person.id).slice(-2).toUpperCase()}</span>
      </span>
      <span className="csea-profile-copy">
        <span className="csea-profile-name">{person.name}</span>
        <span className="csea-profile-role">{person.designation}</span>
      </span>
    </button>
  );
}

function ProfileLoop({ people, direction = 'left', onOpen, row = 1 }) {
  if (!people.length) return null;
  // Duplicate the sequence only for the visual loop; React keys remain unique.
  const repeated = [...people, ...people];
  return (
    <div className={`csea-marquee csea-marquee-${direction}`} onMouseEnter={e => e.currentTarget.classList.add('is-paused')} onMouseLeave={e => e.currentTarget.classList.remove('is-paused')}>
      <div className="csea-marquee-track">
        {repeated.map((person, index) => (
          <ProfileCard key={`${row}-${person.id}-${index}`} person={person} onOpen={onOpen} />
        ))}
      </div>
    </div>
  );
}

function Telephone({ activeIndex, onSelect, onReset }) {
  const [rotation, setRotation] = useState(0);
  const drag = useRef(null);
  const ringRef = useRef(null);
  const normalized = activeIndex < 0 ? -1 : activeIndex;

  useEffect(() => {
    const target = normalized < 0 ? 0 : -normalized * STEP;
    setRotation(target);
  }, [normalized]);

  const angleAt = (event) => {
    const rect = ringRef.current.getBoundingClientRect();
    return Math.atan2(event.clientY - (rect.top + rect.height / 2), event.clientX - (rect.left + rect.width / 2));
  };
  const pointerDown = (event) => {
    if (event.target.closest('button')) return;
    drag.current = { pointerId: event.pointerId, start: angleAt(event), rotation };
    event.currentTarget.setPointerCapture(event.pointerId);
  };
  const pointerMove = (event) => {
    if (!drag.current || drag.current.pointerId !== event.pointerId) return;
    const delta = angleAt(event) - drag.current.start;
    setRotation(drag.current.rotation + delta);
  };
  const pointerUp = (event) => {
    if (!drag.current) return;
    const moved = rotation - drag.current.rotation;
    const snapped = Math.round(-rotation / STEP);
    drag.current = null;
    const index = mod(snapped, categories.length);
    if (Math.abs(moved) > STEP * 0.22) onSelect(index);
    else setRotation(normalized < 0 ? 0 : -normalized * STEP);
  };
  const choose = (index) => onSelect(index);
  const current = normalized < 0 ? 'CSEA EXCHANGE' : categories[normalized];

  return (
    <div className="csea-phone-area">
      <div className="csea-phone" aria-label="Vintage rotary telephone category selector">
        <div className="csea-phone-shadow" />
        <div className="csea-handset">
          <span className="csea-handset-end left" /><span className="csea-handset-curve" /><span className="csea-handset-end right" />
        </div>
        <div className="csea-phone-topline">CSEA · OFFICE BEARERS DIRECTORY</div>
        <div className="csea-dial-housing">
          <div className="csea-dial-center-label"><span>{current}</span><small>{normalized < 0 ? 'ROTATE TO EXPLORE' : 'SELECTED DEPARTMENT'}</small></div>
          <div
            className="csea-dial-ring"
            ref={ringRef}
            style={{ transform: `rotate(${rotation}rad)` }}
            onPointerDown={pointerDown}
            onPointerMove={pointerMove}
            onPointerUp={pointerUp}
            onPointerCancel={pointerUp}
            role="group"
            aria-label="Rotate or select a CSEA category"
          >
            {categories.map((category, index) => {
              const angle = index * STEP - Math.PI / 2;
              const radius = 43;
              const x = 50 + Math.cos(angle) * radius;
              const y = 50 + Math.sin(angle) * radius;
              return (
                <button
                  type="button"
                  key={category}
                  className={`csea-dial-category ${normalized === index ? 'is-active' : ''}`}
                  style={{ left: `${x}%`, top: `${y}%`, transform: `translate(-50%, -50%) rotate(${-rotation}rad)` }}
                  onClick={() => choose(index)}
                  aria-pressed={normalized === index}
                >{category}</button>
              );
            })}
          </div>
          <span className="csea-dial-indicator" aria-hidden="true" />
          <span className="csea-dial-screw screw-a" /><span className="csea-dial-screw screw-b" />
        </div>
        <div className="csea-phone-brand">CSEA EXCHANGE <span>✳</span></div>
        <div className="csea-speaker-holes" aria-hidden="true">{Array.from({ length: 15 }, (_, i) => <i key={i} />)}</div>
        <div className="csea-phone-foot foot-left" /><div className="csea-phone-foot foot-right" />
        <svg className="csea-cord" viewBox="0 0 100 140" aria-hidden="true"><path d="M8 0 C8 18 92 18 92 36 S8 54 8 72 S92 90 92 108 S40 126 40 140" /></svg>
      </div>
      <div className="csea-phone-controls">
        <button type="button" className="csea-step" onClick={() => onSelect(mod((normalized < 0 ? 0 : normalized) - 1, categories.length))} aria-label="Previous category">←</button>
        <button type="button" className="csea-reset" onClick={onReset}>ALL MEMBERS</button>
        <button type="button" className="csea-step" onClick={() => onSelect(mod((normalized < 0 ? -1 : normalized) + 1, categories.length))} aria-label="Next category">→</button>
      </div>
    </div>
  );
}

function ProfileModal({ person, onClose }) {
  useEffect(() => {
    if (!person) return;
    const onKey = event => { if (event.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => { window.removeEventListener('keydown', onKey); document.body.style.overflow = ''; };
  }, [person, onClose]);
  if (!person) return null;
  return (
    <div className="csea-modal-backdrop" role="presentation" onMouseDown={event => { if (event.target === event.currentTarget) onClose(); }}>
      <section className="csea-modal" role="dialog" aria-modal="true" aria-label={`${person.name} profile`}>
        <button className="csea-modal-close" type="button" onClick={onClose} aria-label="Close profile">×</button>
        <img src={person.image} alt={`${person.name}, ${person.designation}`} />
        <div className="csea-modal-copy"><p className="csea-kicker">CSEA EXCHANGE · {person.category}</p><h3>{person.name}</h3><p className="csea-modal-role">{person.designation}</p>{person.additionalDetails && <p>{person.additionalDetails}</p>}</div>
      </section>
    </div>
  );
}

export default function CSEAExchange({ people = officeBearers }) {
  const [activeIndex, setActiveIndex] = useState(-1);
  const [selectedPerson, setSelectedPerson] = useState(null);
  const activeCategory = activeIndex < 0 ? null : categories[activeIndex];
  const validPeople = useMemo(() => people.filter(person => person?.id && person?.name && person?.designation && person?.category && person?.image && categories.includes(person.category)), [people]);
  const visiblePeople = activeCategory ? validPeople.filter(person => person.category === activeCategory) : validPeople;
  const split = Math.ceil(visiblePeople.length / 2);
  const firstRow = activeCategory ? visiblePeople : visiblePeople.slice(0, split);
  const secondRow = visiblePeople.slice(split);

  return (
    <section className="csea-exchange" aria-labelledby="csea-exchange-title">
      <header className="csea-exchange-heading">
        <p className="csea-kicker">THE PEOPLE BEHIND THE ASSOCIATION · EST. CEG</p>
        <h2 id="csea-exchange-title">CSEA <em>Exchange</em></h2>
        <p className="csea-intro">Connecting you to the people behind CSEA.</p>
      </header>

      <div className={`csea-members ${activeCategory ? 'has-selection' : ''}`}>
        {!validPeople.length ? (
          <div className="csea-data-note"><span>THE DIRECTORY IS READY</span><p>Add the real 40 office-bearer records to <code>officeBearers.js</code> to populate the portraits. No sample names or mismatched images are used.</p></div>
        ) : activeCategory ? (
          <div className="csea-selected-members" aria-live="polite">
            {visiblePeople.map((person, index) => <div className="csea-member-enter" style={{ animationDelay: `${index * 75}ms` }} key={person.id}><ProfileCard person={person} onOpen={setSelectedPerson} /></div>)}
            {!visiblePeople.length && <p className="csea-empty-category">No members have been added to this category yet.</p>}
          </div>
        ) : (
          <>
            <div className="csea-desktop-rows">
              <ProfileLoop people={firstRow} direction="right" row={1} onOpen={setSelectedPerson} />
              <ProfileLoop people={secondRow.length ? secondRow : firstRow} direction="left" row={2} onOpen={setSelectedPerson} />
            </div>
            <div className="csea-mobile-row">
              <ProfileLoop people={visiblePeople} direction="right" row={3} onOpen={setSelectedPerson} />
            </div>
          </>
        )}
      </div>

      <div className="csea-explore-prompt">{activeCategory ? `NOW CONNECTED TO · ${activeCategory.toUpperCase()}` : '↻ ROTATE TO EXPLORE THE TEAM'}</div>
      <Telephone activeIndex={activeIndex} onSelect={setActiveIndex} onReset={() => setActiveIndex(-1)} />
      <ProfileModal person={selectedPerson} onClose={() => setSelectedPerson(null)} />
    </section>
  );
}
