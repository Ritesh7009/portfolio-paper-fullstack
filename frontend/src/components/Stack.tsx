import { motion, useReducedMotion } from 'framer-motion';
import { useRef, useState } from 'react';
import type { SkillDrawer } from '../data/content';
import { confettiBurst } from '../lib/api';
import { Eyebrow, RollingHeadline } from './ui';

function Drawer({ drawer, resetSignal }: { drawer: SkillDrawer; resetSignal: number }) {
  const boxRef = useRef<HTMLDivElement>(null);
  const [localReset, setLocalReset] = useState(0);
  const reduce = useReducedMotion();
  const epoch = `${resetSignal}-${localReset}`;

  return (
    <motion.div
      className="drawer"
      initial={reduce ? false : { opacity: 0, y: 56 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ type: 'spring', stiffness: 120, damping: 18 }}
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
      <div className="toybox" ref={boxRef}>
        {drawer.skills.map((skill, i) => (
          <motion.span
            key={`${epoch}-${skill}`}
            className={`skill-toy ${drawer.accent}`}
            style={{ rotate: i % 2 ? 1.6 : -1.6 }}
            drag
            dragConstraints={boxRef}
            dragElastic={0.12}
            dragMomentum={false}
            whileHover={{ scale: 1.07, rotate: 0 }}
            whileTap={{ scale: 0.94 }}
            whileDrag={{ scale: 1.12, rotate: 3, zIndex: 6 }}
            initial={reduce ? false : { opacity: 0, y: -34, scale: 0.7 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={{ once: true, margin: '-40px' }}
            transition={{ type: 'spring', stiffness: 300, damping: 16, delay: i * 0.06 }}
          >
            {skill}
          </motion.span>
        ))}
      </div>
    </motion.div>
  );
}

export default function Stack({ drawers }: { drawers: SkillDrawer[] }) {
  const [resetAll, setResetAll] = useState(0);
  const reduce = useReducedMotion();
  return (
    <section id="stack" className="stack section-pad" aria-label="Skills stack" style={{ paddingTop: 0 }}>
      <div className="frame">
        <Eyebrow>The stack · hands on</Eyebrow>
        <RollingHeadline lines={['Four drawers,', 'one toolkit.']} />
        <motion.p
          className="intro"
          initial={reduce ? false : { opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-60px' }}
          transition={{ duration: 0.55 }}
        >
          Drag the pieces around. Each drawer keeps one accent, while the full shelf carries the
          complete palette.
        </motion.p>

        <div className="drawer-grid">
          {drawers.map((d) => (
            <Drawer key={d.title} drawer={d} resetSignal={resetAll} />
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
