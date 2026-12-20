import { motion, useReducedMotion } from 'framer-motion';
import { useEffect, useRef } from 'react';
import type { Project } from '../data/content';
import { useModalScrollLock } from '../lib/useModalScrollLock';
import ArchitectureDiagram from './ArchitectureDiagram';

/** Renders real verified project screenshots, or intentional designed paper plates using only verified case-study facts. */
export function ProjectVisual({ project, compact = false }: { project: Project; compact?: boolean }) {
  if (project.screenshot) {
    return (
      <img
        src={project.screenshot}
        alt={project.screenshotAlt ?? `${project.title} screenshot`}
        loading={compact ? 'lazy' : 'eager'}
        decoding="async"
        className="project-screenshot"
      />
    );
  }

  if (project.id === 'reposentry-ai') {
    const stages = project.architecture.nodes;
    return (
      <div
        className="designed-plate plate-reposentry"
        role="img"
        aria-label={`${project.title} — ${project.status}. Pipeline: ${stages.map((s) => s.label).join(' → ')}`}
      >
        <div className="dp-header">
          <span className="dp-kicker">GitLab CI Pipeline</span>
          <span className="plate-tag dp-tag-ink">{project.status}</span>
        </div>
        <div className="dp-pipeline" aria-hidden="true">
          {stages.map((node, i) => (
            <div key={node.id} className="dp-stage-wrap">
              <div className={`dp-node tone-${node.tone}`}>
                <span className="dp-node-idx">{`0${i + 1}`}</span>
                <strong>{node.label}</strong>
                <span>{node.sublabel}</span>
              </div>
              {i < stages.length - 1 && <span className="dp-arrow">→</span>}
            </div>
          ))}
        </div>
        <div className="dp-footer">
          <span>{project.tech.join(' · ')}</span>
          <span className="dp-loop">↺ Feedback to MR</span>
        </div>
      </div>
    );
  }

  if (project.id === 'shopaura') {
    const screens = project.architecture.nodes;
    return (
      <div
        className="designed-plate plate-shopaura"
        role="img"
        aria-label={`${project.title} — ${project.status}. Flow: ${screens.map((s) => s.label).join(' → ')}`}
      >
        <div className="dp-header">
          <span className="dp-kicker">Figma Mobile UI Spec</span>
          <span className="plate-tag">{project.status}</span>
        </div>
        <div className="dp-phones" aria-hidden="true">
          {screens.map((node, i) => (
            <div key={node.id} className="dp-phone-card">
              <div className="dp-phone-top">
                <span className="dp-phone-dot" />
                <span>{`0${i + 1}`}</span>
              </div>
              <div className={`dp-phone-body screen-${i}`}>
                <div className="dp-wire-block" />
                <div className="dp-wire-line w-full" />
                <div className="dp-wire-line w-short" />
              </div>
              <div className="dp-phone-foot">
                <strong>{node.label}</strong>
              </div>
            </div>
          ))}
        </div>
        <div className="dp-footer">
          <span>{project.tech.join(' · ')}</span>
          <span className="dp-loop">Concept Flow</span>
        </div>
      </div>
    );
  }

  return (
    <div className="concept-plate" role="img" aria-label={`${project.title} — ${project.status}`}>
      <span className="plate-tag">{project.status}</span>
      <strong>{project.title}</strong>
      <span className="plate-sub">{project.tech.slice(0, 4).join(' · ')}</span>
    </div>
  );
}

export default function CaseSheet({
  project,
  onClose,
  onOpenFullPage,
}: {
  project: Project;
  onClose: () => void;
  onOpenFullPage: (id: string) => void;
}) {
  const reduce = useReducedMotion();
  const closeRef = useRef<HTMLButtonElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);
  const skipRestoreRef = useRef(false);

  useModalScrollLock(true, skipRestoreRef);

  useEffect(() => {
    const previouslyFocused = document.activeElement as HTMLElement | null;
    closeRef.current?.focus({ preventScroll: true });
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
    return () => {
      document.removeEventListener('keydown', onKey);
      previouslyFocused?.focus?.({ preventScroll: true });
    };
  }, [onClose]);

  return (
    <>
      <motion.div
        className="sheet-backdrop"
        data-lenis-prevent
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        aria-hidden="true"
      />
      <motion.div
        ref={sheetRef}
        className="case-sheet"
        data-lenis-prevent
        role="dialog"
        aria-modal="true"
        aria-labelledby={`sheet-title-${project.id}`}
        initial={reduce ? { opacity: 0 } : { y: '104%', x: '-50%' }}
        animate={{ y: '0%', x: '-50%', opacity: 1 }}
        exit={reduce ? { opacity: 0 } : { y: '104%', x: '-50%' }}
        transition={{ type: 'spring', stiffness: 220, damping: 28 }}
      >
        <div className="sheet-handle" aria-hidden="true" />
        <button ref={closeRef} className="sheet-close" onClick={onClose} aria-label="Close case study preview">
          ✕
        </button>

        <p className="sheet-eyebrow">
          {`Case study / ${project.num} · ${project.status}`}
        </p>
        <h3 id={`sheet-title-${project.id}`}>{project.title}</h3>
        <p className="sheet-kind">{project.kind}</p>

        <div className="sheet-preview">
          <ProjectVisual project={project} />
        </div>

        <p className="sheet-desc">{project.overview}</p>

        <div className="sheet-two-col">
          <div>
            <h4>Problem</h4>
            <p>{project.problem}</p>
          </div>
          <div>
            <h4>My contribution</h4>
            <p>{project.contribution}</p>
          </div>
        </div>

        <ArchitectureDiagram project={project} />

        <div className="chip-row" aria-label="Technologies">
          {project.tech.map((t) => (
            <span key={t} className="chip">
              {t}
            </span>
          ))}
        </div>

        <div className="sheet-actions">
          <a
            href={`/projects/${project.id}/`}
            className="btn btn-yellow"
            onClick={(e) => {
              e.preventDefault();
              skipRestoreRef.current = true;
              onClose();
              onOpenFullPage(project.id);
            }}
          >
            Read full case study →
          </a>
          {project.live && (
            <a className="btn btn-red" href={project.live} target="_blank" rel="noreferrer">
              Live demo ↗
            </a>
          )}
          {project.github && (
            <a className="btn" href={project.github} target="_blank" rel="noreferrer">
              GitHub ↗
            </a>
          )}
        </div>
      </motion.div>
    </>
  );
}
