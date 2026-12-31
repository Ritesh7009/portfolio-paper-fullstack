import { motion, useReducedMotion } from 'framer-motion';
import { useState } from 'react';
import type { Project, SkillDrawer } from '../data/content';
import { Eyebrow } from './ui';

const groups: Record<string, string[]> = {
  Backend: ['Backend', 'Java'],
  Data: ['Databases', 'SQL'],
  Frontend: ['Frontend', 'JavaScript', 'TypeScript'],
  Tools: ['Tools & Infrastructure'],
};

export default function Stack({
  drawers,
  projects,
  onOpenProject,
  motionOff,
}: {
  drawers: SkillDrawer[];
  projects: Project[];
  onOpenProject: (id: string) => void;
  motionOff: boolean;
}) {
  const [group, setGroup] = useState('Backend');
  const systemReduce = useReducedMotion();
  const all = drawers.flatMap(drawer => drawer.skills.map(skill => ({ skill, title: drawer.title })));
  const learning = all.filter(({ skill }) => skill.status === 'learning');
  const categories = groups[group] ?? [];
  const skills = all.filter(({ skill, title }) =>
    skill.status !== 'learning' && (categories.includes(title) || categories.includes(skill.name))
  );

  return (
    <section id="stack" className="stack section-pad" aria-label="Technical stack">
      <div className="frame">
        <Eyebrow>Technical stack</Eyebrow>
        <div className="skill-switch" role="group" aria-label="Technology area">
          {Object.keys(groups).map(name => (
            <button key={name} aria-pressed={name === group} onClick={() => setGroup(name)}>
              {name}
            </button>
          ))}
        </div>
        <motion.div key={group} initial={motionOff || systemReduce ? false : { opacity: 0, y: 5 }}
          animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.18 }}>
          {skills.map(({ skill }) => (
            <article className="tech-row" key={skill.id}>
              <h3>{skill.name}</h3>
              <p>{skill.usage}</p>
              <div>{skill.projects.map(label => {
                const project = projects.find(item => item.title === label);
                return project && <button key={label} className="ink-link"
                  onClick={() => onOpenProject(project.id)}>{label} ↗</button>;
              })}</div>
            </article>
          ))}
        </motion.div>
        {learning.length > 0 && <p className="learning-line">
          Currently learning · {learning.map(({ skill }) => skill.name).join(' and ')}
        </p>}
      </div>
    </section>
  );
}
