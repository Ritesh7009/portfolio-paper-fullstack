import { motion, useReducedMotion } from 'framer-motion';
import { useEffect } from 'react';
import { SITE_ORIGIN, type Project } from '../data/content';
import ArchitectureDiagram from './ArchitectureDiagram';
import { ProjectVisual } from './CaseSheet';
import { JaggedEdge } from './ui';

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

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });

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
      document.title = prevTitle;
      if (descEl) descEl.setAttribute('content', prevDesc);
      if (canonicalEl) canonicalEl.setAttribute('href', prevCanonical);
    };
  }, [project]);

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
            transition={{ type: 'spring', stiffness: 150, damping: 22 }}
          >
            <p className="eyebrow">
              Case study / {project.num} · {project.status}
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

          <div className="case-visual-frame">
            <ProjectVisual project={project} />
          </div>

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

          <section className="case-section case-grid-two" aria-label="Technical implementation and contributions">
            <div className="case-card">
              <h2>Technical implementation</h2>
              <ul>
                {project.implementation.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
            <div className="case-card accent-paper">
              <h2>My contributions</h2>
              <p>{project.contribution}</p>
              <h3 className="case-subhead">Technologies used</h3>
              <ul className="chip-row" aria-label="Technologies">
                {project.tech.map((t) => (
                  <li key={t} className="chip">
                    {t}
                  </li>
                ))}
              </ul>
            </div>
          </section>

          <section className="case-section case-grid-two" aria-label="Engineering challenges and verified results">
            <div className="case-card">
              <h2>Engineering challenges</h2>
              <ul>
                {project.challenges.map((c) => (
                  <li key={c}>{c}</li>
                ))}
              </ul>
            </div>
            <div className="case-card accent-ink">
              <h2>Verified testing &amp; status</h2>
              <ul>
                {project.outcomes.map((o) => (
                  <li key={o}>{o}</li>
                ))}
              </ul>
              <p className="case-verification-note">{project.verification}</p>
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

      <JaggedEdge fill="#16130e" />
      <footer className="footer">
        <div className="frame footer-row">
          <span className="copy">© {new Date().getFullYear()} Ritesh Choubey</span>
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
