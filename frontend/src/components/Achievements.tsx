import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { useState } from 'react';
import type { Achievement } from '../data/content';
import { SPRINGS } from '../lib/motion';
import { Eyebrow, JaggedEdge, RollingHeadline } from './ui';

export default function Achievements({
  achievements,
  motionOff,
}: {
  achievements: Achievement[];
  motionOff: boolean;
}) {
  const sysReduce = useReducedMotion();
  const reduce = Boolean(sysReduce) || motionOff;
  const [expandedId, setExpandedId] = useState<string | null>(null);

  return (
    <section id="achievements" className="achievements section-pad" aria-label="Achievements and milestones">
      <div className="frame">
        <Eyebrow>Field notes · 0{achievements.length}</Eyebrow>
        <RollingHeadline lines={['Verified milestones,', 'honest labels.']} />
        <p className="intro">
          Finalist results, hackathon participation, submitted concepts, and personal explorations —
          clearly separated without inflating scope. Click any row to expand record details.
        </p>

        <div className="ledger">
          {achievements.map((a, i) => {
            const isOpen = expandedId === a.id;
            return (
              <motion.div
                key={a.id}
                className={`ledger-row expandable${isOpen ? ' expanded' : ''}`}
                initial={reduce ? false : { opacity: 0, x: -34 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, margin: '-40px' }}
                transition={{ ...SPRINGS.paper, delay: Math.min(i * 0.06, 0.25) }}
              >
                <span className="ledger-num">{a.num}</span>
                <div>
                  <button
                    type="button"
                    className="ledger-toggle"
                    aria-expanded={isOpen}
                    onClick={() => setExpandedId((cur) => (cur === a.id ? null : a.id))}
                  >
                    <h3>{a.title}</h3>
                    <span className="ledger-chevron" aria-hidden="true">
                      {isOpen ? '−' : '+'}
                    </span>
                  </button>
                  <p>{a.note}</p>
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        className="ledger-extra"
                        initial={reduce ? { opacity: 0 } : { opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={reduce ? { opacity: 0 } : { opacity: 0, height: 0 }}
                        transition={{ duration: 0.22 }}
                        style={{ overflow: 'hidden' }}
                      >
                        <p className="ledger-meta">
                          <strong>Classification:</strong> {a.category}
                        </p>
                        {a.evidenceUrl && a.evidenceLabel && (
                          <a
                            href={a.evidenceUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="evidence-link"
                          >
                            {a.evidenceLabel}
                          </a>
                        )}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
                <motion.span
                  className={`stamp stamp-${a.tone}`}
                  initial={reduce ? false : { opacity: 0, scale: 1.9, rotate: -18 }}
                  whileInView={{ opacity: 1, scale: 1, rotate: -6 }}
                  viewport={{ once: true, margin: '-40px' }}
                  transition={{ ...SPRINGS.stamp, delay: 0.16 + i * 0.08 }}
                >
                  {a.category}
                </motion.span>
              </motion.div>
            );
          })}
        </div>
      </div>

      <div
        style={{ marginTop: 'clamp(56px, 8vw, 110px)', marginBottom: 'calc(-1 * clamp(72px, 10vw, 140px))' }}
        aria-hidden="true"
      >
        <JaggedEdge fill="#ffc531" />
      </div>
    </section>
  );
}
