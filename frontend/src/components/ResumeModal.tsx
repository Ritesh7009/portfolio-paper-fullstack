import { motion, useReducedMotion } from 'framer-motion';
import { useEffect, useRef } from 'react';
import { PROFILE } from '../data/content';
import { SPRINGS } from '../lib/motion';
import { useModalScrollLock } from '../lib/useModalScrollLock';

/**
 * Interactive PDF Resume Viewer modal.
 * Displays the original verified PDF without modifying it, with direct Download & Print-CV actions.
 */
export default function ResumeModal({
  onClose,
  motionOff,
}: {
  onClose: () => void;
  motionOff: boolean;
}) {
  const sysReduce = useReducedMotion();
  const reduce = Boolean(sysReduce) || motionOff;
  const closeRef = useRef<HTMLButtonElement>(null);
  const modalRef = useRef<HTMLDivElement>(null);

  useModalScrollLock(true);

  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null;
    closeRef.current?.focus({ preventScroll: true });

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
      if (e.key === 'Tab' && modalRef.current) {
        const focusables = modalRef.current.querySelectorAll<HTMLElement>(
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
    return () => {
      document.removeEventListener('keydown', onKey);
      prev?.focus?.({ preventScroll: true });
    };
  }, [onClose]);

  return (
    <motion.div
      className="pong-backdrop"
      data-lenis-prevent
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
    >
      <motion.div
        ref={modalRef}
        className="resume-modal"
        data-lenis-prevent
        role="dialog"
        aria-modal="true"
        aria-label="Resume viewer"
        initial={reduce ? { opacity: 0 } : { opacity: 0, y: 36, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={reduce ? { opacity: 0 } : { opacity: 0, y: 24, scale: 0.98 }}
        transition={SPRINGS.tactile}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          ref={closeRef}
          type="button"
          className="sheet-close"
          onClick={onClose}
          aria-label="Close resume viewer"
        >
          ✕
        </button>

        <p className="sheet-eyebrow">Verified PDF · {PROFILE.fullName}</p>
        <h3>Resume</h3>

        <div className="resume-actions">
          <a
            href={PROFILE.resumePath}
            download="Ritesh_Choubey_Resume.pdf"
            className="btn btn-yellow"
          >
            Download PDF ↓
          </a>
          <a href="/api/cv" target="_blank" rel="noreferrer" className="btn">
            Open HTML CV ↗
          </a>
          <a href={PROFILE.resumePath} target="_blank" rel="noreferrer" className="btn">
            Open PDF in tab ↗
          </a>
        </div>

        <div className="resume-frame-wrap">
          <object
            data={`${PROFILE.resumePath}#view=FitH`}
            type="application/pdf"
            className="resume-frame"
            aria-label="Ritesh Choubey Resume PDF preview"
          >
            <div className="resume-fallback">
              <p>Inline PDF preview isn&apos;t supported in this browser view.</p>
              <a
                href={PROFILE.resumePath}
                download="Ritesh_Choubey_Resume.pdf"
                className="btn btn-red"
              >
                Download Ritesh_Choubey_Resume.pdf ↓
              </a>
            </div>
          </object>
        </div>
      </motion.div>
    </motion.div>
  );
}
