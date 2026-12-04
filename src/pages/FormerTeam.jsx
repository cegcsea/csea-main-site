import formerFaculty from '../data/formerFaculty.js';
import formerBearers from '../data/formerBearers.js';
import SectionTitle from '../components/SectionTitle.jsx';
import ChromaGrid from '../components/ChromaGrid.jsx';
import './FormerTeam.css';

const toChromaItems = (list) =>
  list.map((person) => ({
    image: person.imgUrl,
    title: person.name,
    subtitle: [person.designation, person.year].filter(Boolean).join(' · '),
    accent: '#7B1E3A',
    url: person.linkedin || person.linkedIn
  }));

function FormerTeam() {
  return (
    <main className="section page">
      <p className="eyebrow">CSEA · College of Engineering Guindy</p>
      <h1>Former Team</h1>
      <p className="lead">Faculty who have led the association over the years</p>
      <SectionTitle>Former Faculty</SectionTitle>
      <ChromaGrid items={toChromaItems(formerFaculty)} columns={4} radius={260} aspectRatio="1 / 1" theme="light" grayscale={0} dim={0} />
      <SectionTitle>Former Office Bearers</SectionTitle>
      <ChromaGrid items={toChromaItems(formerBearers)} columns={4} radius={260} aspectRatio="1 / 1" theme="light" grayscale={0} dim={0} />
    </main>
  );
}

export default FormerTeam;
