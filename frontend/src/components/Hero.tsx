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
}) {
  const reduce = useReducedMotion();
  const px = useTransform(mx, (v) => v * depth);
  const py = useTransform(my, (v) => v * depth);
  return (
    <motion.div
      className={`hero-shape ${className}${draggable ? '' : ' static-shape'}`}
      style={{ ...style, x: px, y: py }}
      drag={draggable}
      dragMomentum={false}
      dragElastic={0.18}
      whileHover={draggable ? { scale: 1.08, rotate: 3 } : undefined}
      whileTap={draggable ? { scale: 0.9 } : undefined}
      whileDrag={{ scale: 1.12, rotate: -4, zIndex: 20 }}
      role="img"
      aria-label={label}
      title={draggable ? 'Drag me' : undefined}
    >
      <motion.div
        animate={reduce ? undefined : { y: [0, -drift, 0], rotate: [0, 2.5, 0] }}
        transition={{ duration: 4.6, repeat: Infinity, ease: 'easeInOut', delay }}
      >
        {children}
      </motion.div>
    </motion.div>
  );
}

function Letters({ word, baseDelay }: { word: string; baseDelay: number }) {
  const reduce = useReducedMotion();
  return (
    <>
      {word.split('').map((ch, i) => (
        <motion.span
          key={i}
          className="hero-letter"
          initial={reduce ? false : { y: '-115%', rotate: -9, opacity: 0 }}
          animate={{ y: '0%', rotate: 0, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 190, damping: 17, delay: baseDelay + i * 0.055 }}
          whileHover={
            reduce
              ? undefined
              : { y: -12, rotate: i % 2 ? 5 : -5, transition: { type: 'spring', stiffness: 420, damping: 11 } }
          }
        >
          {ch}
        </motion.span>
      ))}
    </>
  );
}

export default function Hero({ onPlayArcade }: { onPlayArcade: () => void }) {
  const reduce = useReducedMotion();
  const canDrag = useCanDragShapes();
  const sectionRef = useRef<HTMLElement>(null);
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const mx = useSpring(rawX, { stiffness: 55, damping: 16 });
  const my = useSpring(rawY, { stiffness: 55, damping: 16 });

  const onMouseMove = (e: React.MouseEvent) => {
    if (reduce || !canDrag) return;
    rawX.set(e.clientX / window.innerWidth - 0.5);
    rawY.set(e.clientY / window.innerHeight - 0.5);
  };

  return (
    <section id="home" className="hero" ref={sectionRef} onMouseMove={onMouseMove} aria-label="Introduction">
      {/* Draggable paper shapes — drag disabled on touch/small screens so mobile scrolling is never hijacked */}
      <Shape
        style={{ top: '26%', right: '4%' }}
        depth={-26}
        className="shape-pos-star"
        mx={mx}
        my={my}
        label="Yellow paper star"
        draggable={canDrag}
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
            <Letters word="RITESH" baseDelay={0.14} />
          </span>
          <span className="line red-line" aria-hidden="true">
            <Letters word="CHOUBEY" baseDelay={0.44} />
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
              <span className="hero-drag-hint" aria-hidden="true">
                ↔ drag the shapes · press P for optional arcade
              </span>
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
