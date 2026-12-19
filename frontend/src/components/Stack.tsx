import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import type { Project, SkillDrawer, SkillItem } from '../data/content';
import { confettiBurst } from '../lib/api';
import { SPRINGS } from '../lib/motion';
import { Eyebrow, RollingHeadline } from './ui';

function Drawer({
  drawer,
  resetSignal,
  selectedId,
  onSelect,
  canDrag,
  reduce,
}: {
  drawer: SkillDrawer;
  resetSignal: number;
  selectedId: string | null;
  onSelect: (skill: SkillItem) => void;
  canDrag: boolean;
  reduce: boolean;
}) {
  const boxRef = useRef<HTMLDivElement>(null);
  const [localReset, setLocalReset] = useState(0);
  const epoch = `${resetSignal}-${localReset}`;

  return (
    <motion.div
      className={`drawer${drawer.title === 'Tools & Infrastructure' ? ' drawer-wide' : ''}`}
      initial={reduce ? false : { opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-50px' }}
      transition={SPRINGS.paper}
    >
      <div className={`drawer-head ${drawer.accent}`}>
        <span>{drawer.title}</span>
        <button
          type="button"
          className="drawer-reset"
          onClick={() => setLocalReset((n) => n + 1)}
          aria-label={`Reset ${drawer.title} drawer`}
        >
          Reset
        </button>
      </div>
      <p className="drawer-summary">{drawer.summary}</p>
      <div className="toybox" ref={boxRef}>
        {drawer.skills.map((skill, i) => {
          const isSelected = selectedId === skill.id;
          return (
            <motion.button
              key={`${epoch}-${skill.id}`}
              type="button"
              className={`skill-toy ${drawer.accent}${isSelected ? ' selected' : ''}${skill.status === 'learning' ? ' learning' : ''}`}
              style={{ rotate: i % 2 ? 1.2 : -1.2 }}
              data-cursor={canDrag ? 'Drag / Tap' : undefined}
              drag={canDrag && !reduce}
              dragConstraints={boxRef}
              dragElastic={0.14}
              dragMomentum={!reduce}
              dragTransition={{ bounceStiffness: 260, bounceDamping: 20, power: 0.2 }}
              whileHover={reduce ? undefined : { scale: 1.05, rotate: 0 }}
              whileTap={{ scale: 0.95 }}
              whileDrag={{ scale: 1.1, rotate: 2, zIndex: 6 }}
              onClick={() => onSelect(skill)}
              aria-pressed={isSelected}
              aria-label={`${skill.name}${skill.status === 'learning' ? ' (currently learning)' : ''} — inspect usage`}
            >
              <span>{skill.name}</span>
              {skill.status === 'learning' && <span className="toy-tag">Learning</span>}
            </motion.button>
          );
        })}
      </div>
    </motion.div>
  );
}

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
  const [resetAll, setResetAll] = useState(0);
  const [canDrag, setCanDrag] = useState(false);
  const defaultSkill = drawers[0]?.skills[0] ?? null;
  const [selected, setSelected] = useState<SkillItem | null>(defaultSkill);
  const sysReduce = useReducedMotion();
  const reduce = Boolean(sysReduce) || motionOff;

  useEffect(() => {
    const mq = window.matchMedia('(pointer: fine)');
    const sync = () => setCanDrag(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  useEffect(() => {
    if (!selected && drawers[0]?.skills[0]) setSelected(drawers[0].skills[0]);
  }, [drawers, selected]);

  const findProjectByName = (label: string) => {
    const lower = label.toLowerCase();
    return projects.find((p) => lower.includes(p.title.toLowerCase()) || p.id === lower);
  };

  return (
    <section id="stack" className="stack section-pad" aria-label="Technical stack" style={{ paddingTop: 0 }}>
      <div className="frame">
        <Eyebrow>Technical stack · 0{drawers.length} drawers</Eyebrow>
        <RollingHeadline lines={['Five drawers,', 'one toolkit.']} />
        <motion.p
          className="intro"
          initial={reduce ? false : { opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-60px' }}
          transition={{ duration: 0.5 }}
        >
          Click any technology to inspect how it is used, jump to related case studies, and see
          whether it is active or currently learning. No fake proficiency percentages.
          {canDrag && !reduce ? ' Drag pieces freely inside each drawer.' : ''}
        </motion.p>

        {/* Live inspector card for selected technology */}
        <AnimatePresence mode="wait">
          {selected && (
            <motion.aside
              key={selected.id}
              className="skill-inspector"
              aria-live="polite"
              aria-label={`Details for ${selected.name}`}
              initial={reduce ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduce ? { opacity: 0 } : { opacity: 0, y: -8 }}
              transition={SPRINGS.crisp}
            >
              <div className="inspector-head">
                <div>
                  <span className="eyebrow" style={{ marginBottom: 6 }}>
                    {selected.category}
                  </span>
                  <h3>{selected.name}</h3>
                </div>
                <span className={`inspector-status ${selected.status}`}>
                  {selected.status === 'learning' ? 'Currently learning' : 'Used in projects'}
                </span>
              </div>
              <div className="inspector-grid">
                <div>
                  <h4>Practical usage</h4>
                  <p>{selected.usage}</p>
                </div>
                <div>
                  <h4>Experience</h4>
                  <p>{selected.experience}</p>
                </div>
                <div>
                  <h4>Associated work</h4>
                  <ul className="work-tech">
                    {selected.projects.map((pName) => {
                      const match = findProjectByName(pName);
                      if (match) {
                        return (
                          <li key={pName} className="linked-proj">
                            <button
                              type="button"
                              className="proj-link-chip"
                              onClick={() => onOpenProject(match.id)}
                            >
                              {pName} ↗
                            </button>
                          </li>
                        );
                      }
                      return <li key={pName}>{pName}</li>;
                    })}
                  </ul>
                </div>
              </div>
            </motion.aside>
          )}
        </AnimatePresence>

        <div className="drawer-grid">
          {drawers.map((d) => (
            <Drawer
              key={d.title}
              drawer={d}
              resetSignal={resetAll}
              selectedId={selected?.id ?? null}
              onSelect={setSelected}
              canDrag={canDrag}
              reduce={reduce}
            />
          ))}
        </div>

        <button
          type="button"
          className="btn btn-yellow stack-reset-all"
          onClick={(e) => {
            setResetAll((n) => n + 1);
            confettiBurst(e.clientX, e.clientY);
          }}
        >
          Tidy every drawer ↺
        </button>
      </div>
    </section>
  );
}
