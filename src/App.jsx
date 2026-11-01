import { Route, Routes } from 'react-router-dom';
import Header from './components/Header.jsx';
import Footer from './components/Footer.jsx';
import Home from './pages/Home.jsx';
import FormerTeam from './pages/FormerTeam.jsx';
export default function App() { return <><Header /><Routes><Route path="/" element={<Home />} /><Route path="/former-team" element={<FormerTeam />} /><Route path="*" element={<Home />} /></Routes><Footer /></>; }
