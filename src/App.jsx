import { lazy, Suspense, useEffect, useState } from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';
import StampNavbar from './components/StampNavbar.jsx';
import Header from './components/Header.jsx';
import Footer from './components/Footer.jsx';
import Home from './pages/Home.jsx';
import CEGBlueprintBg from './CEGBlueprintBg.jsx';
import HourGlassLoader from './components/HourGlassLoader.jsx';
import LoaderPaperNote from './components/LoaderPaperNote.jsx';

const FormerTeam = lazy(() => import('./pages/FormerTeam.jsx'));
const GalleryPage = lazy(() => import('./pages/GalleryPage.jsx'));

const LOADER_DURATION_MS = 5000;
let hasPlayedLoader = false;

function ScrollToTop() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (!hash) {
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    }
  }, [pathname, hash]);

  return null;
}

export default function App() {
  const { pathname } = useLocation();
  const [isLoaded, setIsLoaded] = useState(hasPlayedLoader);
  const isHome = pathname === '/';

  useEffect(() => {
    if (hasPlayedLoader) return undefined;

    const timer = window.setTimeout(() => {
      hasPlayedLoader = true;
      setIsLoaded(true);
    }, LOADER_DURATION_MS);

    return () => window.clearTimeout(timer);
  }, []);

  return (
    <>
      <ScrollToTop />
      <HourGlassLoader duration={750} />
      <CEGBlueprintBg
        loop={false}
        drawSeconds={4.5}
        navbarOffset={78}
        loaderPhase={!isLoaded}
      />

      {!isLoaded && isHome && <LoaderPaperNote />}

      {isLoaded && (
        <>
          <StampNavbar />
          <div className="site-content">
            <Header />
            <Suspense
              fallback={
                <main className="route-loading" aria-live="polite">
                  Loading page…
                </main>
              }
            >
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/gallery" element={<GalleryPage />} />
                <Route path="/former-team" element={<FormerTeam />} />
                <Route path="*" element={<Home />} />
              </Routes>
            </Suspense>
            <Footer />
          </div>
        </>
      )}
    </>
  );
}