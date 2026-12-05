import { Fragment } from 'react';
import team from '../data/team.js';
import bearers from '../data/bearers.js';
import { sponsors } from '../data/site.js';
import SectionTitle from '../components/SectionTitle.jsx';
import CircularCarousel from '../components/CircularCarousel.jsx';
import OfficeBearersGallery from '../components/OfficeBearersGallery.jsx';
import TiltedCard from '../components/TiltedCard.jsx';
import Folder from '../components/Folder.jsx';
import './Home.css';

const createVisionPage = text => (
  <div className="vision-folder-page">
    <div className="vision-folder-white-stroke">
      <div className="vision-folder-burgundy-layer">
        <div className="vision-folder-content"><p>{text}</p></div>
      </div>
    </div>
  </div>
);

const visionItems = [
  { content: createVisionPage('Engineering being a rewarding career, CSEA thrives to provide updated resources and a highly developed structure that facilitates an interactive environment for the students and the faculty.') },
  { content: createVisionPage('The association also attempts to conduct classes on various topics for the students with the classes being taken by the students, hence can rightly be stated the association by the students and for the students.') },
  { content: createVisionPage('Aiming to bring Computer Science Engineers all around the globe towards a common ground, it helps motivate one another towards creating a better society and spreading awareness about technological innovation and advancements.') },
];

function Home() {
  return <main>
    
    <section id="about" className="section">
      <SectionTitle>About</SectionTitle>
      <p className="lead">The Computer Science and Engineering Association (CSEA) of College of Engineering Guindy is an association with a legacy of more than 35 years, established for the primary goal of &ldquo;Knowledge Advancement&rdquo;. Being the brainchild of Department of Computer Science and Engineering (DCSE) of CEG, one of the oldest engineering colleges of the country, the association ensures that the role of technocrats and specialists in various industries is implied. It extends to develop and promote the progression of Computer Science and technologies to its students as well as the members of the global community through its rich alumni support. Comprising students and faculty, CSEA is one of the most active Engineering Associations in the city.</p>
      <div className="linked-list" aria-label="CSEA values linked list">
        {[
          ['code.jpg', 'We Code', '1001', '1011'],
          ['create.jpg', 'We Create', '1011', '1021'],
          ['learn.jpg', 'We Learn', '1021', '1031'],
          ['teach.jpg', 'We Teach', '1031', 'NULL'],
        ].map(([file, title, address, next], index) => (
          <Fragment key={address}>
            <article className="linked-list-node">
              <div className="linked-list-tilt-wrap">
                <TiltedCard
                  className="linked-list-tilt"
                  containerWidth="100%"
                  containerHeight="100%"
                  imageWidth="100%"
                  imageHeight="100%"
                  rotateAmplitude={28}
                  scaleOnHover={1.08}
                  showTooltip={false}
                  radius={0}
                  perspective={900}
                  smoothness={0.25}
                  glare={0.4}
                  shadow={0.72}
                  parallax={1.15}
                  gyroscope={false}
                  intro={false}
                  style={{ '--tc-shadow-color': 'rgba(17, 17, 17, 0.8)' }}
                >
                  <div className="linked-list-card">
                    <div className="linked-list-image">
                      <div className="linked-list-image-inset">
                        <img src={`/assets/${file}`} alt={title} width="200" height="200" loading="lazy" />
                      </div>
                      <span className="linked-list-title">{title}</span>
                    </div>
                    <div className="linked-list-pointer">
                      <b>{next}</b>
                    </div>
                  </div>
                </TiltedCard>
              </div>
              <b className="linked-list-address">{address}</b>
            </article>
            {index < 3 && <svg className="linked-list-arrow" viewBox="0 0 64 56" aria-hidden="true"><path className="linked-list-arrow-shadow" d="M2 17h31V4l29 24-29 24V39H2z" /><path className="linked-list-arrow-face" d="M2 17h31V4l29 24-29 24V39H2z" /></svg>}
          </Fragment>
        ))}
      </div>
    </section>
    <section id="vision" className="section vision-folder-section"><div className="vision-folder-stage"><Folder className="vision-folder-effect" coverLabel="Vision" items={visionItems} color="#111111" paperColor="#ffffff" size={2.05} cornerRadius={14} layout="spread" openOn="click" draggable={false} zoomOnClick={false} intro /></div></section>
    <section id="events" className="section"><SectionTitle>Events</SectionTitle><div className="grid halves">{[
      ['SYNC', 'Intra-college symposium', 'Sync is an intra-college symposium hosted by the Department of Computer Science. This symposium identifies and nurtures the talent within the college through a variety of events organized by the students. With overnight hackathons, workshops, and coding events, the one-day symposium is a skill showcasing platform for budding computer science professionals. Moreover, the symposium promotes creativity among the students through diverse non technical and management events.As an add-on , Sync also promotes inter-department collaboration and interdisciplinary activities.', 'sync.png'],
      ['ABACUS', 'Annual technical symposium', 'The activities of the association culminate with the annual technical symposium- ABACUS. With its growing success year after year, the symposium attracts students from various colleges to take part in the events. The events are aimed at bringing out the talents of the students by conducting a series of competitions. These events include technical events such as hackathons, workshops, all night coding events and a few non technical events too. Abacus also hosts professional seminars by companies that are looking for efficient engineers, providing a multitude of opportunities to young minds seeking internships. The association keeps working around the clock to provide a platform for the students to showcase their technical flair and bring out what\'s best in them.', "abacus'25_logo_black.png"],
      ['REACH', 'Technical outreach initiative', 'As part of ABACUS, CSEA organizes REACH to expand technical exposure and awareness among students across Tamil Nadu. Workshops, technical and non-technical events, and placement sessions create opportunities for learning and collaboration.', 'reach.png'],
      ['HACKZ', '24-hour national-level hackathon', 'HackZ brings students together to solve real-world challenges through technology and innovation. Teams progress from an online ideation round to an onsite 24-hour prototyping challenge at CEG, guided by industry professionals and academic experts.', 'hackz.png'],
      ['FRESHERS\u2019 DAY', 'A welcome to new students', 'The Freshers Day is an event conducted every year in January, to welcome new students into the department with a variety of fun and creative events that unleashes the knack of the students in various aspects. This event seeks to kick-start the relationship between junior and seniors, where the seniors provide a heartwarming welcome to the juniors and aspire to start working and learning with them. Piloting the interactive environment of seniors and juniors, it paves way for the juniors to explore themselves and unwrap their potential.', ''],
      ['ALUMNI MEET', 'An annual alumni gathering', 'The alumni meet conducted every year in December, is an event where the alumni of the department come together to promote and foster interaction amongst the alumni and the students. The event ushers communication between Students and alumni by directing them into multiple groups and a variety of fun and creative events follow where they work together. The alumni share their experiences which guide the students about the opportunities in industries and various other aspects in the real world. They also bring up various fruitful opportunities to the association.', ''],
    ].map(([name, subtitle, copy, image]) => <article className="card event" key={name}>{image && <img src={`/assets/${image}`} alt={`${name} logo`} loading="lazy" />}<h3>{name}</h3><small>{subtitle}</small><p>{copy}</p></article>)}</div></section>
    <section id="sponsors" className="section"><SectionTitle>Our Sponsors</SectionTitle><div className="sponsor-carousel-wrap"><CircularCarousel items={sponsors.map((sponsor) => ({ src: sponsor.logo, alt: `${sponsor.name} logo`, title: sponsor.name }))} preset="cylinder" intro="rise" cardWidth={190} aspectRatio={166 / 110} curve={0} gap={18} speed={11} captions={false} depthFade={0} fadeColor="#F8F1E4" innerShade={0} className="sponsor-carousel" /></div></section>
    <section id="team" className="section"><SectionTitle>Team</SectionTitle><OfficeBearersGallery data={team} /></section>
    <section id="bearers" className="section"><span id="obs" className="anchor-alias" aria-hidden="true" /><SectionTitle>Office Bearers</SectionTitle><OfficeBearersGallery data={bearers} /></section>
  </main>;
}
export default Home;

