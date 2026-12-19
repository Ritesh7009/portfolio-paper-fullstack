import { motion, useReducedMotion } from 'framer-motion';
import { useEffect, useRef } from 'react';
import type { Project } from '../data/content';

export function LivePreview({ project, scale }: { project: Project; scale: number }) {
  if (!project.live) {
    return (
      <div className="concept-plate" role="img" aria-label={`${project.title} — concept plate`}>
        <span>
          {project.title}
          <br />
          Concept plate — Webflow · Figma
        </span>
      </div>
    );
  }
  return (
    <iframe
      src={project.live}
      title={`${project.title} live site preview`}
      loading="lazy"
      sandbox="allow-scripts allow-same-origin"
      style={{ transform: `scale(${scale})` }}
      tabIndex={-1}
      aria-hidden="true"
    />
  );
}

export default function CaseSheet({ project, onClose }: { project: Project; onClose: () => void }) {
  const reduce = useReducedMotion();
  const closeRef = useRef<HTMLButtonElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const previouslyFocused = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'Tab' && sheetRef.current) {
        const focusables = sheetRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled])',
        );
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last?.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first?.focus();
        }
      }
    };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
      previouslyFocused?.focus?.();
    };
  }, [onClose]);

  return (
    <>
      <motion.div
        className="sheet-backdrop"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        aria-hidden="true"
      />
      <motion.div
        ref={sheetRef}
        className="case-sheet"
        role="dialog"
        aria-modal="true"
        aria-label={`${project.title} case study`}
        initial={reduce ? { opacity: 0 } : { y: '105%', x: '-50%' }}
        animate={{ y: '0%', x: '-50%', opacity: 1 }}
        exit={reduce ? { opacity: 0 } : { y: '105%', x: '-50%' }}
        transition={{ type: 'spring', stiffness: 210, damping: 27 }}
        drag="y"
        dragConstraints={{ top: 0, bottom: 0 }}
        dragElastic={{ top: 0, bottom: 0.55 }}
        onDragEnd={(_, info) => {
          if (info.offset.y > 110 || info.velocity.y > 650) onClose();
        }}
      >
        <div className="sheet-handle" aria-hidden="true" />
        <button ref={closeRef} className="sheet-close" onClick={onClose} aria-label="Close case study">
          ✕
        </button>
        <p className="sheet-eyebrow">Case study / {project.num}</p>
        <motion.h3 layoutId={`project-title-${project.num}`}>{project.title}</motion.h3>
        <p className="sheet-kind">{project.kind}</p>
        <div className="sheet-preview">
          <LivePreview project={project} scale={0.6} />
        </div>
        <p className="sheet-desc">{project.desc}</p>
        <div className="chip-row" aria-label="Technologies">
          {project.tech.map((t, i) => (
            <motion.span
              key={t}
              className="chip"
              initial={reduce ? false : { opacity: 0, y: 14, rotate: -3 }}
              animate={{ opacity: 1, y: 0, rotate: 0 }}
              transition={{ type: 'spring', stiffness: 260, damping: 18, delay: 0.15 + i * 0.045 }}
            >
              {t}
            </motion.span>
          ))}
        </div>
        <div className="sheet-actions">
          {project.live && (
            <a className="btn btn-red" href={project.live} target="_blank" rel="noreferrer">
              Open live site ↗
            </a>
          )}
          {project.github && (
            <a className="btn" href={project.github} target="_blank" rel="noreferrer">
              View GitHub ↗
            </a>
          )}
        </div>
      </motion.div>
    </>
  );
}
