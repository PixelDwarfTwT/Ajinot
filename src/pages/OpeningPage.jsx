import { motion } from 'framer-motion';
import { ArrowDownRight, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { usePortfolio } from '../services/usePortfolio.js';
import { Button } from '../components/ui/Button.jsx';
import { Logo, LogoMark } from '../components/ui/Logo.jsx';
import { ThemeToggle } from '../components/ui/ThemeToggle.jsx';
import { Seo } from '../components/ui/Seo.jsx';

const nav = [
  { title: 'About Me', to: '/about', number: '01' },
  { title: 'Experience', to: '/experience', number: '02' },
  { title: 'Artwork', to: '/artwork', number: '03' },
  { title: 'Contact Me', to: '/contact', number: '04' },
];

const sequence = {
  hidden: {},
  show: { transition: { staggerChildren: 0.11, delayChildren: 0.15 } },
};
const itemMotion = {
  hidden: { opacity: 0, y: 12 },
  show: { opacity: 1, y: 0, transition: { duration: 0.35, ease: 'easeOut' } },
};

export default function OpeningPage() {
  const { portfolio } = usePortfolio();
  const about = portfolio.about;
  return (
    <main className="opening-page" id="top">
      <Seo title="Portfolio" description="Portfolio of Steven Ilya Suprayoga — photographer and visual designer." />
      <div className="opening-top"><Logo brand={about.brand || 'AJINOT'} className="opening-brand" suffix="/ PORTFOLIO" /><div className="opening-top-meta"><span className="eyebrow">PERSONAL ARCHIVE · 2026</span><ThemeToggle /></div></div>
      <div className="opening-center">
        <motion.div className="opening-monogram" initial={{ opacity: 0, scale: 0.92 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.35, ease: 'easeOut' }}><LogoMark /></motion.div>
        <motion.div className="opening-copy" variants={sequence} initial="hidden" animate="show">
          <motion.p className="eyebrow" variants={itemMotion}>VISUAL PRACTICE / PORTFOLIO</motion.p>
          <motion.h1 className="type-display" variants={itemMotion}>{about.name}<span className="accent-dot">.</span></motion.h1>
          <motion.p className="type-lede opening-tagline" variants={itemMotion}>{about.tagline}</motion.p>
          <motion.div className="opening-actions" variants={itemMotion}><Button to="/about">Enter <ArrowRight size={15} /></Button><span className="opening-note">No wait · explore at your own pace</span></motion.div>
        </motion.div>
      </div>
      <motion.nav className="opening-nav" aria-label="Quick navigation" variants={sequence} initial="hidden" animate="show">
        {nav.map((link) => <motion.div key={link.to} variants={itemMotion}><Link className="opening-nav-link" to={link.to}><span className="opening-nav-number">{link.number}</span><span>{link.title}</span><ArrowDownRight size={16} /></Link></motion.div>)}
      </motion.nav>
      <div className="opening-foot"><span>DESIGN · PHOTOGRAPHY · DIGITAL</span><span>SCROLL NOT REQUIRED <span aria-hidden="true">↘</span></span></div>
    </main>
  );
}
