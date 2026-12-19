import { motion, useReducedMotion } from 'framer-motion';
import type { Achievement } from '../data/content';
import { Eyebrow, JaggedEdge, RollingHeadline } from './ui';

export default function Achievements({ achievements }: { achievements: Achievement[] }) {
  const reduce = useReducedMotion();
  return (
    <section id="achievements" className="achievements section-pad" aria-label="Achievements">
      <div className="frame">
        <Eyebrow>Field notes · 04</Eyebrow>
        <RollingHeadline lines={['Progress leaves', 'a paper trail.']} />

        <div className="ledger">
          {achievements.map((a, i) => (
            <motion.div
              key={a.num}
              className="ledger-row"
              initial={reduce ? false : { opacity: 0, x: -44 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, margin: '-50px' }}
              transition={{ type: 'spring', stiffness: 130, damping: 19, delay: i * 0.07 }}
            >
              <span className="ledger-num">{a.num}</span>
              <div>
                <h3>{a.title}</h3>
                <p>{a.note}</p>
              </div>
              <motion.span
                className="stamp"
                aria-hidden="true"
                initial={reduce ? false : { opacity: 0, scale: 2.4, rotate: -22 }}
                whileInView={{ opacity: 1, scale: 1, rotate: -7 }}
                viewport={{ once: true, margin: '-50px' }}
                transition={{ type: 'spring', stiffness: 320, damping: 15, delay: 0.28 + i * 0.12 }}
              >
                Recorded
              </motion.span>
            </motion.div>
          ))}
        </div>
      </div>

      <div style={{ marginTop: 'clamp(56px, 8vw, 110px)', marginBottom: 'calc(-1 * clamp(72px, 10vw, 140px))' }} aria-hidden="true">
        <JaggedEdge fill="#ffc531" />
      </div>
    </section>
  );
}
