import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import './OfficeBearersGallery.css';

const CATEGORIES = [
  'Chairpersons', 'General Secretary', 'Contents', 'Courses', 'Design', 'Events',
  'HR', 'IR', 'Logistics', 'MNM', 'QAC', 'Tech', 'CD',
];

const STEP = 360 / CATEGORIES.length;
const normalize = (value) => String(value ?? '').trim().toLowerCase().replace(/[\s_-]+/g, '');

function getCategory(person) {
  return person.category ?? person.categoryName ?? person.team ?? person.department ?? person.committee ?? '';
}
function getImage(person) {
  return person.imgUrl ?? person.image ?? person.imageUrl ?? person.photo ?? '';
}
function getDesignation(person) {
  return person.designation ?? person.role ?? person.position ?? '';
}
function getName(person) {
  return person.name ?? person.fullName ?? 'Office Bearer';
}

function ProfileCard({ person, index, onOpen }) {
  const name = getName(person);
  const image = getImage(person);
  return (
    <button
      type="button"
      className="ob-profile-card"
      onClick={() => onOpen(person)}
      style={{ '--card-index': index }}
      aria-label={`View ${name}${getDesignation(person) ? `, ${getDesignation(person)}` : ''}`}
    >
      <span className="ob-card-photo-wrap">
        {image ? <img className="ob-card-photo" src={image} alt={name} loading="lazy" /> :
          <span className="ob-photo-fallback" aria-hidden="true">{name.split(/\s+/).map(p => p[0]).slice(0, 2).join('')}</span>}
        <span className="ob-photo-number">{String(index + 1).padStart(2, '0')}</span>
      </span>
      <span className="ob-card-copy">
        <span className="ob-card-name">{name}</span>
        {getDesignation(person) && <span className="ob-card-role">{getDesignation(person)}</span>}
      </span>
      <span className="ob-card-open" aria-hidden="true">↗</span>
    </button>
  );
}

function ProfileModal({ person, onClose }) {
  useEffect(() => {
    if (!person) return;
    const onKey = (event) => event.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    document.body.classList.add('ob-modal-open');
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.classList.remove('ob-modal-open');
    };
  }, [person, onClose]);

  if (!person) return null;
  const image = getImage(person);
  const details = person.additionalDetails ?? person.details ?? person.bio ?? '';
  return (
    <div className="ob-modal-backdrop" role="presentation" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <section className="ob-profile-modal" role="dialog" aria-modal="true" aria-label={`${getName(person)} profile`}>
        <button type="button" className="ob-modal-close" onClick={onClose} aria-label="Close profile">×</button>
        <div className="ob-modal-image">
          {image ? <img src={image} alt={getName(person)} /> : <span>{getName(person).slice(0, 1)}</span>}
        </div>
        <div className="ob-modal-content">
          <span className="ob-eyebrow">CSEA · OFFICE BEARER</span>
          <h3>{getName(person)}</h3>
          {getDesignation(person) && <p className="ob-modal-role">{getDesignation(person)}</p>}
          {getCategory(person) && <p className="ob-modal-category">{getCategory(person)}</p>}
          {details && <p className="ob-modal-details">{details}</p>}
        </div>
      </section>
    </div>
  );
}

function RotaryTelephone({ activeCategory, onSelect, onReset }) {
  const [rotation, setRotation] = useState(0);
  const dialRef = useRef(null);
  const dragRef = useRef(null);
  const rotationRef = useRef(0);
  const activeIndex = CATEGORIES.indexOf(activeCategory);
  const targetRotation = activeIndex < 0 ? 0 : -activeIndex * STEP;

  useEffect(() => {
    setRotation(targetRotation);
    rotationRef.current = targetRotation;
  }, [targetRotation]);

  const choose = useCallback((index) => {
    const safeIndex = (index + CATEGORIES.length) % CATEGORIES.length;
    onSelect(CATEGORIES[safeIndex]);
  }, [onSelect]);

  const pointAngle = (event) => {
    const rect = dialRef.current.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    return Math.atan2(event.clientY - cy, event.clientX - cx) * 180 / Math.PI;
  };

  const onPointerDown = (event) => {
    if (event.button !== undefined && event.button !== 0) return;
    const angle = pointAngle(event);
    dragRef.current = { pointerId: event.pointerId, startAngle: angle, startRotation: rotationRef.current, moved: false };
    event.currentTarget.setPointerCapture?.(event.pointerId);
  };
  const onPointerMove = (event) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    const angle = pointAngle(event);
    let delta = angle - drag.startAngle;
    if (delta > 180) delta -= 360;
    if (delta < -180) delta += 360;
    if (Math.abs(delta) > 3) drag.moved = true;
    const next = drag.startRotation + delta;
    rotationRef.current = next;
    setRotation(next);
  };
  const finishDrag = (event) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    dragRef.current = null;
    const nearest = Math.round(-rotationRef.current / STEP);
    choose(nearest);
  };

  const labelNodes = CATEGORIES.map((category, index) => {
    const angle = index * STEP - 90;
    const rad = angle * Math.PI / 180;
    const radius = 126;
    const x = 150 + Math.cos(rad) * radius;
    const y = 150 + Math.sin(rad) * radius;
    return (
      <button
        key={category}
        type="button"
        className={`ob-dial-label ${activeCategory === category ? 'is-active' : ''}`}
        style={{ left: `${x}px`, top: `${y}px` }}
        onClick={() => choose(index)}
        aria-pressed={activeCategory === category}
        title={`Show ${category}`}
      >
        {category}
      </button>
    );
  });

  return (
    <div className="ob-telephone-stage">
      <div className="ob-telephone" aria-label="CSEA Exchange rotary telephone selector">
        <div className="ob-handset">
          <span className="ob-handset-ear ob-handset-ear-left"><i /></span>
          <span className="ob-handset-curve" />
          <span className="ob-handset-ear ob-handset-ear-right"><i /></span>
        </div>
        <div className="ob-phone-topline"><span>✦</span> CSEA EXCHANGE <span>✦</span></div>
        <div
          className="ob-dial"
          ref={dialRef}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={finishDrag}
          onPointerCancel={finishDrag}
          role="group"
          aria-label="Rotary category dial. Drag to rotate or use category buttons."
        >
          <div className="ob-dial-shadow" />
          <div className="ob-dial-rotor" style={{ transform: `rotate(${rotation}deg)` }}>
            <div className="ob-dial-track" />
            {labelNodes}
            {Array.from({ length: 52 }, (_, i) => (
              <span key={i} className="ob-dial-tick" style={{ transform: `rotate(${i * (360 / 52)}deg) translateY(-143px)` }} />
            ))}
          </div>
          <div className="ob-dial-indicator"><span /></div>
          <div className="ob-dial-center">
            <span className="ob-center-small">NOW CONNECTING</span>
            <strong>{activeCategory || 'ALL MEMBERS'}</strong>
            <span className="ob-center-rule" />
            <span className="ob-center-bottom">C · E · G</span>
          </div>
        </div>
        <div className="ob-phone-base">
          <div className="ob-base-grille">
            {Array.from({ length: 9 }, (_, i) => <i key={i} />)}
          </div>
          <div className="ob-base-plaque">CSEA · KNOWLEDGE ADVANCEMENT</div>
          <div className="ob-base-screw ob-screw-one" /><div className="ob-base-screw ob-screw-two" />
        </div>
        <svg className="ob-phone-cord" viewBox="0 0 100 100" aria-hidden="true">
          <path d="M5 4 C5 18 28 14 28 27 S5 38 18 49 S42 43 42 57 S17 69 30 82 S58 79 58 96" />
        </svg>
      </div>
      <div className="ob-telephone-controls">
        <button type="button" className="ob-step-button" onClick={() => choose((activeIndex < 0 ? 0 : activeIndex) - 1)} aria-label="Previous category">←</button>
        <span className="ob-dial-hint">{activeCategory ? 'CATEGORY CONNECTED' : 'ROTATE TO EXPLORE THE TEAM'}</span>
        <button type="button" className="ob-step-button" onClick={() => choose((activeIndex < 0 ? -1 : activeIndex) + 1)} aria-label="Next category">→</button>
      </div>
      <button type="button" className="ob-reset-button" onClick={onReset}>↺ &nbsp; ALL MEMBERS</button>
    </div>
  );
}

function InfiniteRow({ people, direction = 'left', duration = 34, onOpen, rowLabel }) {
  if (!people.length) return null;
  const renderGroup = (copy) => (
    <div className="ob-marquee-group" aria-hidden={copy ? 'true' : undefined}>
      {people.map((person, index) => (
        <ProfileCard key={`${person.id ?? getName(person)}-${copy ? 'copy-' : ''}${index}`} person={person} index={index} onOpen={onOpen} />
      ))}
    </div>
  );
  return (
    <div className={`ob-marquee ob-marquee-${direction}`} aria-label={rowLabel}>
      <div className="ob-marquee-track" style={{ '--ob-duration': `${duration}s` }}>
        {renderGroup(false)}
        {renderGroup(true)}
      </div>
    </div>
  );
}

export default function OfficeBearersGallery({ data = [] }) {
  const [activeCategory, setActiveCategory] = useState('');
  const [selectedPerson, setSelectedPerson] = useState(null);

  const people = useMemo(() => (Array.isArray(data) ? data : []).filter(Boolean), [data]);
  const visiblePeople = useMemo(() => {
    if (!activeCategory) return people;
    return people.filter(person => normalize(getCategory(person)) === normalize(activeCategory));
  }, [people, activeCategory]);

  const unknownCategories = useMemo(() => [...new Set(people.map(getCategory).filter(Boolean))]
    .filter(category => !CATEGORIES.some(item => normalize(item) === normalize(category))), [people]);

  const handleSelect = useCallback((category) => setActiveCategory(category), []);
  const reset = useCallback(() => setActiveCategory(''), []);

  return (
    <section className="csea-exchange" aria-labelledby="csea-exchange-title">
      <header className="ob-exchange-heading">
        <span className="ob-eyebrow">THE PEOPLE BEHIND THE ASSOCIATION</span>
        <h2 id="csea-exchange-title">CSEA <em>Exchange</em></h2>
        <p>Connecting you to the people behind CSEA.</p>
        <span className="ob-heading-ornament" aria-hidden="true">✳ ───────── ✳</span>
      </header>

      <div className={`ob-exchange-layout ${activeCategory ? 'has-selection' : ''}`}>
        <div className="ob-profiles-area">
          {activeCategory ? (
            <div className="ob-selected-area" aria-live="polite">
              <div className="ob-selected-heading">
                <span className="ob-eyebrow">DIRECTORY / {String(CATEGORIES.indexOf(activeCategory) + 1).padStart(2, '0')}</span>
                <h3>{activeCategory}</h3>
                <span>{visiblePeople.length} {visiblePeople.length === 1 ? 'member' : 'members'}</span>
              </div>
              {visiblePeople.length ? (
                <div className="ob-selected-grid">
                  {visiblePeople.map((person, index) => (
                    <ProfileCard key={person.id ?? `${getName(person)}-${index}`} person={person} index={index} onOpen={setSelectedPerson} />
                  ))}
                </div>
              ) : <p className="ob-empty-category">No profiles are assigned to this category yet.</p>}
            </div>
          ) : (
            <div className="ob-default-rows">
              <div className="ob-desktop-rows">
                <InfiniteRow people={people.filter((_, i) => i % 2 === 0)} direction="right" duration={42} onOpen={setSelectedPerson} rowLabel="Office bearers row one" />
                <InfiniteRow people={people.filter((_, i) => i % 2 === 1)} direction="left" duration={36} onOpen={setSelectedPerson} rowLabel="Office bearers row two" />
              </div>
              <div className="ob-mobile-row">
                <InfiniteRow people={people} direction="left" duration={46} onOpen={setSelectedPerson} rowLabel="All office bearers" />
              </div>
            </div>
          )}
        </div>

        <div className="ob-phone-area">
          <RotaryTelephone activeCategory={activeCategory} onSelect={handleSelect} onReset={reset} />
        </div>
      </div>

      {unknownCategories.length > 0 && (
        <p className="ob-data-warning">Unrecognised category value(s): {unknownCategories.join(', ')}. Match the category field in bearers.js to one of the 13 directory labels.</p>
      )}
      <ProfileModal person={selectedPerson} onClose={() => setSelectedPerson(null)} />
    </section>
  );
}
