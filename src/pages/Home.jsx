import { Fragment } from 'react';
import team from '../data/team.js';
import bearers from '../data/bearers.js';
import { sponsors } from '../data/site.js';
import SectionTitle from '../components/SectionTitle.jsx';
import CircularCarousel from '../components/CircularCarousel.jsx';
import DepthCarousel from '../components/DepthCarousel.jsx';
import OfficeBearersGallery from '../components/OfficeBearersGallery.jsx';
import TeamDeck from '../components/TeamDeck.jsx';
import TiltedCard from '../components/TiltedCard.jsx';
import Envelope from '../components/Envelope.jsx';
import './Home.css';

const createVisionPage = (text, index) => (
  <div className="vintage-vision-card">
    <div className="vintage-vision-inner">
      <span className="vintage-vision-crest">CSEA · {index + 1}</span>
      <p className="vintage-vision-text">{text}</p>
    </div>
  </div>
);

const visionItems = [
  {
    content: createVisionPage(
      'Engineering being a rewarding career, CSEA thrives to provide updated resources and a highly developed structure that facilitates an interactive environment for the students and the faculty.',
      0
    ),
  },
  {
    content: createVisionPage(
      'The association also attempts to conduct classes on various topics for the students with the classes being taken by the students, hence can rightly be stated the association by the students and for the students.',
      1
    ),
  },
  {
    content: createVisionPage(
      'Aiming to bring Computer Science Engineers all around the globe towards a common ground, it helps motivate one another towards creating a better society and spreading awareness about technological innovation and advancements.',
      2
    ),
  },
];

const eventItems = [
  { image: '/assets/sync_new.png', imageBackground: '#111', alt: 'SYNC symposium logo', title: 'SYNC', subtitle: 'Intra-college symposium', description: 'Sync is an intra-college symposium hosted by the Department of Computer Science. The event identifies and nurtures talent through overnight hackathons, workshops, coding events, creative activities, and opportunities for inter-department collaboration.' },
  { image: "/assets/abacus'25_logo_black.png", imageBackground: '#fff', alt: 'ABACUS logo', title: 'ABACUS', subtitle: 'Annual technical symposium', description: 'The association’s annual technical symposium brings students from many colleges together for hackathons, workshops, all-night coding events, non-technical competitions, and professional seminars. It gives students a platform to showcase their technical skills and connect with internship opportunities.' },
  { image: '/assets/reach.png', imageBackground: '#111', alt: 'REACH event artwork', title: 'REACH', subtitle: 'Technical outreach initiative', description: 'As part of ABACUS, CSEA organizes REACH to expand technical exposure and awareness among students across Tamil Nadu. Workshops, technical and non-technical events, and placement sessions create opportunities for learning and collaboration.' },
  { image: '/assets/hackz.png', imageBackground: '#111', alt: 'HackZ event artwork', title: 'HACKZ', subtitle: '24-hour national-level hackathon', description: 'HackZ brings students together to solve real-world challenges through technology and innovation. Teams progress from an online ideation round to an onsite 24-hour prototyping challenge at CEG, guided by industry professionals and academic experts.' },
  { image: '/assets/e.jpg', imageBackground: '#111', alt: 'Technology artwork for Freshers’ Day', title: 'FRESHERS’ DAY', subtitle: 'A welcome to new students', description: 'Freshers’ Day welcomes new students to the department with fun and creative activities. It helps juniors and seniors build relationships, learn from one another, and gives new students a friendly start at CEG.' },
  { image: '/assets/team.jpg', imageBackground: '#111', alt: 'Students collaborating for Alumni Meet', title: 'ALUMNI MEET', subtitle: 'An annual alumni gathering', description: 'The annual Alumni Meet brings department alumni and current students together to share experiences, build connections, and discuss opportunities in industry. Alumni guide students through conversations and collaborative activities.' },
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

    <section id="vision" className="section vision-folder-section">
      <SectionTitle>Vision</SectionTitle>
      <div className="vision-folder-stage">
        <Envelope
          className="vision-envelope-effect"
          items={visionItems}
          color="#d9c5a5"
          paperColor="#f2e8d5"
          sealLogo="/assets/csea-burgundy.png"
          size={1.55}
          cornerRadius={6}
          layout="spread"
          openOn="click"
          zoomOnClick={false}
        />
      </div>
    </section>

    <section id="events" className="section">
      <SectionTitle>Events</SectionTitle>
      <DepthCarousel
        className="event-depth-carousel"
        items={eventItems}
        cardWidth={440}
        cardHeight={560}
        radius={0}
        depth={210}
        spread={170}
        tilt={17}
        tiltDirection="right"
        perspective={1400}
        visibleCards={3}
        falloff={0.16}
        blur={0.5}
        duration={700}
        autoplay
        autoplayDelay={3800}
        loop
        showControls
        showIndicators
      />
    </section>
    <section id="sponsors" className="section"><SectionTitle>Our Sponsors</SectionTitle><div className="sponsor-carousel-wrap"><CircularCarousel items={sponsors.map((sponsor) => ({ src: sponsor.logo, alt: `${sponsor.name} logo`, title: sponsor.name }))} preset="cylinder" intro="rise" cardWidth={190} aspectRatio={166 / 110} curve={0} gap={18} speed={1} captions={false} depthFade={0} fadeColor="#F8F1E4" innerShade={0} className="sponsor-carousel" /></div></section>
    <section id="team" className="section"><SectionTitle>Team</SectionTitle><TeamDeck members={team} /></section>
    <section id="bearers" className="section"><span id="obs" className="anchor-alias" aria-hidden="true" /><SectionTitle>Office Bearers</SectionTitle><OfficeBearersGallery data={bearers} /></section>
  </main>;
}
export default Home;