import { AnimatePresence, motion, useMotionValue, useReducedMotion, useSpring } from 'framer-motion';
import { useEffect, useState } from 'react';
import type { Project } from '../data/content';
import { confettiBurst } from '../lib/api';
import { SPRINGS } from '../lib/motion';
import CaseSheet, { ProjectVisual } from './CaseSheet';
import { Eyebrow, JaggedEdge, RollingHeadline } from './ui';

function WorkCard({
  project,
  index,
  onOpenSheet,
  onOpenPage,
  onHover,
  motionOff,
}: {
  project: Project;
  index: number;
  onOpenSheet: (p: Project) => void;
  onOpenPage: (id: string) => void;
  onHover: (p: Project | null) => void;
  motionOff: boolean;
}) {
  const sysReduce = useReducedMotion();
  const reduce = Boolean(sysReduce) || motionOff;
  const rx = useSpring(useMotionValue(0), { stiffness: 180, damping: 18 });
  const ry = useSpring(useMotionValue(0), { stiffness: 180, damping: 18 });

  return (
    <motion.article
      className="work-card"
      style={{ rotateX: rx, rotateY: ry, transformPerspective: 1100 }}
      initial={reduce ? false : { opacity: 0, y: 50, rotate: index % 2 ? 0.9 : -0.9 }}
      whileInView={{ opacity: 1, y: 0, rotate: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ ...SPRINGS.paper, delay: Math.min(index * 0.06, 0.28) }}
      onMouseMove={(e) => {
        if (reduce || !window.matchMedia('(pointer: fine)').matches) return;
        const r = e.currentTarget.getBoundingClientRect();
        ry.set(((e.clientX - r.left) / r.width - 0.5) * 4);
        rx.set(-((e.clientY - r.top) / r.height - 0.5) * 4);
      }}
      onMouseLeave={() => {
        rx.set(0);
        ry.set(0);
        onHover(null);
      }}
      onMouseEnter={() => {
        if (window.matchMedia('(pointer: fine)').matches) onHover(project);
      }}
    >
      <div className="work-card-top">
        <span className="work-num">{project.num}</span>
        <span className="work-status">{project.status}</span>
      </div>

      <div className="work-card-body">
        <div className="work-card-copy">
          <div className="work-heading-row">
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
            <span className="work-kind">{project.kind}</span>
          </div>

          <p className="work-problem">{project.problem}</p>
          <p className="work-contrib">
            <strong>Built:</strong> {project.contribution}
          </p>

          <ul className="work-tech" aria-label={`${project.title} technologies`}>
            {project.tech.slice(0, 6).map((t) => (
              <li key={t}>{t}</li>
            ))}
            {project.tech.length > 6 && <li className="more">+{project.tech.length - 6}</li>}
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
              Quick preview
            </button>
            {project.live && (
              <a href={project.live} className="work-action" target="_blank" rel="noreferrer">
                Live demo ↗
              </a>
            )}
            {project.github && (
              <a href={project.github} className="work-action" target="_blank" rel="noreferrer">
                GitHub ↗
              </a>
            )}
          </div>
        </div>

        {/* Always visible on mobile/tablet so zero information relies on hover */}
        <a
          href={`/projects/${project.id}/`}
          className="work-thumb"
          data-cursor="Open Case"
          onClick={(e) => {
            e.preventDefault();
            onOpenPage(project.id);
          }}
          aria-label={`Inspect ${project.title} case study`}
        >
          <ProjectVisual project={project} compact />
        </a>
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
  const [hovered, setHovered] = useState<Project | null>(null);
  const [isFinePointer, setIsFinePointer] = useState(false);
  const sysReduce = useReducedMotion();
  const reduce = Boolean(sysReduce) || motionOff;
  const mx = useSpring(useMotionValue(0), { stiffness: 260, damping: 26, mass: 0.6 });
  const my = useSpring(useMotionValue(0), { stiffness: 260, damping: 26, mass: 0.6 });

  useEffect(() => {
    const mq = window.matchMedia('(pointer: fine) and (min-width: 1024px)');
    const sync = () => setIsFinePointer(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  return (
    <section
      id="work"
      className="work section-pad"
      aria-label="Selected work"
      onMouseMove={(e) => {
        if (!isFinePointer || reduce) return;
        const previewW = 280;
        const previewH = 190;
        const clampedX = Math.max(20, Math.min(window.innerWidth - previewW - 24, e.clientX + 24));
        const clampedY = Math.max(20, Math.min(window.innerHeight - previewH - 24, e.clientY - 90));
        mx.set(clampedX);
        my.set(clampedY);
      }}
    >
      <div className="frame">
        <Eyebrow>Selected work · 0{projects.length}</Eyebrow>
        <RollingHeadline lines={['Built in public,', 'tested in reality.']} />
        <motion.p
          className="intro"
          initial={reduce ? false : { opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-60px' }}
          transition={{ duration: 0.5 }}
        >
          Agricultural intelligence, real-time procurement queues, civic data systems, developer
          tooling, and commerce — documented with real architecture and honest status.
        </motion.p>

        <div className="work-list">
          {projects.map((p, i) => (
            <WorkCard
              key={p.id}
              project={p}
              index={i}
              onOpenSheet={setSheetProject}
              onOpenPage={onOpenProject}
              onHover={setHovered}
              motionOff={motionOff}
            />
          ))}
        </div>
      </div>

      {/* Viewport-clamped floating real screenshot preview on desktop fine pointers only */}
      <AnimatePresence>
        {isFinePointer && !reduce && hovered && !sheetProject && (
          <motion.div
            key={hovered.id}
            className="cursor-preview"
            style={{ left: mx, top: my }}
            initial={{ opacity: 0, scale: 0.86, rotate: 2.5, clipPath: 'inset(12% 0% 12% 0%)' }}
            animate={{ opacity: 1, scale: 1, rotate: -1.6, clipPath: 'inset(0% 0% 0% 0%)' }}
            exit={{ opacity: 0, scale: 0.9, rotate: 1.5, clipPath: 'inset(8% 0% 8% 0%)' }}
            transition={SPRINGS.crisp}
            aria-hidden="true"
          >
            <ProjectVisual project={hovered} compact />
          </motion.div>
        )}
      </AnimatePresence>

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
        style={{ marginTop: 'clamp(56px, 8vw, 110px)', marginBottom: 'calc(-1 * clamp(72px, 10vw, 140px))' }}
        aria-hidden="true"
      >
        <JaggedEdge fill="#f4efe4" />
      </div>
    </section>
  );
}
