import formerFaculty from '../data/formerFaculty.js';
import formerBearers from '../data/formerBearers.js';
import SectionTitle from '../components/SectionTitle.jsx';
import VintageScrapbook from '../components/VintageScrapbook.jsx';
import './FormerTeam.css';

function FormerTeam() {
  return (
    <main className="section page vintage-former-page">
      <SectionTitle>Former Faculty</SectionTitle>
      <VintageScrapbook
        albumTitle="Faculty Leadership Ledger"
        albumCode="HOD, President & Treasurer · 2016–2025"
        items={formerFaculty}
        mode="faculty"
      />

      <SectionTitle>Former Office Bearers</SectionTitle>
      <VintageScrapbook
        albumTitle="Executive Office Bearers Album"
        albumCode="Chairpersons, Vice Chairpersons & Secretariat · 2019–2026"
        items={formerBearers}
        mode="obs"
      />
    </main>
  );
}

export default FormerTeam;