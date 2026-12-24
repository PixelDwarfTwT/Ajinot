export function SectionHeader({ label, index, className = '' }) {
  return (
    <div className={`section-header ${className}`}>
      <span className="section-label">{index} · {label}</span>
      <span className="section-index">/ {String(index).padStart(2, '0')}</span>
    </div>
  );
}
