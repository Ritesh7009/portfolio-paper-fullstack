import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { useState } from 'react';
import type { Project } from '../data/content';
import { confettiBurst } from '../lib/api';
import CaseSheet, { ProjectVisual } from './CaseSheet';
import { Eyebrow, JaggedEdge, RollingHeadline } from './ui';

function cleanKind(kind: string): string {
  return kind.replace(/\s*·\s*(Live|In progress|Completed|Concept|Prototype)$/i, '').trim();
}

function WorkCard({
  project,
  index,
  onOpenSheet,
  onOpenPage,
  motionOff,
}: {
  project: Project;
  index: number;
  onOpenSheet: (p: Project) => void;
  onOpenPage: (id: string) => void;
  motionOff: boolean;
}) {
  const sysReduce = useReducedMotion();
  const reduce = Boolean(sysReduce) || motionOff;

  return (
    <motion.article
      className="work-card compact"
      initial={reduce ? false : { opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-20px' }}
      transition={{ duration: 0.3, delay: Math.min(index * 0.04, 0.16), ease: [0.16, 1, 0.3, 1] }}
    >
      <a
        href={`/projects/${project.id}/`}
        className="work-thumb"
        data-cursor="Open Case"
        onClick={(e) => {
          e.preventDefault();
          onOpenPage(project.id);
        }}
        aria-label={`Open ${project.title} case study`}
      >
        <ProjectVisual project={project} compact />
      </a>

      <div className="work-card-copy">
        <div className="work-meta-line">
          <span className="work-kicker">{cleanKind(project.kind)}</span>
          <span className="work-meta-sep" aria-hidden="true"> · </span>
          <span className="work-status-text">{project.status}</span>
        </div>

        <h3>
          <a
            href={`/projects/${project.id}/`}
            className="work-title-link"
            data-cursor="Open Case"
            onClick={(e) => {
              e.preventDefault();
              onOpenPage(project.id);
            }}
          >
            {project.title}
          </a>
        </h3>

        <p className="work-desc">{project.desc}</p>

        <ul className="work-tech-inline" aria-label={`${project.title} key technologies`}>
          {project.tech.slice(0, 4).map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ul>

        <div className="work-links">
          <a
            href={`/projects/${project.id}/`}
            className="work-action primary"
            data-cursor="Open Case"
            onClick={(e) => {
              e.preventDefault();
              confettiBurst(e.clientX, e.clientY);
              onOpenPage(project.id);
            }}
          >
            Case study →
          </a>
          <button
            type="button"
            className="work-action"
            data-cursor="Inspect"
            onClick={() => onOpenSheet(project)}
            aria-haspopup="dialog"
          >
            Preview
          </button>
          {project.live && (
            <a href={project.live} className="work-action" target="_blank" rel="noreferrer">
              Live ↗
            </a>
          )}
          {project.github && (
            <a href={project.github} className="work-action" target="_blank" rel="noreferrer">
              GitHub ↗
            </a>
          )}
        </div>
      </div>
    </motion.article>
  );
}

export default function Work({
  projects,
  onOpenProject,
  motionOff,
}: {
  projects: Project[];
  onOpenProject: (id: string) => void;
  motionOff: boolean;
}) {
  const [sheetProject, setSheetProject] = useState<Project | null>(null);

  return (
    <section
      id="work"
      className="work section-pad"
      aria-label="Selected work"
    >
      <div className="frame">
        <Eyebrow>Selected work</Eyebrow>
        <RollingHeadline lines={['Built in public,', 'tested in reality.']} />
        <p className="intro">
          Six production-minded systems covering agricultural intelligence, real-time queues, civic
          data, developer tooling, and commerce.
        </p>

        <div className="work-list">
          {projects.map((p, i) => (
            <WorkCard
              key={p.id}
              project={p}
              index={i}
              onOpenSheet={setSheetProject}
              onOpenPage={onOpenProject}
              motionOff={motionOff}
            />
          ))}
        </div>
      </div>

      <AnimatePresence>
        {sheetProject && (
          <CaseSheet
            project={sheetProject}
            onClose={() => setSheetProject(null)}
            onOpenFullPage={onOpenProject}
          />
        )}
      </AnimatePresence>

      <div
        style={{ marginTop: 'clamp(48px, 7vw, 88px)', marginBottom: 'calc(-1 * clamp(64px, 9vw, 112px))' }}
        aria-hidden="true"
      >
        <JaggedEdge fill="#f4efe4" />
      </div>
    </section>
  );
}
