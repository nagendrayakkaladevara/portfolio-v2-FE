import { useEffect, useId, useState } from 'react';
import { createPortal } from 'react-dom';
import { ArrowLeft } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';

export type PhotoOrigin = { top: number; left: number; width: number; height: number };

type ProfilePhotoViewerProps = {
  src: string;
  name: string;
  role: string;
  origin: PhotoOrigin;
  onClose: () => void;
};

const travel = { duration: 0.42, ease: [0.22, 1, 0.36, 1] as const };

function frame(origin: PhotoOrigin, width: number, height: number) {
  const size = Math.min(width * 0.74, 340);
  const centerX = width / 2;
  const centerY = Math.min(height * 0.46, height / 2 - 8);
  return {
    size,
    left: centerX - size / 2,
    top: centerY - size / 2,
    fromX: origin.left + origin.width / 2 - centerX,
    fromY: origin.top + origin.height / 2 - centerY,
    fromScale: origin.width > 0 ? origin.width / size : 1,
  };
}

export function ProfilePhotoViewer({ src, name, role, origin, onClose }: ProfilePhotoViewerProps) {
  const reduce = useReducedMotion();
  const titleId = useId();
  const [viewport, setViewport] = useState(() => ({ width: window.innerWidth, height: window.innerHeight }));
  const place = frame(origin, viewport.width, viewport.height);
  const motionTravel = reduce ? { duration: 0 } : travel;

  useEffect(() => {
    const onResize = () => setViewport({ width: window.innerWidth, height: window.innerHeight });
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('resize', onResize);
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('resize', onResize);
      window.removeEventListener('keydown', onKey);
    };
  }, [onClose]);

  return createPortal(
    <motion.div className="profile-viewer" role="dialog" aria-modal="true" aria-labelledby={titleId} initial={{ opacity: 1 }} animate={{ opacity: 1 }} exit={{ opacity: 1 }}>
      <motion.button
        type="button"
        className="profile-viewer-scrim"
        aria-label="Close profile photo"
        onClick={onClose}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: reduce ? 0 : 0.32, ease: 'easeOut' }}
      />
      <motion.div
        className="profile-viewer-bar"
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, transition: { duration: reduce ? 0 : 0.12 } }}
        transition={{ duration: reduce ? 0 : 0.28, delay: reduce ? 0 : 0.16, ease: [0.22, 1, 0.36, 1] }}
      >
        <button type="button" className="profile-viewer-back" onClick={onClose} autoFocus aria-label="Back">
          <ArrowLeft size={22} />
        </button>
        <div>
          <p id={titleId}>{name}</p>
          <span>{role}</span>
        </div>
      </motion.div>
      <motion.div
        className="profile-viewer-photo"
        style={{ width: place.size, height: place.size, left: place.left, top: place.top }}
        initial={reduce ? { opacity: 0, scale: 0.96 } : { x: place.fromX, y: place.fromY, scale: place.fromScale }}
        animate={reduce ? { opacity: 1, scale: 1 } : { x: 0, y: 0, scale: 1 }}
        exit={reduce ? { opacity: 0, transition: { duration: 0 } } : { x: place.fromX, y: place.fromY, scale: place.fromScale }}
        transition={motionTravel}
      >
        <img src={src} alt="" draggable={false} />
      </motion.div>
    </motion.div>,
    document.body,
  );
}
