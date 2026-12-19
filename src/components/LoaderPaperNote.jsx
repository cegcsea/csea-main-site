import './LoaderPaperNote.css';

const HERO_CONTENT = {
  eyebrow: 'WELCOME TO',
  title: 'COMPUTER SCIENCE AND ENGINEERING ASSOCIATION · CSEA ',
  tagline: 'A Community Beyond Classrooms.',
  legacy: 'Building a Legacy of Knowledge, Creativity and Excellence Since 1991.',
  seal: 'BY STUDENTS. FOR STUDENTS.',
};

export default function LoaderPaperNote() {
  return (
    <div className="loader-paper-stage" aria-hidden="true">
      <div className="loader-paper-inner">
        <div className="loader-scratch-slot">
          {/* Text revealed progressively as the pen scratches across */}
          <div className="csea-hero__copy loader-scratch-copy">
            <p className="csea-hero__eyebrow">{HERO_CONTENT.eyebrow}</p>
            <h1 className="csea-hero__title">{HERO_CONTENT.title}</h1>
            <p className="csea-hero__tagline">{HERO_CONTENT.tagline}</p>
            <p className="csea-hero__legacy">{HERO_CONTENT.legacy}</p>
            <div className="csea-hero__seal-wrap">
              <span className="csea-hero__seal">{HERO_CONTENT.seal}</span>
            </div>
          </div>

          {/* Animated drafting/fountain pen scratching across the text over 4.5s */}
          <div className="loader-pen-rig">
            <svg
              className="loader-pen-svg"
              viewBox="0 0 64 64"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              {/* Pen barrel at 225deg, nib tip at (54, 54) */}
              <g transform="translate(54, 54) rotate(225)">
                {/* Nib */}
                <path
                  d="M0 0 L12 -5 L16 0 L12 5 Z"
                  fill="#C7A054"
                  stroke="#241916"
                  strokeWidth="1.6"
                  strokeLinejoin="round"
                />
                <line x1="0" y1="0" x2="10" y2="0" stroke="#241916" strokeWidth="1.2" />
                <circle cx="10" cy="0" r="1.2" fill="#241916" />
                {/* Grip collar */}
                <rect
                  x="16"
                  y="-4.5"
                  width="7"
                  height="9"
                  rx="1"
                  fill="#29221F"
                  stroke="#241916"
                  strokeWidth="1.4"
                />
                {/* Brass ring */}
                <rect
                  x="23"
                  y="-5"
                  width="3.5"
                  height="10"
                  fill="#C7A054"
                  stroke="#241916"
                  strokeWidth="1.3"
                />
                {/* Burgundy body */}
                <rect
                  x="26.5"
                  y="-4.8"
                  width="34"
                  height="9.6"
                  rx="2.5"
                  fill="#7B1E3A"
                  stroke="#241916"
                  strokeWidth="1.5"
                />
                {/* Brass clip */}
                <line
                  x1="44"
                  y1="-5"
                  x2="58"
                  y2="-5"
                  stroke="#C7A054"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              </g>
            </svg>
          </div>
        </div>
      </div>
    </div>
  );
}
