import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { useState } from 'react';
import type { Project } from '../data/content';
import CaseSheet, { ProjectVisual } from './CaseSheet';
import { Eyebrow, JaggedEdge } from './ui';

const order = ['mandisaathi', 'currio', 'kisansarthi', 'netawatch', 'nicsys-tea'];

interface WorkProps {
  projects: Project[];
  onOpenProject: (id: string) => void;
  motionOff: boolean;
}

export default function Work({ projects, onOpenProject, motionOff }: WorkProps) {
  const [selected, setSelected] = useState('');
  const [sheet, setSheet] = useState<Project | null>(null);
  const systemReduce = useReducedMotion();
  const ranked = [...projects].sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id));
  const active = ranked.find(p => p.id === selected) ?? ranked[0];

  function titleLink(project: Project) {
    return (
      <a href={`/projects/${project.id}/`} onClick={event => {
        if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        onOpenProject(project.id);
      }}>
        {project.title} <span aria-hidden="true">↗</span>
      </a>
    );
  }

  function preview(project: Project) {
    return (
      <div className="work-proof">
        <button type="button" onClick={() => setSheet(project)} aria-haspopup="dialog"
          aria-label={`Preview ${project.title}`}>
          <ProjectVisual project={project} />
        </button>
        <div className="proof-links">
          <button className="ink-link" onClick={() => setSheet(project)} aria-haspopup="dialog">Preview</button>
          {project.live && <a className="ink-link" href={project.live} target="_blank" rel="noreferrer">Live site ↗</a>}
          {project.github && <a className="ink-link" href={project.github} target="_blank" rel="noreferrer">GitHub ↗</a>}
        </div>
      </div>
    );
  }

  return (
    <section id="work" className="work section-pad" aria-label="Selected work">
      <div className="frame">
        <Eyebrow>Selected work</Eyebrow>
        <div className="project-index">
          <div>
            {ranked.map(project => (
              <article key={project.id} className="project-row" data-active={project === active}
                onMouseEnter={() => setSelected(project.id)} onFocus={() => setSelected(project.id)}>
                <h3>{titleLink(project)}</h3>
                <p>{project.subtitle}</p>
                <div className="mobile-proof">{preview(project)}</div>
              </article>
            ))}
          </div>
          {active && <div className="desktop-proof">
            <motion.div key={active.id}
              initial={systemReduce || motionOff ? false : { opacity: 0.55, y: 6 }}
              animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.18 }}>
              {preview(active)}
            </motion.div>
          </div>}
        </div>
      </div>
      <AnimatePresence>
        {sheet && <CaseSheet project={sheet} onClose={() => setSheet(null)} onOpenFullPage={onOpenProject} />}
      </AnimatePresence>
      <div className="hero-edge" aria-hidden="true"><JaggedEdge fill="#f4efe4" /></div>
    </section>
  );
}
