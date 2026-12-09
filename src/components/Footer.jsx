import './Footer.css';

const CONTACTS = [
  { name: 'Jaison Jecinth Vincent', email: 'chairman@abacus.org.in' },
  { name: 'Varsha S', email: 'chairman@abacus.org.in' },
  { name: 'Dhanush T', email: 'vicechairman@abacus.org.in' },
  { name: 'Nethra B', email: 'vicechairman@abacus.org.in' },
  { name: 'Roopa Varshni R', email: 'generalsecretary@abacus.org.in' },
];

function Footer() {
  return (
    <footer className="footer footer--newspaper">
      <div className="footer-masthead">
        <b className="footer-masthead-title">CSEA</b>
        <span className="footer-edition">CHENNAI - 25</span>
      </div>

      <div className="footer-dateline">
        <p>Department of Computer Science and Engineering</p>
        <span className="footer-sep" aria-hidden="true">·</span>
        <p>CEG Campus, Anna University, Chennai - 25.</p>
      </div>

      <div className="footer-contacts">
        {CONTACTS.map(({ name, email }) => (
          <a key={`${name}-${email}`} href={`mailto:${email}`}>
            <span className="footer-contact-name">{name}</span>
            <span className="footer-contact-email">{email}</span>
          </a>
        ))}
      </div>

      <div className="footer-bottom-bar">
        <div className="footer-socials">
          <a href="https://www.instagram.com/csea_ceg/">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <rect className="footer-icon-tile" x="2" y="2" width="20" height="20" rx="5" />
              <rect className="footer-icon-mark" x="6" y="6" width="12" height="12" rx="3" />
              <circle className="footer-icon-mark" cx="12" cy="12" r="3" />
              <circle className="footer-icon-dot" cx="17.5" cy="6.5" r="1" />
            </svg>
            Instagram
          </a>
          <a href="https://www.linkedin.com/company/csea-ceg/">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <rect className="footer-icon-tile" x="2" y="2" width="20" height="20" rx="4" />
              <path
                className="footer-icon-mark-fill"
                d="M6 10h3v8H6zm1.5-4a1.7 1.7 0 1 0 0 3.4 1.7 1.7 0 0 0 0-3.4M11 10h3v1.1c.5-.8 1.4-1.3 2.6-1.3 2.1 0 2.9 1.3 2.9 3.7V18h-3v-4.1c0-1.2-.2-1.9-1.3-1.9-1.2 0-1.3.9-1.3 2V18h-3z"
              />
            </svg>
            LinkedIn
          </a>
          <a href="mailto:webadmin@abacus.org.in">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <rect className="footer-icon-tile" x="2" y="3" width="20" height="18" rx="3" />
              <path className="footer-icon-mark" d="m4 7 8 6 8-6M4 18l6-6m10 6-6-6" />
            </svg>
            Email
          </a>
        </div>

        <small>© 2026 CSEA-CEG. All rights reserved.</small>
      </div>
    </footer>
  );
}

export default Footer;