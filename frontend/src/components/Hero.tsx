import { motion, useReducedMotion } from 'framer-motion';
import { PROFILE } from '../data/content';
import { scrollToId } from './Nav';
import { JaggedEdge, MagneticButton } from './ui';

import PaperComputer from './PaperComputer';

interface HeroProps {
  onPlayArcade: () => void;
  gravityOn: boolean;
  onResetGravity: () => void;
  motionOff: boolean;
}

export default function Hero({ onPlayArcade, gravityOn, onResetGravity, motionOff }: HeroProps) {
  const systemReduce = useReducedMotion();
  const reduce = motionOff || systemReduce;
  return (
    <section id="home" className="hero cover" aria-label="Introduction">
      <div className="frame cover-layout">
        <div>
          <p className="byline">Backend developer · Bhopal, India</p>
          <h1>Ritesh <span className="line red-line">Choubey</span></h1>
          <p className="hero-lede">
            I build APIs and real-time tools, from voice search for mandi prices to a study planner for students.
          </p>
          <div className="cover-actions">
            <MagneticButton href="#work" className="btn btn-red" onClick={event => {
              event.preventDefault();
              scrollToId('work');
            }}>View projects ↓</MagneticButton>
            <a className="ink-link" href={PROFILE.resumePath} download="Ritesh_Choubey_Resume.pdf">Résumé ↓</a>
          </div>
        </div>
        <motion.div className="hero-machine"
          initial={reduce ? false : { y: 18, opacity: 0 }}
          animate={{ opacity: 1, rotate: gravityOn ? 7 : 0, y: gravityOn ? 38 : 0 }}
          transition={reduce ? { duration: 0 } : { type: 'spring', damping: 16, stiffness: 140 }}>
          <PaperComputer onPlay={onPlayArcade} reduce={Boolean(reduce)} />
          {gravityOn && <button className="ink-link" onClick={onResetGravity}>Reset gravity ↺</button>}
        </motion.div>
      </div>
      <div className="hero-edge" aria-hidden="true"><JaggedEdge fill="#ebe2d2" /></div>
    </section>
  );
}
