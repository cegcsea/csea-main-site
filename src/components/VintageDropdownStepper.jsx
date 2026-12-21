import { useEffect, useRef, useState } from 'react';

export default function VintageDropdownStepper({
  label,
  options,
  activeValue,
  activeLabel,
  onSelect,
  onPrev,
  onNext,
  disablePrev,
  disableNext,
  prevAriaLabel = 'Previous option',
  nextAriaLabel = 'Next option',
  selectAriaLabel = 'Select option',
}) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;

    const handlePointerDown = (e) => {
      if (rootRef.current && !rootRef.current.contains(e.target)) {
        setOpen(false);
      }
    };

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setOpen(false);
      }
    };

    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  return (
    <div ref={rootRef} className="vintage-stepper-wrap">
      {label && <span className="vintage-stepper-label">{label}</span>}
      <div className="vintage-stepper">
        <button
          type="button"
          className="vintage-stepper-btn"
          onClick={() => {
            setOpen(false);
            onPrev();
          }}
          disabled={disablePrev}
          aria-label={prevAriaLabel}
        >
          ‹
        </button>

        <button
          type="button"
          className={`vintage-stepper-trigger${open ? ' is-open' : ''}`}
          onClick={() => setOpen((prev) => !prev)}
          aria-haspopup="listbox"
          aria-expanded={open}
          aria-label={selectAriaLabel}
        >
          <span className="vintage-stepper-trigger-text">{activeLabel}</span>
          <span className="vintage-stepper-caret" aria-hidden="true">▾</span>
        </button>

        <button
          type="button"
          className="vintage-stepper-btn"
          onClick={() => {
            setOpen(false);
            onNext();
          }}
          disabled={disableNext}
          aria-label={nextAriaLabel}
        >
          ›
        </button>
      </div>

      {open && (
        <ul
          className="vintage-stepper-menu"
          role="listbox"
          aria-label={selectAriaLabel}
        >
          {options.map((opt) => {
            const isSelected = String(opt.value) === String(activeValue);
            return (
              <li key={opt.value} role="presentation">
                <button
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  className={`vintage-stepper-option${isSelected ? ' is-selected' : ''}`}
                  onClick={() => {
                    setOpen(false);
                    onSelect(opt.value);
                  }}
                >
                  <span>{opt.label}</span>
                  {isSelected && <span aria-hidden="true">✦</span>}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
