import { Fragment, useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import team from '../data/team.js';
import bearers from '../data/bearers.js';
import { sponsors } from '../data/site.js';
import SectionTitle from '../components/SectionTitle.jsx';
import CircularCarousel from '../components/CircularCarousel.jsx';
import DepthCarousel from '../components/DepthCarousel.jsx';
import OfficeBearersGallery from '../pages/OfficeBearersGallery.jsx';
import TeamDeck from '../components/TeamDeck.jsx';
import TiltedCard from '../components/TiltedCard.jsx';
import Envelope from '../components/Envelope.jsx';
import './Home.css';

import VintageTvAbout from '../components/VintageTvAbout.jsx';
import VintageRotaryPhone from '../components/VintageTelephoneOB.jsx';

function VisionCard({ text, index }) {
  const textRef = useRef(null);
  const [scrollState, setScrollState] = useState({ scrollable: false, progress: 0 });

  useEffect(() => {
    const el = textRef.current;
    if (!el) return undefined;

    const update = () => {
      const maxScroll = el.scrollHeight - el.clientHeight;
      if (maxScroll <= 2) {
        setScrollState({ scrollable: false, progress: 0 });
      } else {
        setScrollState({
          scrollable: true,
          progress: Math.min(1, Math.max(0, el.scrollTop / maxScroll)),
        });
      }
    };

    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, [text]);

  const handleScroll = (e) => {
    const el = e.currentTarget;
    const maxScroll = el.scrollHeight - el.clientHeight;
    if (maxScroll <= 2) return;
    setScrollState({
      scrollable: true,
      progress: Math.min(1, Math.max(0, el.scrollTop / maxScroll)),
    });
  };

  return (
    <div className="vintage-vision-card">
      <div className="vintage-vision-inner">
        <span className="vintage-vision-crest">CSEA · {index + 1}</span>
        <div className="vintage-vision-text-wrap">
          <p
            ref={textRef}
            className="vintage-vision-text"
            onScroll={handleScroll}
          >
            {text}
          </p>
          {scrollState.scrollable && (
            <div className="vintage-vision-glow-rail" aria-hidden="true">
              <span
                className="vintage-vision-glow-comet"
                style={{ '--scroll-progress': scrollState.progress }}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

const createVisionPage = (text, index) => <VisionCard text={text} index={index} />;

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
  { image: '/assets/sync_new.png', imageBackground: '#111', alt: 'SYNC symposium logo', title: 'SYNC', subtitle: 'Intra-college symposium', url: 'https://sync.cseaceg.org.in', description: 'Sync is an intra-college symposium hosted by the Department of Computer Science. The event identifies and nurtures talent through overnight hackathons, workshops, coding events, creative activities, and opportunities for inter-department collaboration.' },
  { image: "/assets/abacus'25_logo_black.png", imageBackground: '#fff', alt: 'ABACUS logo', title: 'ABACUS', subtitle: 'Annual technical symposium', url: 'https://abacus.org.in', description: 'The association’s annual technical symposium brings students from many colleges together for hackathons, workshops, all-night coding events, non-technical competitions, and professional seminars. It gives students a platform to showcase their technical skills and connect with internship opportunities.' },
  { image: '/assets/reach.png', imageBackground: '#111', alt: 'REACH event artwork', title: 'REACH', subtitle: 'Technical outreach initiative', url: 'https://reach.abacus.org.in', description: 'As part of ABACUS, CSEA organizes REACH to expand technical exposure and awareness among students across Tamil Nadu. Workshops, technical and non-technical events, and placement sessions create opportunities for learning and collaboration.' },
  { image: '/assets/hackz.png', imageBackground: '#111', alt: 'HackZ event artwork', title: 'HACKZ', subtitle: '24-hour national-level hackathon', url: 'https://hackz.cseaceg.org.in', description: 'HackZ brings students together to solve real-world challenges through technology and innovation. Teams progress from an online ideation round to an onsite 24-hour prototyping challenge at CEG, guided by industry professionals and academic experts.' },
  { image: '/assets/e.jpg', imageBackground: '#111', alt: 'Technology artwork for Rookie Fest (Freshers’ Day)', title: 'ROOKIE FEST', subtitle: "Freshers' Day", description: 'Freshers’ Day welcomes new students to the department with fun and creative activities. It helps juniors and seniors build relationships, learn from one another, and gives new students a friendly start at CEG.' },
  { image: '/assets/team.jpg', imageBackground: '#111', alt: 'Students collaborating for Alumni Meet', title: 'ALUMNI MEET', subtitle: 'An annual alumni gathering', description: 'The annual Alumni Meet brings department alumni and current students together to share experiences, build connections, and discuss opportunities in industry. Alumni guide students through conversations and collaborative activities.' },
];

function Home() {
  const location = useLocation();

  useEffect(() => {
    if (!location.hash) return undefined;

    const targetId = location.hash.slice(1);
    let attempts = 0;
    let rafId = 0;

    const scrollToHashTarget = () => {
      const targetEl = document.getElementById(targetId);
      if (targetEl) {
        const navHeight = document.querySelector('.stamp-navbar')?.offsetHeight || 84;
        const top = targetEl.getBoundingClientRect().top + window.scrollY - navHeight - 12;
        window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
        return;
      }

      if (attempts < 20) {
        attempts += 1;
        rafId = requestAnimationFrame(scrollToHashTarget);
      }
    };

    const timer = window.setTimeout(scrollToHashTarget, 80);
    return () => {
      window.clearTimeout(timer);
      cancelAnimationFrame(rafId);
    };
  }, [location.pathname, location.hash]);

  return (
    <main>
      <section id="about" className="section">
        <SectionTitle>About</SectionTitle>
        <VintageTvAbout />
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
          autoplayDelay={5000}
          loop
          showControls
          showIndicators
        />
      </section>

      <section id="sponsors" className="section">
        <SectionTitle>Our Sponsors</SectionTitle>
        <div className="sponsor-carousel-wrap">
          <CircularCarousel
            items={sponsors.map((sponsor) => ({
              src: sponsor.logo,
              alt: `${sponsor.name} logo`,
              title: sponsor.name,
            }))}
            preset="cylinder"
            intro="rise"
            cardWidth={190}
            aspectRatio={166 / 110}
            curve={0}
            gap={18}
            speed={1}
            captions={false}
            depthFade={0}
            fadeColor="#F8F1E4"
            innerShade={0}
            className="sponsor-carousel"
          />
        </div>
      </section>

      <section id="team" className="section">
        <SectionTitle>Team</SectionTitle>
        <TeamDeck members={team} />
      </section>

      <section id="bearers" className="section">
        <SectionTitle>Office Bearers</SectionTitle>
        <VintageRotaryPhone />
      </section>
    </main>
  );
}

export default Home;