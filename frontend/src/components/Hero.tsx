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
  const [canDrag, setCanDrag] = useState(true);
  useEffect(() => {
    const mq = window.matchMedia('(pointer: fine) and (min-width: 851px)');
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
  drift = 8,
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
}) {
  const reduce = useReducedMotion();
  const px = useTransform(mx, (v) => (gravityOn ? 0 : v * depth));
  const py = useTransform(my, (v) => (gravityOn ? 0 : v * depth));

  return (
    <motion.div
      key={resetEpoch}
      className={`hero-shape ${className}${draggable ? '' : ' static-shape'}`}
      style={{ ...style, x: px, y: py }}
      drag={draggable}
      dragConstraints={boundsRef}
      dragMomentum={!reduce}
      dragElastic={0.2}
      dragTransition={{ bounceStiffness: 220, bounceDamping: 18, power: 0.25 }}
      data-cursor={draggable ? 'Drag' : undefined}
      onDragStart={onDragged}
      animate={
        gravityOn && !reduce
          ? { y: gravityDrop, rotate: gravityRotate }
          : { y: 0, rotate: 0 }
      }
      transition={
        gravityOn
          ? { type: 'spring', stiffness: 120, damping: 11, mass: 1.15, delay: delay * 0.12 }
          : SPRINGS.tactile
      }
      whileHover={draggable && !gravityOn ? { scale: 1.08, rotate: 3 } : undefined}
      whileTap={draggable ? { scale: 0.9 } : undefined}
      whileDrag={{ scale: 1.12, rotate: -4, zIndex: 20 }}
      role="img"
      aria-label={label}
      title={draggable ? 'Drag me' : undefined}
    >
      <motion.div
        animate={reduce || gravityOn ? undefined : { y: [0, -drift, 0], rotate: [0, 2.5, 0] }}
        transition={{ duration: 4.6, repeat: Infinity, ease: 'easeInOut', delay }}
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
}: {
  word: string;
  baseDelay: number;
  interactive: boolean;
}) {
  const reduce = useReducedMotion();
  return (
    <>
      {word.split('').map((ch, i) => (
        <motion.span
          key={i}
          className="hero-letter"
          initial={reduce ? false : { y: '-115%', rotate: -9, opacity: 0 }}
          animate={{ y: '0%', rotate: 0, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 195, damping: 18, delay: baseDelay + i * 0.05 }}
          whileHover={
            reduce || !interactive
              ? undefined
              : {
                  y: -12,
                  rotate: i % 2 ? 5 : -5,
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
      {/* Draggable paper physics shapes — constrained inside hero bounds, disabled on touch screens */}
      <Shape
        style={{ top: '24%', right: '4%' }}
        depth={-26}
        className="shape-pos-star"
        mx={mx}
        my={my}
        label="Yellow paper star"
        draggable={canDrag}
        gravityOn={gravityOn}
        gravityDrop={360}
        gravityRotate={22}
        boundsRef={sectionRef}
        resetEpoch={resetEpoch}
        onDragged={() => setDirtyShapes(true)}
      >
        <svg className="shape-star" viewBox="0 0 100 100" aria-hidden="true">
          <polygon
            points="50,2 61,36 98,36 68,58 79,94 50,72 21,94 32,58 2,36 39,36"
            fill="#ffc531"
            stroke="#16130e"
            strokeWidth="3"
            strokeLinejoin="round"
          />
        </svg>
      </Shape>
      <Shape
        style={{ top: '112px', left: '16px' }}
        depth={12}
        className="shape-pos-arch"
        mx={mx}
        my={my}
        delay={0.7}
        label="Ink paper arch"
        draggable={canDrag}
        gravityOn={gravityOn}
        gravityDrop={420}
        gravityRotate={-16}
        boundsRef={sectionRef}
        resetEpoch={resetEpoch}
        onDragged={() => setDirtyShapes(true)}
      >
        <svg className="shape-arch" viewBox="0 0 80 110" aria-hidden="true">
          <path d="M4 108 V44 A36 36 0 0 1 76 44 V108 Z" fill="#16130e" stroke="#16130e" strokeWidth="3" />
          <path d="M22 108 V52 A18 18 0 0 1 58 52 V108 Z" fill="#f4efe4" />
        </svg>
      </Shape>
      <Shape
        style={{ top: '33%', right: '13%' }}
        depth={-16}
        className="shape-pos-dot"
        mx={mx}
        my={my}
        delay={1.3}
        label="Red paper dot"
        draggable={canDrag}
        gravityOn={gravityOn}
        gravityDrop={310}
        gravityRotate={18}
        boundsRef={sectionRef}
        resetEpoch={resetEpoch}
        onDragged={() => setDirtyShapes(true)}
      >
        <div className="shape-dot" />
      </Shape>
      <Shape
        style={{ bottom: '22%', right: '4%' }}
        depth={20}
        className="shape-pos-squiggle"
        mx={mx}
        my={my}
        delay={0.4}
        label="Yellow paper squiggle"
        draggable={canDrag}
        gravityOn={gravityOn}
        gravityDrop={130}
        gravityRotate={-8}
        boundsRef={sectionRef}
        resetEpoch={resetEpoch}
        onDragged={() => setDirtyShapes(true)}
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
      <Shape
        style={{ top: '104px', right: 'clamp(16px, 16vw, 300px)' }}
        depth={-12}
        mx={mx}
        my={my}
        drift={5}
        className="shape-pos-ticket"
        delay={1}
        label="Open to work ticket"
        draggable={canDrag}
        gravityOn={gravityOn}
        gravityDrop={440}
        gravityRotate={-11}
        boundsRef={sectionRef}
        resetEpoch={resetEpoch}
        onDragged={() => setDirtyShapes(true)}
      >
        <div className="open-ticket">OPEN TO WORK</div>
      </Shape>

      <div className="frame" style={{ width: '100%' }}>
        <motion.div
          className="hero-meta"
          initial={reduce ? false : { opacity: 0, y: -14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.48, delay: 0.08 }}
        >
          <span className="pill">Backend · Java · Spring Boot · PostgreSQL</span>
          <span className="right-meta">Bhopal, India · Class of {PROFILE.graduation}</span>
        </motion.div>

        <h1 aria-label="Ritesh Choubey">
          <span className="line" aria-hidden="true">
            <Letters word="RITESH" baseDelay={0.14} interactive={!reduce} />
          </span>
          <span className="line red-line" aria-hidden="true">
            <Letters word="CHOUBEY" baseDelay={0.44} interactive={!reduce} />
          </span>
        </h1>

        <motion.div
          className="hero-bottom"
          initial={reduce ? false : { opacity: 0, y: 28 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 130, damping: 20, delay: 0.78 }}
        >
          <div className="hero-lede-wrap">
            <p className="hero-lede">{PROFILE.heroIntro}</p>
            {canDrag && (
              <div className="hero-hint-row">
                <span className="hero-drag-hint" aria-hidden="true">
                  ↔ drag the shapes · ⌘K commands · P for arcade
                </span>
                {(dirtyShapes || gravityOn) && (
                  <button
                    type="button"
                    className="hero-reset-shapes"
                    onClick={resetShapes}
                  >
                    Reset shapes ↺
                  </button>
                )}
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
            <MagneticButton href={PROFILE.resumePath} className="btn btn-yellow" download="Ritesh_Choubey_Resume.pdf">
              Download Resume ↓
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
              className="btn btn-blue"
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
