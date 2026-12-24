import { Link } from 'react-router-dom';

export function LogoMark({ className = '' }) {
  return (
    <span className={`logo-mark ${className}`} aria-hidden="true">
      <img className="logo-mark-image logo-mark-image-dark" src="/logo-ajinot-white.png" alt="" />
      <img className="logo-mark-image logo-mark-image-light" src="/logo-ajinot-black.png" alt="" />
    </span>
  );
}

export function Logo({ to = '/', onClick, className = '', brand = 'AJINOT', suffix = '' }) {
  return (
    <Link to={to} onClick={onClick} className={`logo inline-flex min-h-11 items-center gap-2 ${className}`} aria-label={`${brand} home`}>
      <LogoMark />
      <span>{brand}</span>
      {suffix && <span className="logo-suffix">{suffix}</span>}
    </Link>
  );
}
