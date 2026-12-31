import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
  type MotionValue,
} from 'framer-motion';
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { PROFILE } from '../data/content';
import { confettiBurst } from '../lib/api';
import { SPRINGS } from '../lib/motion';
import { scrollToId } from './Nav';
import { JaggedEdge, MagneticButton } from './ui';

function useCanDragShapes() {
  const [canDrag, setCanDrag] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia('(pointer: fine) and (min-width: 1024px)');
    const sync = () => setCanDrag(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);
  return canDrag;
}

function Shape({
  style,
  depth,
  mx,
  my,
  drift = 6,
  delay = 0,
  children,
  label,
  className = '',
  draggable,
  gravityOn,
  gravityDrop = 240,
  gravityRotate = 14,
  boundsRef,
  resetEpoch,
  onDragged,
  reduce,
}: {
  style: CSSProperties;
  depth: number;
  mx: MotionValue<number>;
  my: MotionValue<number>;
  drift?: number;
  delay?: number;
  children: ReactNode;
  label: string;
  className?: string;
  draggable: boolean;
  gravityOn: boolean;
  gravityDrop?: number;
  gravityRotate?: number;
  boundsRef: React.RefObject<HTMLElement | null>;
  resetEpoch: number;
  onDragged: () => void;
  reduce: boolean;
}) {
  const px = useTransform(mx, (v) => (gravityOn ? 0 : v * depth));
  const py = useTransform(my, (v) => (gravityOn ? 0 : v * depth));

  return (
    <motion.div
      key={resetEpoch}
      className={`hero-shape ${className}${draggable ? '' : ' static-shape'}`}
      style={{ ...style, x: px, y: py }}
      drag={draggable && !reduce}
      dragConstraints={boundsRef}
      dragMomentum={!reduce}
      dragElastic={0.18}
      dragTransition={{ bounceStiffness: 220, bounceDamping: 20, power: 0.22 }}
      data-cursor={draggable && !reduce ? 'Drag' : undefined}
      onDragStart={onDragged}
      animate={
        gravityOn && !reduce
          ? { y: gravityDrop, rotate: gravityRotate }
          : { y: 0, rotate: 0 }
      }
      transition={
        gravityOn
          ? { type: 'spring', stiffness: 120, damping: 12, mass: 1.1, delay: delay * 0.1 }
          : SPRINGS.tactile
      }
      whileHover={draggable && !gravityOn && !reduce ? { scale: 1.06, rotate: 2 } : undefined}
      whileTap={draggable && !reduce ? { scale: 0.92 } : undefined}
      whileDrag={{ scale: 1.08, rotate: -3, zIndex: 20 }}
      aria-hidden="true"
      title={draggable && !reduce ? `Drag ${label}` : undefined}
    >
      <motion.div
        animate={reduce || gravityOn ? undefined : { y: [0, -drift, 0], rotate: [0, 1.8, 0] }}
        transition={{ duration: 5.2, repeat: Infinity, ease: 'easeInOut', delay }}
      >
        {children}
      </motion.div>
    </motion.div>
  );
}

function Letters({
  word,
  baseDelay,
  interactive,
  reduce,
}: {
  word: string;
  baseDelay: number;
  interactive: boolean;
  reduce: boolean;
}) {
  return (
    <>
      {word.split('').map((ch, i) => (
        <motion.span
          key={i}
          className="hero-letter"
          initial={reduce ? false : { y: 6 }}
          animate={{ y: 0 }}
          transition={{ type: 'spring', stiffness: 280, damping: 24, delay: baseDelay + i * 0.015 }}
          whileHover={
            reduce || !interactive
              ? undefined
              : {
                  y: -8,
                  rotate: i % 2 ? 3.5 : -3.5,
                  transition: SPRINGS.magnetic,
                }
          }
        >
          {ch}
        </motion.span>
      ))}
    </>
  );
}

export default function Hero({
  onPlayArcade,
  gravityOn,
  onResetGravity,
  motionOff,
}: {
  onPlayArcade: () => void;
  gravityOn: boolean;
  onResetGravity: () => void;
  motionOff: boolean;
}) {
  const sysReduce = useReducedMotion();
  const reduce = Boolean(sysReduce) || motionOff;
  const canDrag = useCanDragShapes();
  const sectionRef = useRef<HTMLElement>(null);
  const [resetEpoch, setResetEpoch] = useState(0);
  const [dirtyShapes, setDirtyShapes] = useState(false);

  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const mx = useSpring(rawX, { stiffness: 55, damping: 16 });
  const my = useSpring(rawY, { stiffness: 55, damping: 16 });

  const onMouseMove = (e: React.MouseEvent) => {
    if (reduce || !canDrag || gravityOn) return;
    rawX.set(e.clientX / window.innerWidth - 0.5);
    rawY.set(e.clientY / window.innerHeight - 0.5);
  };

  const resetShapes = () => {
    setResetEpoch((n) => n + 1);
    setDirtyShapes(false);
    if (gravityOn) onResetGravity();
  };

  return (
    <section id="home" className="hero" ref={sectionRef} onMouseMove={onMouseMove} aria-label="Introduction">
      <Shape
        style={{ bottom: '18%', right: '2.5%' }}
        depth={14}
        className="shape-pos-squiggle"
        mx={mx}
        my={my}
        delay={0.4}
        label="yellow squiggle"
        draggable={canDrag}
        gravityOn={gravityOn}
        gravityDrop={90}
        gravityRotate={-6}
        boundsRef={sectionRef}
        resetEpoch={resetEpoch}
        onDragged={() => setDirtyShapes(true)}
        reduce={reduce}
      >
        <svg className="shape-squiggle" viewBox="0 0 170 44" aria-hidden="true">
          <path
            d="M4 30 Q 24 4, 44 28 T 84 28 T 124 28 T 166 24"
            fill="none"
            stroke="#ffc531"
            strokeWidth="13"
            strokeLinecap="round"
          />
          <path
            d="M4 30 Q 24 4, 44 28 T 84 28 T 124 28 T 166 24"
            fill="none"
            stroke="#16130e"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeDasharray="1 7"
          />
        </svg>
      </Shape>
      <div className="frame hero-frame">
        <motion.div
          className="hero-meta"
          initial={reduce ? false : { y: -4 }}
          animate={{ y: 0 }}
          transition={{ duration: 0.24 }}
        >
          <span className="pill">Backend · Python + FastAPI (learning) · PostgreSQL</span>
          <span className="right-meta">{`Bhopal, India · Class of ${PROFILE.graduation}`}</span>
        </motion.div>

        <div className="cover-spread">
        <h1 aria-label="Ritesh Choubey">
          <span className="line" aria-hidden="true">
            <Letters word="RITESH" baseDelay={0} interactive={!reduce && canDrag} reduce={reduce} />
          </span>
          <span className="line red-line" aria-hidden="true">
            <Letters word="CHOUBEY" baseDelay={0.05} interactive={!reduce && canDrag} reduce={reduce} />
          </span>
        </h1>

        <a className="cover-project" href="/projects/mandisaathi/">
          <img src="/projects/mandisaathi.webp" alt="MandiSaathi market price dashboard" />
          <span>MandiSaathi · View case study ↗</span>
        </a></div>
        <motion.div
          className="hero-bottom"
          initial={reduce ? false : { y: 8 }}
          animate={{ y: 0 }}
          transition={{ duration: 0.26 }}
        >
          <div className="hero-lede-wrap">
            <p className="hero-lede">{PROFILE.heroIntro}</p>
            {(dirtyShapes || gravityOn) && (
              <div className="hero-hint-row">
                <button type="button" className="hero-reset-shapes" onClick={resetShapes}>
                  Reset shapes ↺
                </button>
              </div>
            )}
          </div>

          <div className="hero-actions" role="group" aria-label="Primary actions">
            <MagneticButton
              href="#work"
              className="btn btn-red"
              onClick={(e) => {
                e.preventDefault();
                confettiBurst(e.clientX, e.clientY);
                scrollToId('work');
              }}
            >
              View Projects ↓
            </MagneticButton>
            <MagneticButton
              href={PROFILE.resumePath}
              className="btn"
              download="Ritesh_Choubey_Resume.pdf"
            >
              Resume ↓
            </MagneticButton>
            <MagneticButton
              href="#contact"
              className="btn"
              onClick={(e) => {
                e.preventDefault();
                scrollToId('contact');
              }}
            >
              Contact →
            </MagneticButton>
            <button
              type="button"
              className="btn btn-arcade-sub"
              onClick={onPlayArcade}
              data-cursor="Play"
              aria-haspopup="dialog"
            >
              Play Arcade ↗
            </button>
          </div>
        </motion.div>
      </div>

      <div className="hero-edge" aria-hidden="true">
        <JaggedEdge fill="#ebe2d2" />
      </div>
    </section>
  );
}
