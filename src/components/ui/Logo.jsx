import { Link } from 'react-router-dom';

export function Logo({ to = '/', onClick, className = '' }) {
  return (
    <Link to={to} onClick={onClick} className={`logo inline-flex min-h-11 items-center gap-2 ${className}`} aria-label="AJINOT home">
      <span className="logo-dot" aria-hidden="true" />
      <span>AJINOT</span>
    </Link>
  );
}

export function Monogram() {
  return (
    <svg className="monogram" viewBox="0 0 72 72" role="img" aria-label="AJINOT monogram">
      <path d="M13 58 35 13l23 45M21 42h29" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="square" strokeLinejoin="miter" />
      <circle cx="57" cy="14" r="5" fill="var(--accent)" />
    </svg>
  );
}
