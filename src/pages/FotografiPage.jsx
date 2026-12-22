import { ArrowLeft, ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { PageIntro } from '../components/PageIntro.jsx';
import { Breadcrumbs } from '../components/ui/Breadcrumbs.jsx';
import { Seo } from '../components/ui/Seo.jsx';
import { usePortfolio } from '../services/usePortfolio.js';

export default function FotografiPage() {
  const { portfolio } = usePortfolio();
  const photographyCollections = portfolio.photographyCollections.filter((collection) => collection.published !== false);
  return (
    <main id="top">
      <Seo title="Fotografi" description="Six photography collections by AJINOT: model, cosplay, product, wedding, event, and vehicles." />
      <div className="content-wrap subpage-head"><Breadcrumbs items={[{ label: 'Artwork', to: '/artwork' }, { label: 'Fotografi' }]} /><Link className="back-link" to="/artwork"><ArrowLeft size={14} /> Back to Artwork</Link></div>
      <PageIntro index="03.1" label="FOTOGRAFI" title={<>Frames from here<span className="accent-dot">.</span></>} lede="People, events, products, and scenes from the camera." />
      <section className="content-wrap collections-grid" aria-label="Photography collections">
        {photographyCollections.map((collection) => <Link className="collection-card" to={`/artwork/fotografi/${collection.id}`} key={collection.id} data-aos="fade-up">
          <div className="collection-image"><img src={collection.coverImage} alt={`${collection.title} cover photograph`} loading="lazy" /><span className="collection-index">{collection.index}</span><span className="collection-count">{String(collection.photos.filter((photo) => photo.published !== false).length).padStart(2, '0')} FRAMES</span></div>
          <div className="collection-info"><div><h2 className="type-h3">{collection.title}</h2><p className="type-small">{collection.subtitle}</p></div><span className="collection-open" aria-hidden="true"><ArrowUpRight size={18} /></span></div>
        </Link>)}
      </section>
    </main>
  );
}
