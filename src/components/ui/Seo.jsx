import { Helmet } from 'react-helmet-async';

export function Seo({ title, description, noindex = false }) {
  const canonical = `${window.location.origin}${window.location.pathname}`;
  return (
    <Helmet>
      <title>{title} · AJINOT</title>
      <meta name="description" content={description} />
      <link rel="canonical" href={canonical} />
      <meta property="og:title" content={`${title} · AJINOT`} />
      <meta property="og:description" content={description} />
      <meta property="og:type" content="website" />
      <meta property="og:url" content={canonical} />
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={`${title} · AJINOT`} />
      <meta name="twitter:description" content={description} />
      {noindex && <meta name="robots" content="noindex, nofollow" />}
    </Helmet>
  );
}
