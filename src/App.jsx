import { lazy, Suspense } from 'react';
import { Route, Routes } from 'react-router-dom';
import Header from './components/Header.jsx';
import Footer from './components/Footer.jsx';
import Home from './pages/Home.jsx';
import CEGBlueprintBg from './CEGBlueprintBg.jsx';

const FormerTeam = lazy(() => import('./pages/FormerTeam.jsx'));
const GalleryPage = lazy(() => import('./pages/GalleryPage.jsx'));

export default function App() {
  return (
    <>
      <CEGBlueprintBg loop={false} drawSeconds={11} />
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
  );
}