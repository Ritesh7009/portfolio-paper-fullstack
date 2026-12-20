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
  const didDragRef = useRef(false);
  const [localReset, setLocalReset] = useState(0);
  const lastSizeRef = useRef<{ w: number; h: number } | null>(null);
  const epoch = `${resetSignal}-${localReset}`;

  // Reset chip positions whenever the drawer container resizes so no chip can strand outside bounds.
  useEffect(() => {
    const el = boxRef.current;
    if (!el) return;
    const ro = new ResizeObserver((entries) => {
      const rect = entries[0]?.contentRect;
      if (!rect) return;
      const prev = lastSizeRef.current;
      if (prev && (Math.abs(prev.w - rect.width) > 4 || Math.abs(prev.h - rect.height) > 4)) {
        setLocalReset((n) => n + 1);
      }
      lastSizeRef.current = { w: rect.width, h: rect.height };
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const checkBoundsOnRelease = (target: EventTarget | null) => {
    const box = boxRef.current;
    const chip = target as HTMLElement | null;
    if (!box || !chip || !chip.getBoundingClientRect) return;
    const b = box.getBoundingClientRect();
    const c = chip.getBoundingClientRect();
    if (c.left < b.left - 1 || c.right > b.right + 1 || c.top < b.top - 1 || c.bottom > b.bottom + 1) {
      setLocalReset((n) => n + 1);
    }
  };

  return (
    <motion.div
      className={`drawer${drawer.title === 'Tools & Infrastructure' ? ' drawer-wide' : ''}`}
      initial={reduce ? false : { opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-20px' }}
      transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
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
        {drawer.skills.map((skill) => {
          const isSelected = selectedId === skill.id;
          return (
            <motion.button
              key={`${epoch}-${skill.id}`}
              type="button"
              className={`skill-toy ${drawer.accent}${isSelected ? ' selected' : ''}${skill.status === 'learning' ? ' learning' : ''}`}
              data-cursor={canDrag && !reduce ? 'Drag' : undefined}
              drag={canDrag && !reduce}
              dragConstraints={boxRef}
              dragElastic={0}
              dragMomentum={false}
              onDragStart={() => {
                didDragRef.current = true;
              }}
              onDragEnd={(event) => {
                checkBoundsOnRelease(event.currentTarget);
                window.setTimeout(() => {
                  didDragRef.current = false;
                }, 40);
              }}
              whileHover={reduce ? undefined : { scale: 1.03 }}
              whileTap={{ scale: 0.96 }}
              whileDrag={{ scale: 1.03, zIndex: 6 }}
              onClick={() => {
                if (didDragRef.current) return;
                onSelect(skill);
              }}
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
    const mq = window.matchMedia('(pointer: fine) and (min-width: 1024px)');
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
        <Eyebrow>Technical stack</Eyebrow>
        <RollingHeadline lines={['Five drawers,', 'one toolkit.']} />
        <p className="intro">
          {`Select any technology to inspect how it is used and jump to related case studies.${canDrag && !reduce ? ' Drag tiles gently inside each drawer.' : ''}`}
        </p>

        <div className="stack-layout">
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

          {/* Sticky inspector right alongside drawers on desktop so selection & details stay paired */}
          <AnimatePresence mode="wait">
            {selected && (
              <motion.aside
                key={selected.id}
                className="skill-inspector sticky-inspector"
                aria-live="polite"
                aria-label={`Details for ${selected.name}`}
                initial={reduce ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduce ? { opacity: 0 } : { opacity: 0, y: -6 }}
                transition={SPRINGS.crisp}
              >
                <div className="inspector-head">
                  <div>
                    <span className="inspector-cat">{selected.category}</span>
                    <h3>{selected.name}</h3>
                  </div>
                  <span className={`inspector-status ${selected.status}`}>
                    {selected.status === 'learning' ? 'Learning' : 'In projects'}
                  </span>
                </div>
                <div className="inspector-stack">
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
        </div>

        <button
          type="button"
          className="btn btn-yellow stack-reset-all"
          onClick={(e) => {
            setResetAll((n) => n + 1);
            confettiBurst(e.clientX, e.clientY);
          }}
        >
          Reset all drawers ↺
        </button>
      </div>
    </section>
  );
}
