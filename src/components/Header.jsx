import { useLocation } from 'react-router-dom';
import './Header.css';

const HERO_CONTENT = {
  eyebrow: 'WELCOME TO',
  title: 'COMPUTER SCIENCE AND ENGINEERING ASSOCIATION · CSEA',
  tagline: 'A Community Beyond Classrooms.',
  legacy: 'Building a Legacy of Knowledge, Creativity and Excellence Since 1991.',
  seal: 'BY STUDENTS. FOR STUDENTS.',
};

// Replace these src paths with your actual CSEA & CEG (Anna Univ) logo assets
const LOGOS = {
  csea: {
    src: '/assets/csea-cream.png',
    alt: 'CSEA Logo',
  },
  ceg: {
    src: '/assets/ceg logo full.png',
    alt: 'CEG Anna University Logo',
  },
};

function Header() {
  const { pathname } = useLocation();
  const isHome = pathname === '/';

  if (!isHome) {
    return null;
  }

  return (
    <header className="csea-hero" aria-label="CSEA Hero">
      <div className="csea-hero__inner">
        <div className="csea-hero__logos" aria-label="Institution and Association Logos">
          <div className="csea-hero__logo-slot">
            <img
              src={LOGOS.csea.src}
              alt={LOGOS.csea.alt}
              className="csea-hero__logo-img csea-hero__logo-img--csea"
            />
          </div>

          <span className="csea-hero__logo-divider" aria-hidden="true" />

          <div className="csea-hero__logo-slot">
            <img
              src={LOGOS.ceg.src}
              alt={LOGOS.ceg.alt}
              className="csea-hero__logo-img csea-hero__logo-img--ceg"
            />
          </div>
        </div>

        <div className="csea-hero__copy">
          <p className="csea-hero__eyebrow">{HERO_CONTENT.eyebrow}</p>
          <h1 className="csea-hero__title">{HERO_CONTENT.title}</h1>
          <p className="csea-hero__tagline">{HERO_CONTENT.tagline}</p>
          <p className="csea-hero__legacy">{HERO_CONTENT.legacy}</p>
          <div className="csea-hero__seal-wrap">
            <span className="csea-hero__seal">{HERO_CONTENT.seal}</span>
          </div>
        </div>
      </div>
    </header>
  );
}

export default Header;