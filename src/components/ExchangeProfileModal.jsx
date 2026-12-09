import { useEffect } from 'react';
import './ExchangeProfileModal.css';

function ExchangeProfileModal({ bearer, onClose }) {
  useEffect(() => {
    if (!bearer) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [bearer, onClose]);

  if (!bearer) return null;

  const extraEntries = bearer.additionalDetails
    ? Object.entries(bearer.additionalDetails).filter(([, val]) => Boolean(val))
    : [];

  return (
    <div
      className="exchange-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="exchange-modal-title"
      onClick={onClose}
    >
      <div className="exchange-modal-sheet" onClick={(e) => e.stopPropagation()}>
        <button
          type="button"
          className="exchange-modal-close"
          onClick={onClose}
          aria-label="Close profile details"
        >
          ✕
        </button>

        <div className="exchange-modal-layout">
          <div className="exchange-modal-portrait">
            <img
              src={bearer.image}
              alt={`${bearer.name} — ${bearer.designation}`}
            />
          </div>

          <div className="exchange-modal-details">
            <span className="exchange-modal-category">
              CSEA EXCHANGE · {bearer.category}
            </span>
            <h3 id="exchange-modal-title" className="exchange-modal-name">
              {bearer.name}
            </h3>
            <p className="exchange-modal-designation">{bearer.designation}</p>

            {extraEntries.length > 0 && (
              <div className="exchange-modal-extra">
                {extraEntries.map(([key, value]) => (
                  <div key={key} className="exchange-modal-detail-row">
                    <span className="exchange-modal-detail-label">{key}</span>
                    <a
                      href={value}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="exchange-modal-detail-link"
                    >
                      Open LinkedIn Profile ↗
                    </a>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default ExchangeProfileModal;