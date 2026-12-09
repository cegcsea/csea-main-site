import { lazy, Suspense, useState } from 'react';
import { Route, Routes } from 'react-router-dom';
import Header from './components/Header.jsx';
import Footer from './components/Footer.jsx';
import GridScan from './components/GridScan.jsx';
import Loader from './components/Loader.jsx';
import Home from './pages/Home.jsx';
const FormerTeam = lazy(() => import('./pages/FormerTeam.jsx'));
const GalleryPage = lazy(() => import('./pages/GalleryPage.jsx'));
export default function App() {
  const [introComplete, setIntroComplete] = useState(false);

  return <>
    <GridScan className="site-grid-scan-background" linesColor="#4d4757" scanColor="#7B1E3A" cells={8} depth={3} scanDuration={2.4} scanDelay={1.6} clickEffect="ping" lightMode />
    {!introComplete && <Loader onComplete={() => setIntroComplete(true)} />}
    {introComplete && <div className="site-content"><Header /><Suspense fallback={<main className="route-loading" aria-live="polite">Loading page…</main>}><Routes><Route path="/" element={<Home />} /><Route path="/gallery" element={<GalleryPage />} /><Route path="/former-team" element={<FormerTeam />} /><Route path="*" element={<Home />} /></Routes></Suspense><Footer /></div>}
  </>;
}
