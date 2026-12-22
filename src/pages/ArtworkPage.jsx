import { ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { PageIntro } from '../components/PageIntro.jsx';
import { Seo } from '../components/ui/Seo.jsx';
import { usePortfolio } from '../services/usePortfolio.js';

export default function ArtworkPage() {
  const { portfolio } = usePortfolio();
  const photographyCollections = portfolio.photographyCollections.filter((item) => item.published !== false);
  const designItems = portfolio.designItems.filter((item) => item.published !== false);
  const gateways = [
    { title: 'Fotografi', to: '/artwork/fotografi', description: 'Portraits, celebrations, products, and live moments.', count: `${String(photographyCollections.length).padStart(2, '0')} COLLECTIONS`, image: photographyCollections[0]?.coverImage, alt: 'Selected AJINOT portrait photograph' },
    { title: 'Design', to: '/artwork/design', description: 'Automotive posters, event identity, and social design.', count: `${String(designItems.length).padStart(2, '0')} PROJECTS`, image: designItems[0]?.coverImage, alt: 'Selected AJINOT automotive poster' },
  ];
  return (
    <main id="top">
      <Seo title="Artwork" description="Explore photography and visual design by AJINOT." />
      <PageIntro index="03" label="ARTWORK" title={<>Made to be looked at<span className="accent-dot">.</span></>} lede="Photography and design, collected in two parts." />
      <section className="content-wrap gateway-grid" aria-label="Artwork categories">
        {gateways.map((gateway, index) => <Link className="gateway-card" to={gateway.to} key={gateway.to} data-aos="fade-up" data-aos-delay={index * 80}>
          <div className="gateway-image"><img src={gateway.image} alt={gateway.alt} loading="lazy" /><span className="gateway-count">{gateway.count}</span><span className="gateway-overlay"><span className="gateway-title">{gateway.title}</span><span className="gateway-description">{gateway.description}</span><span className="gateway-arrow" aria-hidden="true"><ArrowUpRight /></span></span></div>
          <div className="gateway-info"><span className="eyebrow">0{index + 1} / {gateway.count}</span><span>{gateway.title}</span><ArrowUpRight size={18} /></div>
        </Link>)}
      </section>
      <div className="content-wrap artwork-footer-note"><span className="eyebrow">ARTWORK / 02 COLLECTIONS</span><p className="type-small">A selection of photography and visual design by Steven / Ajinot.</p></div>
    </main>
  );
}
