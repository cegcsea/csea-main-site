import './ExchangeProfileCard.css';

function ExchangeProfileCard({ bearer, onSelect, staggerIndex = 0 }) {
  return (
    <article
      className="exchange-profile-card"
      style={{ '--stagger-delay': `${Math.min(staggerIndex * 65, 325)}ms` }}
    >
      <button
        type="button"
        className="exchange-profile-card-btn"
        onClick={() => onSelect(bearer)}
        aria-label={`View details for ${bearer.name}, ${bearer.designation}`}
      >
        <div className="exchange-portrait-frame">
          <span className="exchange-portrait-tag">{bearer.category}</span>
          <img
            src={bearer.image}
            alt={`${bearer.name} — ${bearer.designation}`}
            loading="lazy"
            decoding="async"
          />
        </div>

        <div className="exchange-card-meta">
          <h3 className="exchange-bearer-name">{bearer.name}</h3>
          <p className="exchange-bearer-role">{bearer.designation}</p>
        </div>
      </button>
    </article>
  );
}

export default ExchangeProfileCard;