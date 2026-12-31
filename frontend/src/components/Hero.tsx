import { motion, useReducedMotion } from 'framer-motion';
import { PROFILE } from '../data/content';
import { scrollToId } from './Nav';
import { JaggedEdge, MagneticButton } from './ui';

interface HeroProps {
  gravityOn: boolean;
  onResetGravity: () => void;
  motionOff: boolean;
}

export default function Hero({ gravityOn, onResetGravity, motionOff }: HeroProps) {
  const systemReduce = useReducedMotion();
  const reduce = motionOff || systemReduce;
  return (
    <section id="home" className="hero cover" aria-label="Introduction">
      <div className="frame cover-layout">
        <div>
          <p className="byline">Backend developer · Bhopal, India</p>
          <h1>Ritesh <span className="line red-line">Choubey</span></h1>
          <p className="hero-lede">
            I build backend systems that help farmers check prices by voice
            and students turn scattered lectures into study plans.
          </p>
          <div className="cover-actions">
            <MagneticButton href="#work" className="btn btn-red" onClick={event => {
              event.preventDefault();
              scrollToId('work');
            }}>View projects ↓</MagneticButton>
            <a className="ink-link" href={PROFILE.resumePath} download="Ritesh_Choubey_Resume.pdf">Résumé ↓</a>
          </div>
        </div>
        <motion.div className="photo-stack"
          initial={false}
          animate={{ rotate: gravityOn ? 6 : 2, y: gravityOn ? 35 : 0 }}
          transition={reduce ? { duration: 0 } : { type: 'spring', damping: 13, stiffness: 140 }}>
          <a href="/projects/mandisaathi/" className="print">
            <div className="print-crop">
              <img src="/projects/mandisaathi.webp" alt="Hindi voice search on MandiSaathi" />
            </div>
            <div className="print-caption">
              <div><strong>MandiSaathi</strong><span>Market prices by voice</span></div>
              <span className="ink-link">Case study ↗</span>
            </div>
          </a>
          {gravityOn && <button className="ink-link" onClick={onResetGravity}>Reset gravity ↺</button>}
        </motion.div>
      </div>
      <div className="hero-edge" aria-hidden="true"><JaggedEdge fill="#ebe2d2" /></div>
    </section>
  );
}
