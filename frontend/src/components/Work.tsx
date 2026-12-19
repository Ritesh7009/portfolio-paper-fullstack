import { AnimatePresence, motion, useMotionValue, useReducedMotion, useSpring } from 'framer-motion';
import { useState } from 'react';
import type { Project } from '../data/content';
import { confettiBurst } from '../lib/api';
import CaseSheet, { LivePreview } from './CaseSheet';
import { Eyebrow, JaggedEdge, RollingHeadline } from './ui';

function WorkCard({
  project,
  index,
  onOpen,
  onHover,
}: {
  project: Project;
  index: number;
  onOpen: (p: Project) => void;
  onHover: (p: Project | null) => void;
}) {
  const reduce = useReducedMotion();
  const rx = useSpring(useMotionValue(0), { stiffness: 180, damping: 18 });
  const ry = useSpring(useMotionValue(0), { stiffness: 180, damping: 18 });

  return (
    <motion.button
      type="button"
      className="work-card"
      style={{ rotateX: rx, rotateY: ry, transformPerspective: 1100 }}
      initial={reduce ? false : { opacity: 0, y: 70, rotate: index % 2 ? 1.4 : -1.4 }}
      whileInView={{ opacity: 1, y: 0, rotate: 0 }}
      viewport={{ once: true, margin: '-70px' }}
      transition={{ type: 'spring', stiffness: 120, damping: 18, delay: index * 0.09 }}
      onMouseMove={(e) => {
        if (reduce) return;
        const r = e.currentTarget.getBoundingClientRect();
        ry.set(((e.clientX - r.left) / r.width - 0.5) * 5);
        rx.set(-((e.clientY - r.top) / r.height - 0.5) * 5);
      }}
      onMouseLeave={() => {
        rx.set(0);
        ry.set(0);
        onHover(null);
      }}
      onMouseEnter={() => onHover(project)}
      onFocus={() => onHover(project)}
      onBlur={() => onHover(null)}
      onClick={(e) => {
        confettiBurst(e.clientX, e.clientY);
        onOpen(project);
      }}
      aria-haspopup="dialog"
      aria-label={`Open ${project.title} case study`}
    >
      <span className="work-num">{project.num}</span>
      <span>
        <motion.h3 layoutId={`project-title-${project.num}`}>{project.title}</motion.h3>
        <span className="work-kind" style={{ display: 'block' }}>{project.kind}</span>
      </span>
      <span className="work-arrow" aria-hidden="true">↗</span>
    </motion.button>
  );
}

export default function Work({ projects }: { projects: Project[] }) {
  const [open, setOpen] = useState<Project | null>(null);
  const [hovered, setHovered] = useState<Project | null>(null);
  const reduce = useReducedMotion();
  const mx = useSpring(useMotionValue(0), { stiffness: 260, damping: 26, mass: 0.6 });
  const my = useSpring(useMotionValue(0), { stiffness: 260, damping: 26, mass: 0.6 });

  return (
    <section
      id="work"
      className="work section-pad"
      aria-label="Selected work"
      onMouseMove={(e) => {
        mx.set(e.clientX);
        my.set(e.clientY);
      }}
    >
      <div className="frame">
        <Eyebrow>Selected work · 04</Eyebrow>
        <RollingHeadline lines={['Built in public,', 'tested in reality.']} />
        <motion.p
          className="intro"
          initial={reduce ? false : { opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-60px' }}
          transition={{ duration: 0.55 }}
        >
          Civic technology, agricultural procurement, and commerce — presented as working systems,
          not decorative mockups.
        </motion.p>

        <div className="work-list">
          {projects.map((p, i) => (
            <WorkCard key={p.num} project={p} index={i} onOpen={setOpen} onHover={setHovered} />
          ))}
        </div>
      </div>

      {/* Cursor-following live preview (desktop, pointer-fine) */}
      <AnimatePresence>
        {hovered && !open && (
          <motion.div
            key={hovered.num}
            className="cursor-preview"
            style={{ left: mx, top: my }}
            initial={{ opacity: 0, scale: 0.82, rotate: 3 }}
            animate={{ opacity: 1, scale: 1, rotate: -2 }}
            exit={{ opacity: 0, scale: 0.86, rotate: 2 }}
            transition={{ type: 'spring', stiffness: 300, damping: 24 }}
            aria-hidden="true"
          >
            <LivePreview project={hovered} scale={0.25} />
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {open && <CaseSheet project={open} onClose={() => setOpen(null)} />}
      </AnimatePresence>

      <div style={{ marginTop: 'clamp(56px, 8vw, 110px)', marginBottom: 'calc(-1 * clamp(72px, 10vw, 140px))' }} aria-hidden="true">
        <JaggedEdge fill="#f4efe4" />
      </div>
    </section>
  );
}
