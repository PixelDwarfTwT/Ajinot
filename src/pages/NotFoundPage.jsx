import { ArrowLeft, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../components/ui/Button.jsx';
import { Seo } from '../components/ui/Seo.jsx';

export default function NotFoundPage() {
  const navigate = useNavigate();
  return (
    <main className="not-found content-wrap" id="top">
      <Seo title="Page not found" description="This page could not be found. Return to the AJINOT portfolio." noindex />
      <span className="eyebrow">ERROR / 404</span>
      <h1 className="type-display">This page went<br />off the grid<span className="accent-dot">.</span></h1>
      <p className="type-lede">The address may have changed, or the page may not exist.</p>
      <div className="not-found-actions"><Button onClick={() => navigate(-1)}><ArrowLeft size={15} /> Back</Button><Button to="/">Back to Home <ArrowRight size={15} /></Button></div>
    </main>
  );
}
