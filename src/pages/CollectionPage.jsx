import { useState } from 'react';
import { ArrowLeft, ArrowRight, MapPin } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { Breadcrumbs } from '../components/ui/Breadcrumbs.jsx';
import { Lightbox } from '../components/ui/Lightbox.jsx';
import { PageIntro } from '../components/PageIntro.jsx';
import { Seo } from '../components/ui/Seo.jsx';
import NotFoundPage from './NotFoundPage.jsx';
import { usePortfolio } from '../services/usePortfolio.js';

export default function CollectionPage() {
  const { id } = useParams();
  const { portfolio } = usePortfolio();
  const [lightboxIndex, setLightboxIndex] = useState(null);
  const photographyCollections = portfolio.photographyCollections.filter((item) => item.published !== false);
  const collectionIndex = photographyCollections.findIndex((item) => item.id === id);
  if (collectionIndex < 0) return <NotFoundPage />;
  const collection = photographyCollections[collectionIndex];
  const photos = collection.photos.filter((photo) => photo.published !== false);
  const previous = photographyCollections.length > 1 ? photographyCollections[(collectionIndex - 1 + photographyCollections.length) % photographyCollections.length] : null;
  const next = photographyCollections.length > 1 ? photographyCollections[(collectionIndex + 1) % photographyCollections.length] : null;
  return (
    <main id="top">
      <Seo title={collection.title} description={`${collection.title}, a photography collection by AJINOT.`} />
      <div className="content-wrap subpage-head"><Breadcrumbs items={[{ label: 'Artwork', to: '/artwork' }, { label: 'Fotografi', to: '/artwork/fotografi' }, { label: collection.title }]} /><Link className="back-link" to="/artwork/fotografi"><ArrowLeft size={14} /> All collections</Link></div>
      <PageIntro index={collection.index} label="FOTOGRAFI / COLLECTION" title={collection.title} lede={collection.description}>
        <div className="collection-meta"><span>COLLECTION {collection.index} / {String(photographyCollections.length).padStart(2, '0')}</span>{collection.date && <span>{collection.date}</span>}{collection.location && <span><MapPin size={12} />{collection.location}</span>}</div>
      </PageIntro>
      {photos.length ? <section className="content-wrap photo-gallery" aria-label={`${collection.title} gallery`}>
        {photos.map((photo, index) => <button className="photo-frame" key={photo.id} type="button" onClick={() => setLightboxIndex(index)} aria-label={`Open image ${index + 1}: ${photo.alt}`} data-aos="fade-up"><span className="photo-frame-image"><img src={photo.src} alt={photo.alt} loading="lazy" /></span><span className="photo-caption"><span>{photo.caption}</span><span>VIEW ↗</span></span></button>)}
      </section> : <div className="content-wrap empty-gallery"><p className="eyebrow">NO IMAGES YET</p><p className="type-body">Add photographs to this collection in src/data/photography.js.</p></div>}
      <nav className="content-wrap collection-pagination" aria-label="Collection navigation">
        {previous ? <Link to={`/artwork/fotografi/${previous.id}`}><ArrowLeft size={16} /><span><small>PREVIOUS COLLECTION</small>{previous.title}</span></Link> : <Link to="/artwork/fotografi"><ArrowLeft size={16} /><span><small>BACK TO COLLECTIONS</small>Fotografi</span></Link>}
        {next ? <Link to={`/artwork/fotografi/${next.id}`} className="pagination-next"><span><small>NEXT COLLECTION</small>{next.title}</span><ArrowRight size={16} /></Link> : <Link to="/artwork/fotografi" className="pagination-next"><span><small>BACK TO COLLECTIONS</small>Fotografi</span><ArrowRight size={16} /></Link>}
      </nav>
      {lightboxIndex !== null && <Lightbox items={photos} index={lightboxIndex} onChange={setLightboxIndex} onClose={() => setLightboxIndex(null)} />}
    </main>
  );
}
