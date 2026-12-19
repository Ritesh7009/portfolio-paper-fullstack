import { motion, useReducedMotion } from 'framer-motion';
import type { Achievement } from '../data/content';
import { Eyebrow, JaggedEdge, RollingHeadline } from './ui';

export default function Achievements({ achievements }: { achievements: Achievement[] }) {
  const reduce = useReducedMotion();
  return (
    <section id="achievements" className="achievements section-pad" aria-label="Achievements and milestones">
      <div className="frame">
        <Eyebrow>Field notes · 0{achievements.length}</Eyebrow>
        <RollingHeadline lines={['Verified milestones,', 'honest labels.']} />
        <p className="intro">
          Finalist results, hackathon participation, submitted concepts, and personal explorations —
          clearly separated without inflating scope.
        </p>

        <div className="ledger">
          {achievements.map((a, i) => (
            <motion.div
              key={a.id}
              className="ledger-row"
              initial={reduce ? false : { opacity: 0, x: -34 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, margin: '-40px' }}
              transition={{ type: 'spring', stiffness: 135, damping: 20, delay: Math.min(i * 0.06, 0.25) }}
            >
              <span className="ledger-num">{a.num}</span>
              <div>
                <h3>{a.title}</h3>
                <p>{a.note}</p>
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
              </div>
              <motion.span
                className={`stamp stamp-${a.tone}`}
                initial={reduce ? false : { opacity: 0, scale: 1.9, rotate: -18 }}
                whileInView={{ opacity: 1, scale: 1, rotate: -6 }}
                viewport={{ once: true, margin: '-40px' }}
                transition={{ type: 'spring', stiffness: 300, damping: 16, delay: 0.16 + i * 0.08 }}
              >
                {a.category}
              </motion.span>
            </motion.div>
          ))}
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
