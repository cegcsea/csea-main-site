import { lazy, Suspense, useEffect, useState } from 'react';
import { Route, Routes } from 'react-router-dom';
import StampNavbar from './components/StampNavbar.jsx';
import Header from './components/Header.jsx';
import Footer from './components/Footer.jsx';
import Home from './pages/Home.jsx';
import CEGBlueprintBg from './CEGBlueprintBg.jsx';

const FormerTeam = lazy(() => import('./pages/FormerTeam.jsx'));
const GalleryPage = lazy(() => import('./pages/GalleryPage.jsx'));

const LOADER_DURATION_MS = 5000;

export default function App() {
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setIsLoaded(true);
    }, LOADER_DURATION_MS);

    return () => window.clearTimeout(timer);
  }, []);

  return (
    <>
      <CEGBlueprintBg
        loop={false}
        drawSeconds={4.5}
        navbarOffset={78}
        loaderPhase={!isLoaded}
      />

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