import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { useEffect } from 'react';

export function Lightbox({ items, index, onChange, onClose }) {
  const item = items[index];
  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (event) => {
      if (event.key === 'Escape') onClose();
      if (event.key === 'ArrowLeft' && items.length > 1) onChange((index - 1 + items.length) % items.length);
      if (event.key === 'ArrowRight' && items.length > 1) onChange((index + 1) % items.length);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [index, items.length, onChange, onClose]);

  return (
    <AnimatePresence>
      <motion.div className="lightbox-backdrop" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && onClose()} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
        <motion.div className="lightbox-panel" role="dialog" aria-modal="true" aria-label="Artwork viewer" initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.98 }} transition={{ duration: 0.22 }}>
          <button className="icon-button lightbox-close" type="button" onClick={onClose} aria-label="Close artwork viewer"><X size={20} /></button>
          {items.length > 1 && <button className="icon-button lightbox-prev" type="button" onClick={() => onChange((index - 1 + items.length) % items.length)} aria-label="Previous image"><ChevronLeft /></button>}
          <figure className="lightbox-figure">
            <img src={item.src} alt={item.alt} />
            {item.caption && <figcaption>{item.caption}</figcaption>}
          </figure>
          {items.length > 1 && <button className="icon-button lightbox-next" type="button" onClick={() => onChange((index + 1) % items.length)} aria-label="Next image"><ChevronRight /></button>}
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
