import { Link } from 'react-router-dom';

const styles = {
  primary: 'button-primary',
  ghost: 'button-ghost',
  light: 'button-light',
};

export function Button({ to, href, variant = 'primary', className = '', children, ...props }) {
  const classes = `button ${styles[variant] || styles.primary} ${className}`;
  if (to) return <Link className={classes} to={to} {...props}>{children}</Link>;
  if (href) return <a className={classes} href={href} {...props}>{children}</a>;
  return <button className={classes} type="button" {...props}>{children}</button>;
}

export function SubmitButton({ state = 'default', children = 'Send message', ...props }) {
  const labels = { default: children, sending: 'Sending…', sent: 'Message sent', error: 'Try again' };
  return (
    <button className={`submit-button submit-${state}`} type="submit" disabled={state === 'sending' || state === 'sent'} {...props}>
      {labels[state] || children}
    </button>
  );
}
