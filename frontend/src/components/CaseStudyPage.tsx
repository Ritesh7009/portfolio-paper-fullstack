import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { SITE_ORIGIN, type Project } from '../data/content';
import { SPRINGS } from '../lib/motion';
import { useModalScrollLock } from '../lib/useModalScrollLock';
import ArchitectureDiagram from './ArchitectureDiagram';
import CurrioTour from './CurrioTour';
import { ProjectVisual } from './CaseSheet';
import { JaggedEdge } from './ui';

function DetailPanel({
  title,
  count,
  defaultOpen = false,
  children,
}: {
  title: string;
  count?: number;
  defaultOpen?: boolean;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(defaultOpen);
  const reduce = useReducedMotion();
  return (
    <div className={`detail-panel${open ? ' open' : ''}`}>
      <button
        type="button"
        className="detail-panel-head"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
      >
        <span>
          {title}
          {count !== undefined ? ` (${count})` : ''}
        </span>
        <span className="detail-panel-icon" aria-hidden="true">
          {open ? '−' : '+'}
        </span>
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            className="detail-panel-body"
            initial={reduce ? { opacity: 0 } : { opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, height: 0 }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            style={{ overflow: 'hidden' }}
          >
            <div className="detail-panel-inner">{children}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function CaseStudyPage({
  project,
  nextProject,
  prevProject,
  onBack,
  onSelectProject,
}: {
  project: Project;
  nextProject: Project;
  prevProject: Project;
  onBack: () => void;
  onSelectProject: (id: string) => void;
}) {
  const reduce = useReducedMotion();
  const [zoomed, setZoomed] = useState(false);
  useModalScrollLock(zoomed);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
    const raf = requestAnimationFrame(() => {
      window.scrollTo({ top: 0, behavior: 'auto' });
      document.documentElement.scrollTop = 0;
    });
    setZoomed(false);

    const prevTitle = document.title;
    const descEl = document.querySelector('meta[name="description"]');
    const prevDesc = descEl?.getAttribute('content') ?? '';
    const canonicalEl = document.querySelector('link[rel="canonical"]');
    const prevCanonical = canonicalEl?.getAttribute('href') ?? `${SITE_ORIGIN}/`;

    const title = `${project.title} — ${project.subtitle} | Ritesh Choubey`;
    document.title = title;
    if (descEl) descEl.setAttribute('content', project.desc);
    if (canonicalEl) canonicalEl.setAttribute('href', `${SITE_ORIGIN}/projects/${project.id}/`);

    return () => {
      cancelAnimationFrame(raf);
      document.title = prevTitle;
      if (descEl) descEl.setAttribute('content', prevDesc);
      if (canonicalEl) canonicalEl.setAttribute('href', prevCanonical);
    };
  }, [project]);

  useEffect(() => {
    if (!zoomed) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setZoomed(false);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [zoomed]);

  return (
    <div className="case-page">
      <header className="case-topbar">
        <div className="frame case-topbar-inner">
          <a
            href="/#work"
            className="btn"
            onClick={(e) => {
              e.preventDefault();
              onBack();
            }}
          >
            ← Back to portfolio
          </a>
          <span className="case-topbar-brand">
            Ritesh <em>Choubey</em>
          </span>
        </div>
      </header>

      <main className="case-main">
        <article className="frame">
          <motion.header
            className="case-hero"
            initial={reduce ? false : { opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={SPRINGS.paper}
          >
            <p className="eyebrow">
              {`Case study / ${project.num} · ${project.status}`}
            </p>
            <h1>{project.title}</h1>
            <p className="case-subtitle">{project.subtitle}</p>
            <p className="case-overview">{project.overview}</p>

            <div className="case-hero-actions">
              {project.live && (
                <a className="btn btn-red" href={project.live} target="_blank" rel="noreferrer">
                  Open live demo ↗
                </a>
              )}
              {project.github && (
                <a className="btn btn-yellow" href={project.github} target="_blank" rel="noreferrer">
                  View source on GitHub ↗
                </a>
              )}
              <a
                href="/#contact"
                className="btn"
                onClick={(e) => {
                  e.preventDefault();
                  onBack();
                  window.setTimeout(() => {
                    document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' });
                  }, 120);
                }}
              >
                Discuss this system →
              </a>
            </div>
          </motion.header>

          {project.id === 'currio' ? <CurrioTour /> : (
          <motion.div className="browser-demo-frame" key={project.id}
            initial={reduce || document.documentElement.dataset.reduce === 'true' ? false : { rotateX: 9, transformPerspective: 1100, y: 28 }}
            whileInView={{ rotateX: 0, y: 0 }} viewport={{ once: true }}
            transition={{ duration: 0.55, ease: 'easeOut' }}>
            <div className="browser-demo-bar">
              <span className="browser-demo-url">
                {project.live ? project.live.replace(/^https?:\/\//, '') : `${project.id}.local`}
              </span>
              {project.screenshot && (
                <button
                  type="button"
                  className="browser-demo-zoom"
                  onClick={() => setZoomed(true)}
                  aria-label={`Enlarge ${project.title} screenshot`}
                >
                  Zoom ↗
                </button>
              )}
            </div>
            <div
              className="case-visual-frame in-browser"
              onClick={project.screenshot ? () => setZoomed(true) : undefined}
              style={project.screenshot ? { cursor: 'zoom-in' } : undefined}
            >
              <ProjectVisual project={project} />
            </div>
          </motion.div>
          )}

          <section className="case-section case-grid-two" aria-label="Problem and solution">
            <div className="case-card">
              <h2>The problem</h2>
              <p>{project.problem}</p>
            </div>
            <div className="case-card accent-yellow">
              <h2>The solution</h2>
              <p>{project.solution}</p>
            </div>
          </section>

          <section className="case-section" aria-label="System architecture">
            <p className="eyebrow">Architecture</p>
            <h2>System architecture</h2>
            <ArchitectureDiagram project={project} />
          </section>

          <section className="case-section case-grid-two" aria-label="Contributions and stack">
            <div className="case-card accent-paper">
              <h2>My contributions</h2>
              <p>{project.contribution}</p>
            </div>
            <div className="case-card">
              <h2>Technologies used</h2>
              <ul className="chip-row" aria-label="Technologies">
                {project.tech.map((t) => (
                  <li key={t} className="chip">
                    {t}
                  </li>
                ))}
              </ul>
            </div>
          </section>

          {/* Expandable engineering detail panels */}
          <section className="case-section" aria-label="Engineering deep dive">
            <p className="eyebrow">Deep dive</p>
            <h2>Engineering details</h2>
            <div className="detail-panel-stack">
              <DetailPanel title="Technical implementation" count={project.implementation.length} defaultOpen>
                <ul>
                  {project.implementation.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </DetailPanel>
              <DetailPanel title="Engineering challenges" count={project.challenges.length} defaultOpen>
                <ul>
                  {project.challenges.map((c) => (
                    <li key={c}>{c}</li>
                  ))}
                </ul>
              </DetailPanel>
              <DetailPanel title="Verified testing & status" count={project.outcomes.length} defaultOpen>
                <ul>
                  {project.outcomes.map((o) => (
                    <li key={o}>{o}</li>
                  ))}
                </ul>
                <p className="case-verification-note dark">{project.verification}</p>
              </DetailPanel>
            </div>
          </section>

          <nav className="case-pager" aria-label="Other projects">
            <a
              href={`/projects/${prevProject.id}/`}
              className="case-pager-link"
              onClick={(e) => {
                e.preventDefault();
                onSelectProject(prevProject.id);
              }}
            >
              <span className="eyebrow">← Previous</span>
              <strong>{prevProject.title}</strong>
            </a>
            <a
              href={`/projects/${nextProject.id}/`}
              className="case-pager-link right"
              onClick={(e) => {
                e.preventDefault();
                onSelectProject(nextProject.id);
              }}
            >
              <span className="eyebrow">Next project →</span>
              <strong>{nextProject.title}</strong>
            </a>
          </nav>
        </article>
      </main>

      <AnimatePresence>
        {zoomed && project.screenshot && (
          <motion.div
            className="lightbox-backdrop"
            data-lenis-prevent
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setZoomed(false)}
            role="dialog"
            aria-modal="true"
            aria-label={`${project.title} enlarged screenshot`}
          >
            <button
              type="button"
              className="sheet-close lightbox-close"
              onClick={() => setZoomed(false)}
              aria-label="Close screenshot preview"
            >
              ✕
            </button>
            <motion.img
              src={project.screenshot}
              alt={project.screenshotAlt ?? `${project.title} screenshot`}
              className="lightbox-img"
              initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.95 }}
              transition={SPRINGS.crisp}
              onClick={(e) => e.stopPropagation()}
            />
          </motion.div>
        )}
      </AnimatePresence>

      <JaggedEdge fill="var(--ink)" />
      <footer className="footer">
        <div className="frame footer-row">
          <span className="copy">{`© ${new Date().getFullYear()} Ritesh Choubey`}</span>
          <div className="footer-actions">
            <a
              href="/#work"
              className="btn"
              onClick={(e) => {
                e.preventDefault();
                onBack();
              }}
            >
              All projects ↑
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
