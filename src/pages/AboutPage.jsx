import { ArrowDownRight, ArrowUpRight, Camera, Layers3, Timer } from 'lucide-react';
import { Button } from '../components/ui/Button.jsx';
import { SectionHeader } from '../components/ui/SectionHeader.jsx';
import { Seo } from '../components/ui/Seo.jsx';
import { usePortfolio } from '../services/usePortfolio.js';
import { safeHttpsUrl } from '../services/safeUrls.js';

export default function AboutPage() {
  const { portfolio } = usePortfolio();
  const { about, photographyCollections, designItems, experience } = portfolio;
  const cvUrl = safeHttpsUrl(about.cvUrl);
  const metrics = [
    { icon: Timer, value: about.yearsActive || '—', label: 'Years active' },
    { icon: Camera, value: String(photographyCollections.filter((item) => item.published !== false).length).padStart(2, '0'), label: 'Photo collections' },
    { icon: Layers3, value: String(designItems.filter((item) => item.published !== false).length).padStart(2, '0'), label: 'Design works' },
    { icon: ArrowUpRight, value: String(experience.filter((item) => item.published !== false).length).padStart(2, '0'), label: 'Experience entries' },
  ];

  return (
    <main id="top">
      <Seo title="About Me" description={`Meet ${about.name}, photographer and visual designer.`} />
      <section className="about-hero content-wrap" data-aos="fade-up">
        <SectionHeader index="01" label="ABOUT ME" />
        <div className="about-layout">
          <div className="about-portrait-wrap"><img className="about-portrait" src={about.avatar} alt={`Portrait placeholder for ${about.name}`} /><span className="portrait-caption">{about.brand} / PROFILE</span></div>
          <div className="about-copy">
            <p className="eyebrow">PHOTOGRAPHY / VISUAL DESIGN</p>
            <h1 className="type-display about-name">{about.name}<span className="accent-dot">.</span></h1>
            <p className="type-lede about-role">{about.role}</p>
            <p className="type-body about-bio">{about.bio}</p>
            {about.quote && <blockquote className="about-quote"><span aria-hidden="true">“</span><p className="type-body">{about.quote}</p></blockquote>}
            <div className="focus-block"><span className="eyebrow">FOCUS AREAS</span><div className="chip-list">{(about.highlights || []).map((tag) => <span className="focus-chip" key={tag}>{tag}</span>)}</div></div>
            <div className="about-actions"><Button to="/artwork">Explore Artwork <ArrowUpRight size={15} /></Button><Button to="/experience" variant="ghost">View Experience <ArrowUpRight size={15} /></Button>{cvUrl && <a className="text-link" href={cvUrl} target="_blank" rel="noopener noreferrer">Download CV <ArrowUpRight size={15} /></a>}</div>
          </div>
        </div>
      </section>
      <section className="about-metrics content-wrap" aria-label="Portfolio summary metrics" data-aos="fade-up">
        <div className="metrics-intro"><span className="eyebrow">AJINOT / IN NUMBERS</span><h2 className="type-h3">Creative work, collected over time.</h2></div>
        <div className="metrics-grid">{metrics.map(({ icon: Icon, value, label }) => <div className="metric-card" key={label}><span className="metric-icon"><Icon size={16} /></span><span className="type-stat">{value}</span><span className="metric-label">{label}</span></div>)}</div>
      </section>
      <section className="about-next content-wrap" data-aos="fade-up"><SectionHeader index="02" label="EXPLORE" /><div className="about-next-links"><Button to="/artwork" variant="ghost">Browse the artwork <ArrowDownRight size={16} /></Button><Button to="/experience" variant="ghost">See experience <ArrowDownRight size={16} /></Button></div></section>
    </main>
  );
}
