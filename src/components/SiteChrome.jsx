import { AnimatePresence, motion } from 'framer-motion';
import { Menu, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { ThemeToggle } from './ui/ThemeToggle.jsx';

const links = [
  { label: 'About Me', to: '/about' },
  { label: 'Experience', to: '/experience' },
  { label: 'Artwork', to: '/artwork', artwork: true },
  { label: 'Contact Me', to: '/contact' },
];

export function Navbar() {
  const [scrolled, setScrolled] = useState(window.scrollY > 20);
  const [open, setOpen] = useState(false);
  const location = useLocation();
  useEffect(() => {
    const updateScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', updateScroll, { passive: true });
    return () => window.removeEventListener('scroll', updateScroll);
  }, []);
  useEffect(() => setOpen(false), [location.pathname]);
  useEffect(() => {
    const oldOverflow = document.body.style.overflow;
    if (open) document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = oldOverflow; };
  }, [open]);
  useEffect(() => {
    if (!open) return undefined;
    const closeOnEscape = (event) => event.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', closeOnEscape);
    return () => window.removeEventListener('keydown', closeOnEscape);
  }, [open]);

  return (
    <>
      <header className={`site-header ${scrolled ? 'is-scrolled' : ''}`}>
        <div className="header-inner">
          <Link to="/" className="header-wordmark" aria-label="AJINOT home">AJINOT</Link>
          <nav className="desktop-nav" aria-label="Primary navigation">
            {links.map((link) => link.artwork ? (
              <details className="nav-dropdown" key={link.to}>
                <summary className={location.pathname.startsWith('/artwork') ? 'active' : ''}>Artwork <span aria-hidden="true">⌄</span></summary>
                <div className="dropdown-panel"><Link to="/artwork">All artwork</Link><Link to="/artwork/fotografi">Fotografi</Link><Link to="/artwork/design">Design</Link></div>
              </details>
            ) : (
              <NavLink key={link.to} to={link.to} className={({ isActive }) => isActive ? 'active' : ''}>{link.label}</NavLink>
            ))}
          </nav>
          <ThemeToggle />
          <button className="menu-toggle" type="button" aria-expanded={open} aria-controls="mobile-navigation" onClick={() => setOpen(!open)}>
            {open ? <><X size={18} /> Close</> : <><Menu size={18} /> Menu</>}
          </button>
        </div>
      </header>
      <AnimatePresence>
        {open && <motion.nav id="mobile-navigation" className="mobile-drawer" aria-label="Mobile navigation" initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.2 }}>
          <motion.div className="mobile-links" initial="closed" animate="open" exit="closed" variants={{ open: { transition: { staggerChildren: 0.06, delayChildren: 0.04 } }, closed: {} }}>
            {links.map((link, index) => <motion.div key={link.to} variants={{ open: { opacity: 1, y: 0 }, closed: { opacity: 0, y: 8 } }} transition={{ duration: 0.18 }}>
              <Link to={link.to} onClick={() => setOpen(false)} className={link.artwork && location.pathname.startsWith('/artwork') ? 'active' : ''}><span className="mobile-link-number">0{index + 1}</span>{link.label}</Link>
              {link.artwork && <div className="mobile-subnav"><Link to="/artwork/fotografi" onClick={() => setOpen(false)}>Fotografi</Link><Link to="/artwork/design" onClick={() => setOpen(false)}>Design</Link></div>}
            </motion.div>)}
          </motion.div>
        </motion.nav>}
      </AnimatePresence>
    </>
  );
}

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-inner">
        <div className="footer-top"><span className="footer-note">Steven / Ajinot · Photographer & Visual Designer</span></div>
        <div className="footer-bottom"><span>© {new Date().getFullYear()} AJINOT</span><div className="footer-links"><Link to="/about">About</Link><Link to="/artwork">Artwork</Link><Link to="/contact">Contact</Link><a href="#top">Back to top ↑</a></div></div>
      </div>
    </footer>
  );
}
