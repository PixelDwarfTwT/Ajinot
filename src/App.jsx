import AOS from 'aos';
import 'aos/dist/aos.css';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { lazy, Suspense, useEffect } from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';
import { Footer, Navbar } from './components/SiteChrome.jsx';

const OpeningPage = lazy(() => import('./pages/OpeningPage.jsx'));
const AboutPage = lazy(() => import('./pages/AboutPage.jsx'));
const ExperiencePage = lazy(() => import('./pages/ExperiencePage.jsx'));
const ArtworkPage = lazy(() => import('./pages/ArtworkPage.jsx'));
const FotografiPage = lazy(() => import('./pages/FotografiPage.jsx'));
const CollectionPage = lazy(() => import('./pages/CollectionPage.jsx'));
const DesignPage = lazy(() => import('./pages/DesignPage.jsx'));
const ContactPage = lazy(() => import('./pages/ContactPage.jsx'));
const NotFoundPage = lazy(() => import('./pages/NotFoundPage.jsx'));
const AdminPage = lazy(() => import('./pages/AdminPage.jsx'));

function RouteView() {
  const location = useLocation();
  const isOpening = location.pathname === '/';
  const isAdmin = location.pathname === '/admin';
  useEffect(() => {
    AOS.init({
      duration: 600,
      easing: 'ease-out',
      once: true,
      offset: 40,
      disable: () => window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    });
    AOS.refresh();
  }, [location.pathname]);

  return (
    <>
      {!isOpening && !isAdmin && <Navbar />}
      <AnimatePresence mode="wait" initial={false}>
        <motion.div key={location.pathname} className={isOpening ? '' : 'page-main'} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -5 }} transition={{ duration: 0.22, ease: 'easeOut' }}>
          <Suspense fallback={<div className="route-loading" role="status">Loading page…</div>}>
            <Routes location={location}>
              <Route path="/" element={<OpeningPage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/experience" element={<ExperiencePage />} />
              <Route path="/artwork" element={<ArtworkPage />} />
              <Route path="/artwork/fotografi" element={<FotografiPage />} />
              <Route path="/artwork/fotografi/:id" element={<CollectionPage />} />
              <Route path="/artwork/design" element={<DesignPage />} />
              <Route path="/contact" element={<ContactPage />} />
              <Route path="/admin" element={<AdminPage />} />
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </Suspense>
          {!isOpening && !isAdmin && <Footer />}
        </motion.div>
      </AnimatePresence>
    </>
  );
}

export default function App() {
  return <MotionConfig reducedMotion="user"><RouteView /></MotionConfig>;
}
