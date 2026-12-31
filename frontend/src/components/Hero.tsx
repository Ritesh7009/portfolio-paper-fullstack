import { motion, useMotionValueEvent, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import { PROFILE } from '../data/content';
import { scrollToId } from './Nav';
import { JaggedEdge, MagneticButton } from './ui';

import { Mascot } from './RiteshMascot';

interface HeroProps {
  gravityOn: boolean;
  onResetGravity: () => void;
  motionOff: boolean;
}

export default function Hero({ gravityOn, onResetGravity, motionOff }: HeroProps) {
  const systemReduce = useReducedMotion();
  const reduce = motionOff || systemReduce;
  const cover = useRef<HTMLElement>(null);
  const [wide, setWide] = useState(false);
  const [revealed, setRevealed] = useState(false);
  useEffect(() => {
    const media = matchMedia('(min-width: 801px) and (min-height: 680px)');
    const sync = () => setWide(media.matches);
    sync();
    media.addEventListener('change', sync);
    return () => media.removeEventListener('change', sync);
  }, []);
  const cinematic = wide && !reduce;
  const { scrollYProgress } = useScroll({ target: cover, offset: ['start start', 'end start'] });
  // The sticky stage travels 85svh inside a 185svh section.
  const progress = useTransform(scrollYProgress, [0, 85 / 185], [0, 1]);
  const mask = useTransform(progress, [0.08, 0.92], ['circle(0% at 73% 46%)', 'circle(112% at 50% 50%)']);
  const scale = useTransform(progress, [0, 1], [1.55, 1]);
  const zoom = useTransform(progress, [0, 0.7], [1, 1.6]);
  const fade = useTransform(progress, [0.05, 0.45], [1, 0]);
  useMotionValueEvent(progress, 'change', (value) => setRevealed(value > 0.32));
  return (
    <section
      ref={cover}
      id="home"
      className="hero-story"
      data-cinematic={cinematic}
      aria-label="Introduction"
    >
      <div className="hero cover">
        <div className="frame cover-layout" inert={cinematic && revealed}>
          <motion.div style={{ opacity: cinematic ? fade : 1 }}>
            <p className="byline">Backend developer · Bhopal, India</p>
            <h1>
              Ritesh <span className="line red-line">Choubey</span>
            </h1>
            <p className="hero-lede">
              I build APIs and real-time tools, from voice search for mandi prices to a study planner for
              students.
            </p>
            <div className="cover-actions">
              <MagneticButton
                href="#work"
                className="btn btn-red"
                onClick={(event) => {
                  event.preventDefault();
                  scrollToId('work');
                }}
              >
                View projects ↓
              </MagneticButton>
              <a className="ink-link" href={PROFILE.resumePath} download="Ritesh_Choubey_Resume.pdf">
                Résumé ↓
              </a>
            </div>
          </motion.div>
          <motion.div className="hero-character" style={{ scale: cinematic ? zoom : 1 }}>
            <motion.div
              initial={reduce ? false : { y: 18, opacity: 0 }}
              animate={{ opacity: 1, rotate: gravityOn ? 7 : 0, y: gravityOn ? 38 : 0 }}
              transition={reduce ? { duration: 0 } : { type: 'spring', damping: 16, stiffness: 140 }}
            >
              <Mascot
                directions="/mascots/ritesh-directions.webp"
                reactions="/mascots/ritesh-reactions.webp"
                label="Ritesh mascot"
                className="ritesh-mascot"
                reduce={Boolean(reduce)}
              />
              {gravityOn && (
                <button className="ink-link" onClick={onResetGravity}>
                  Reset gravity ↺
                </button>
              )}
            </motion.div>
          </motion.div>
        </div>
        <div className="hero-edge" aria-hidden="true">
          <JaggedEdge fill="var(--paper-2)" />
        </div>
        {cinematic && (
          <motion.div className="project-reveal" style={{ clipPath: mask }} inert={!revealed}>
            <a href="/projects/currio/" aria-label="Open Currio case study">
              <motion.img src="/projects/currio.webp" alt="Currio learning workspace" style={{ scale }} />
              <span>
                Currio <span>View case study →</span>
              </span>
            </a>
          </motion.div>
        )}
      </div>
    </section>
  );
}
