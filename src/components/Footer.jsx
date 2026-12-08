import './Footer.css';
function Footer() {
  const updateZoom = (event) => {
    if (event.pointerType === 'touch') return;
    event.currentTarget.querySelectorAll('.footer-zoomable').forEach((item) => {
      const rect = item.getBoundingClientRect();
      const reach = Math.min(Math.hypot(event.clientX - rect.left - rect.width / 2, event.clientY - rect.top - rect.height / 2) / 240, 1);
      item.style.setProperty('--footer-scale', (1 + 0.36 * Math.cos(reach * Math.PI / 2) ** 2).toFixed(3));
    });
  };
  const resetZoom = (event) => event.currentTarget.querySelectorAll('.footer-zoomable').forEach((item) => item.style.setProperty('--footer-scale', '1'));
  return <footer className="footer" onPointerMove={updateZoom} onPointerLeave={resetZoom}>
    <b className="footer-zoomable">CSEA</b>
    <p className="footer-zoomable">Department of Computer Science and Engineering</p>
    <p className="footer-zoomable">CEG Campus, Anna University, Chennai - 25.</p>
    <div className="footer-contacts">
      <a className="footer-zoomable" href="mailto:chairman@abacus.org.in">Jaison Jecinth Vincent · chairman@abacus.org.in</a>
      <a className="footer-zoomable" href="mailto:chairman@abacus.org.in">Varsha S · chairman@abacus.org.in</a>
      <a className="footer-zoomable" href="mailto:vicechairman@abacus.org.in">Dhanush T · vicechairman@abacus.org.in</a>
      <a className="footer-zoomable" href="mailto:vicechairman@abacus.org.in">Nethra B · vicechairman@abacus.org.in</a>
      <a className="footer-zoomable" href="mailto:generalsecretary@abacus.org.in">Roopa Varshni R · generalsecretary@abacus.org.in</a>
    </div>
    <div className="footer-socials footer-zoomable">
      <a href="https://www.instagram.com/csea_ceg/"><svg viewBox="0 0 24 24" aria-hidden="true"><rect className="footer-icon-tile" x="2" y="2" width="20" height="20" rx="5"/><rect className="footer-icon-mark" x="6" y="6" width="12" height="12" rx="3"/><circle className="footer-icon-mark" cx="12" cy="12" r="3"/><circle className="footer-icon-dot" cx="17.5" cy="6.5" r="1"/></svg>Instagram</a>
      <a href="https://www.linkedin.com/company/csea-ceg/"><svg viewBox="0 0 24 24" aria-hidden="true"><rect className="footer-icon-tile" x="2" y="2" width="20" height="20" rx="4"/><path className="footer-icon-mark-fill" d="M6 10h3v8H6zm1.5-4a1.7 1.7 0 1 0 0 3.4 1.7 1.7 0 0 0 0-3.4M11 10h3v1.1c.5-.8 1.4-1.3 2.6-1.3 2.1 0 2.9 1.3 2.9 3.7V18h-3v-4.1c0-1.2-.2-1.9-1.3-1.9-1.2 0-1.3.9-1.3 2V18h-3z"/></svg>LinkedIn</a>
      <a href="mailto:webadmin@abacus.org.in"><svg viewBox="0 0 24 24" aria-hidden="true"><rect className="footer-icon-tile" x="2" y="3" width="20" height="18" rx="3"/><path className="footer-icon-mark" d="m4 7 8 6 8-6M4 18l6-6m10 6-6-6"/></svg>Email</a>
    </div>
    <small>© 2026 CSEA-CEG. All rights reserved.</small>
  </footer>;
}
export default Footer;
