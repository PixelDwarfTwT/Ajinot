import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { useEffect, useState } from 'react';

export function DesignModal({ item, onClose }) {
  const [imageIndex, setImageIndex] = useState(0);
  const images = item?.images?.length ? item.images : item ? [item.coverImage] : [];
  useEffect(() => {
    if (!item) return undefined;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (event) => event.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [item, onClose]);

  return (
    <AnimatePresence>
      {item && <motion.div className="lightbox-backdrop" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && onClose()} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
        <motion.section className="design-modal" role="dialog" aria-modal="true" aria-label={`${item.title} details`} initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.98 }}>
          <button className="icon-button modal-close" type="button" onClick={onClose} aria-label="Close design details"><X size={20} /></button>
          <div className="design-modal-image"><img src={images[imageIndex]} alt={`${item.title}, image ${imageIndex + 1}`} />{images.length > 1 && <div className="carousel-controls"><button className="icon-button" type="button" onClick={() => setImageIndex((imageIndex - 1 + images.length) % images.length)} aria-label="Previous design image"><ChevronLeft /></button><button className="icon-button" type="button" onClick={() => setImageIndex((imageIndex + 1) % images.length)} aria-label="Next design image"><ChevronRight /></button></div>}</div>
          <div className="design-modal-copy"><span className="eyebrow">{item.category} · {item.year}</span><h2 className="type-h3">{item.title}</h2><p className="type-body">{item.description}</p><p className="type-small">{item.tools?.join(' / ')}</p></div>
        </motion.section>
      </motion.div>}
    </AnimatePresence>
  );
}
