import formerFaculty from '../data/formerFaculty.js';
import formerBearers from '../data/formerBearers.js';
import SectionTitle from '../components/SectionTitle.jsx';
import People from '../components/People.jsx';
import './FormerTeam.css';
function FormerTeam() {
  return <main className="section page"><p className="eyebrow">CSEA · College of Engineering Guindy</p><h1>Former Team</h1><p className="lead">Faculty who have led the association over the years</p><SectionTitle>Former Faculty</SectionTitle><People data={formerFaculty} /><SectionTitle>Former Office Bearers</SectionTitle><People data={formerBearers} linked /></main>;
}
export default FormerTeam;
