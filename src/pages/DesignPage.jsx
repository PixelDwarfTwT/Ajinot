import { useMemo, useState } from 'react';
import { ArrowLeft, ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { PageIntro } from '../components/PageIntro.jsx';
import { Breadcrumbs } from '../components/ui/Breadcrumbs.jsx';
import { DesignModal } from '../components/ui/DesignModal.jsx';
import { EmptyState } from '../components/ui/EmptyState.jsx';
import { Seo } from '../components/ui/Seo.jsx';
import { usePortfolio } from '../services/usePortfolio.js';

export default function DesignPage() {
  const { portfolio } = usePortfolio();
  const designItems = portfolio.designItems.filter((item) => item.published !== false);
  const [category, setCategory] = useState('All');
  const [selected, setSelected] = useState(null);
  const categories = useMemo(() => ['All', ...new Set(designItems.map((item) => item.category).filter(Boolean))], [designItems]);
  const visible = category === 'All' ? designItems : designItems.filter((item) => item.category === category);
  return (
    <main id="top">
      <Seo title="Design" description="Selected graphic design by AJINOT, including automotive posters, event branding, and social media design." />
      <div className="content-wrap subpage-head"><Breadcrumbs items={[{ label: 'Artwork', to: '/artwork' }, { label: 'Design' }]} /><Link className="back-link" to="/artwork"><ArrowLeft size={14} /> Back to Artwork</Link></div>
      <PageIntro index="03.2" label="DESIGN" title={<>Design studies<span className="accent-dot">.</span></>} lede="Automotive posters, event visuals, and social media design." />
      <section className="content-wrap design-section">
        <div className="filter-row" aria-label="Design categories">{categories.map((item) => <button className={`filter-pill ${category === item ? 'selected' : ''}`} key={item} type="button" onClick={() => setCategory(item)}>{item}</button>)}</div>
        {visible.length ? <div className="design-grid">{visible.map((item) => <button className="design-card" key={item.id} type="button" onClick={() => setSelected(item)}><span className="design-image"><img src={item.coverImage} alt={`${item.title} design`} loading="lazy" /></span><span className="design-card-info"><span><strong className="type-h3">{item.title}</strong><small>{item.category}{item.year ? ` · ${item.year}` : ''}</small></span><ArrowUpRight size={18} /></span></button>)}</div> : <EmptyState label="DESIGN" title="No projects in this category." description="Choose another category to view more design work." />}
      </section>
      <DesignModal item={selected} onClose={() => setSelected(null)} />
    </main>
  );
}
