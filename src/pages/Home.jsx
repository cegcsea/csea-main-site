import team from '../data/team.js';
import bearers from '../data/bearers.js';
import { sponsors } from '../data/site.js';
import SectionTitle from '../components/SectionTitle.jsx';
import CircularCarousel from '../components/CircularCarousel.jsx';
import OfficeBearersGallery from '../components/OfficeBearersGallery.jsx';
import HoloCard from '../components/HoloCard.jsx';
import FlipCard from '../components/FlipCard.jsx';
import RefineFrame from '../components/RefineFrame.jsx';
import PixelSwap from '../components/PixelSwap.jsx';
import './Home.css';
function Home() {
  return <main>
    
    <section id="about" className="section"><SectionTitle>About</SectionTitle><p className="lead">The Computer Science and Engineering Association (CSEA) of College of Engineering Guindy is an association with a legacy of more than 35 years, established for the primary goal of &ldquo;Knowledge Advancement&rdquo;. Being the brainchild of Department of Computer Science and Engineering (DCSE) of CEG, one of the oldest engineering colleges of the country, the association ensures that the role of technocrats and specialists in various industries is implied. It extends to develop and promote the progression of Computer Science and technologies to its students as well as the members of the global community through its rich alumni support. Comprising students and faculty, CSEA is one of the most active Engineering Associations in the city.</p>    <div className="grid pillars">{[['code.jpg', 'We Code'], ['create.jpg', 'We Create'], ['learn.jpg', 'We Learn'], ['teach.jpg', 'We Teach']].map(([file, title]) => (
      <RefineFrame
        key={title}
        className="about-refine-frame"
        status="complete"
        aspectRatio="auto"
        width={400}
        radius={12}
        background="#ffffff"
        color="#7B1E3A"
        showStatus={false}
        sweep={false}
      >
        <article className="pillar">
          <PixelSwap
            className="about-pixel-swap"
            aspectRatio="1"
            pattern="pointer"
            pixelSize={32}
            duration={400}
            pixelDuration={350}
            randomness={0.2}
            bounce={0.3}
            trigger="hover"
            firstContent={<img src={`/assets/${file}`} alt={title} loading="lazy" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />}
            secondContent={<div className="about-pixel-back"><span>{title}</span></div>}
          />
          <b>{title}</b>
        </article>
      </RefineFrame>
    ))}</div></section>
    <section id="vision" className="section"><SectionTitle>Vision</SectionTitle><div className="grid thirds">{[
      'Engineering being a rewarding career, CSEA thrives to provide updated resources and a highly developed structure that facilitates an interactive environment for the students and the faculty.',
      'The association also attempts to conduct classes on various topics for the students with the classes being taken by the students, hence can rightly be stated the association by the students and for the students.',
      'Aiming to bring Computer Science Engineers all around the globe towards a common ground, it helps motivate one another towards creating a better society and spreading awareness about technological innovation and advancements.',
    ].map((copy, index) => (
      <RefineFrame
        key={copy}
        className="vision-refine-frame"
        status="complete"
        aspectRatio="auto"
        width={400}
        radius={12}
        background="#ffffff"
        color="#7B1E3A"
        showStatus={false}
        sweep={false}
      >
        <article className="text-card"><span className="number">0{index + 1}</span><p>{copy}</p></article>
      </RefineFrame>
    ))}</div></section>
    <section id="events" className="section"><SectionTitle>Events</SectionTitle><div className="grid halves">{[
      ['SYNC', 'Intra-college symposium', 'Sync is an intra-college symposium hosted by the Department of Computer Science. This symposium identifies and nurtures the talent within the college through a variety of events organized by the students. With overnight hackathons, workshops, and coding events, the one-day symposium is a skill showcasing platform for budding computer science professionals. Moreover, the symposium promotes creativity among the students through diverse non technical and management events.As an add-on , Sync also promotes inter-department collaboration and interdisciplinary activities.', 'sync.png'],
      ['ABACUS', 'Annual technical symposium', 'The activities of the association culminate with the annual technical symposium- ABACUS. With its growing success year after year, the symposium attracts students from various colleges to take part in the events. The events are aimed at bringing out the talents of the students by conducting a series of competitions. These events include technical events such as hackathons, workshops, all night coding events and a few non technical events too. Abacus also hosts professional seminars by companies that are looking for efficient engineers, providing a multitude of opportunities to young minds seeking internships. The association keeps working around the clock to provide a platform for the students to showcase their technical flair and bring out what\'s best in them.', "abacus'25_logo_black.png"],
      ['REACH', 'Technical outreach initiative', 'As part of ABACUS, CSEA organizes REACH to expand technical exposure and awareness among students across Tamil Nadu. Workshops, technical and non-technical events, and placement sessions create opportunities for learning and collaboration.', 'reach.png'],
      ['HACKZ', '24-hour national-level hackathon', 'HackZ brings students together to solve real-world challenges through technology and innovation. Teams progress from an online ideation round to an onsite 24-hour prototyping challenge at CEG, guided by industry professionals and academic experts.', 'hackz.png'],
      ['FRESHERS\u2019 DAY', 'A welcome to new students', 'The Freshers Day is an event conducted every year in January, to welcome new students into the department with a variety of fun and creative events that unleashes the knack of the students in various aspects. This event seeks to kick-start the relationship between junior and seniors, where the seniors provide a heartwarming welcome to the juniors and aspire to start working and learning with them. Piloting the interactive environment of seniors and juniors, it paves way for the juniors to explore themselves and unwrap their potential.', ''],
      ['ALUMNI MEET', 'An annual alumni gathering', 'The alumni meet conducted every year in December, is an event where the alumni of the department come together to promote and foster interaction amongst the alumni and the students. The event ushers communication between Students and alumni by directing them into multiple groups and a variety of fun and creative events follow where they work together. The alumni share their experiences which guide the students about the opportunities in industries and various other aspects in the real world. They also bring up various fruitful opportunities to the association.', ''],
    ].map(([name, subtitle, copy, image]) => (
      <HoloCard
        key={name}
        className="event-holo-card"
        alt={name}
        preset="bursts"
        foilColor="#7B1E3A"
        intensity={0.55}
        edgeSparkle={0.9}
        glare={0.45}
        tiltMax={8}
        hoverScale={1.02}
        radius={12}
        style={{ width: '100%', height: '100%' }}
      >
        <article className="event">
          {image && <img src={`/assets/${image}`} alt={`${name} logo`} loading="lazy" />}
          <h3>{name}</h3>
          <small>{subtitle}</small>
          <p>{copy}</p>
        </article>
      </HoloCard>
    ))}</div></section>
    <section id="sponsors" className="section"><SectionTitle>Our Sponsors</SectionTitle><div className="sponsor-carousel-wrap"><CircularCarousel items={sponsors.map((sponsor) => ({ src: sponsor.logo, alt: `${sponsor.name} logo`, title: sponsor.name }))} preset="cylinder" intro="rise" cardWidth={190} aspectRatio={166 / 110} curve={0} gap={18} speed={11} captions={false} depthFade={0} fadeColor="#F8F1E4" innerShade={0} className="sponsor-carousel" /></div></section>
    <section id="team" className="section"><SectionTitle>Team</SectionTitle><div className="team-flip-grid">{team.map((member) => (
      <FlipCard
        key={member.id}
        className="team-flip-card"
        ariaLabel={`${member.name}, ${member.designation}`}
        front={<img src={member.imgUrl} alt={member.name} className="team-flip-photo" loading="lazy" />}
        back={
          <div className="team-flip-back">
            <h3>{member.name}</h3>
            <p>{member.designation}</p>
          </div>
        }
        width={300}
        height={340}
        radius={14}
        background="#ffffff"
        color="#111111"
        shadowColor="#7B1E3A"
        shadowOpacity={0.3}
      />
    ))}</div></section>
    <section id="bearers" className="section"><span id="obs" className="anchor-alias" aria-hidden="true" /><SectionTitle>Office Bearers</SectionTitle><OfficeBearersGallery data={bearers} /></section>
  </main>;
}
export default Home;

