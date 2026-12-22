import { SectionHeader } from './ui/SectionHeader.jsx';

export function PageIntro({ index, label, title, lede, children, className = '' }) {
  return (
    <section className={`page-intro content-wrap ${className}`} data-aos="fade-up">
      <SectionHeader index={index} label={label} />
      <div className="page-intro-content">
        <h1 className="type-h2">{title}</h1>
        {lede && <p className="type-lede page-lede">{lede}</p>}
        {children}
      </div>
    </section>
  );
}
