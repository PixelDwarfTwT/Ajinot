import { useState } from 'react';
import { EmptyState } from '../components/ui/EmptyState.jsx';
import { PageIntro } from '../components/PageIntro.jsx';
import { Seo } from '../components/ui/Seo.jsx';
import { usePortfolio } from '../services/usePortfolio.js';

const categories = ['All', 'Photography', 'Design', 'Organization', 'Education'];

export default function ExperiencePage() {
  const { portfolio } = usePortfolio();
  const experience = portfolio.experience
    .filter((item) => item.published !== false)
    .map((item, index) => ({ ...item, index, latestYear: Math.max(0, ...`${item.startDate || ''} ${item.endDate || ''}`.match(/20\d{2}/g)?.map(Number) || []) }))
    .sort((left, right) => right.latestYear - left.latestYear || left.index - right.index);
  const [activeCategory, setActiveCategory] = useState('All');
  const visible = activeCategory === 'All' ? experience : experience.filter((item) => item.category === activeCategory);
  return (
    <main id="top">
      <Seo title="Experience" description="Photography, design, organization, and education experience from AJINOT." />
      <PageIntro index="02" label="EXPERIENCE" title={<>Selected experience<span className="accent-dot">.</span></>} lede="A timeline across photography, design, education, and community work." />
      <section className="content-wrap experience-section" data-aos="fade-up">
        <div className="filter-row" aria-label="Experience categories">{categories.map((category) => <button className={`filter-pill ${activeCategory === category ? 'selected' : ''}`} key={category} type="button" onClick={() => setActiveCategory(category)}>{category}</button>)}</div>
        {visible.length ? <ol className="timeline">{visible.map((item) => <li className="timeline-item" key={item.id}><span className="timeline-marker" /><div className="timeline-date">{item.startDate}{item.endDate ? ` — ${item.endDate}` : ''}</div><article className="timeline-content"><div className="timeline-heading"><h2 className="type-h3">{item.title}</h2><span className="timeline-category">{item.category}</span></div><p className="type-small timeline-org">{item.organization}</p>{item.summary && <p className="type-body">{item.summary}</p>}{item.details?.length > 0 && <ul>{item.details.map((detail) => <li key={detail}>{detail}</li>)}</ul>}{item.tools?.length > 0 && <p className="timeline-tools">{item.tools.join(' / ')}</p>}</article></li>)}</ol> : <EmptyState label="EXPERIENCE" title="No entries in this category." description="Choose another category to view more of the timeline." />}
      </section>
    </main>
  );
}
