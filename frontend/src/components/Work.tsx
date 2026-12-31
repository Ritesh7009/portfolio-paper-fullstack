import { AnimatePresence, useReducedMotion } from 'framer-motion';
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

  const [sheet, setSheet] = useState<Project | null>(null);
  const systemReduce = useReducedMotion();
  const ranked = [...projects].sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id));
  const featured = ranked.slice(0, 3);
  const additional = ranked.slice(3);


  function titleLink(project: Project) {
    return (
      <a href={`/projects/${project.id}/`} onClick={event => {
        if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        onOpenProject(project.id);
      }}>
        {project.title} <span aria-hidden="true">→</span>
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
          {project.live && <a className="ink-link" href={project.live} target="_blank" rel="noreferrer">Live site →</a>}
          {project.github && <a className="ink-link" href={project.github} target="_blank" rel="noreferrer">GitHub →</a>}
        </div>
      </div>
    );
  }

  return (
    <section id="work" className="work section-pad" aria-label="Selected work">
      <div className="frame">
        <Eyebrow>Selected work</Eyebrow>
        <div className="featured-stack">
          {featured.map((project) => (
            <article className="feature-sheet" key={project.id}>
              <div>
                <p className="byline">{project.status}</p>
                <h2>{titleLink(project)}</h2>
                <p className="feature-desc">{project.desc}</p>
                <p className="feature-tech">{project.tech.slice(0, 4).join(' · ')}</p>
                <a className="ink-link" href={`/projects/${project.id}/`}>Read case study →</a>
              </div>
              {preview(project)}
            </article>
          ))}
        </div>
        {additional.length > 0 && (
          <>
            <h2 className="more-title">More projects</h2>
            <div className="project-gallery" data-animated={!systemReduce && !motionOff}>
              {additional.map(project => (
                <article key={project.id} className="project-row">
                  <h3>{titleLink(project)}</h3>
                  <p>{project.subtitle}</p>
                  {preview(project)}
                </article>
              ))}
            </div>
          </>
        )}
      </div>
      <AnimatePresence>
        {sheet && <CaseSheet project={sheet} onClose={() => setSheet(null)} onOpenFullPage={onOpenProject} />}
      </AnimatePresence>
      <div className="hero-edge" aria-hidden="true"><JaggedEdge fill="var(--paper)" /></div>
    </section>
  );
}
