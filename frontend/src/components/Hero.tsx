import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
  type MotionValue,
} from 'framer-motion';
import { useRef, type CSSProperties, type ReactNode } from 'react';
import { PROFILE } from '../data/content';
import { confettiBurst } from '../lib/api';
import { JaggedEdge, MagneticButton } from './ui';
import { scrollToId } from './Nav';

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
}) {
  const reduce = useReducedMotion();
  const px = useTransform(mx, (v) => v * depth);
  const py = useTransform(my, (v) => v * depth);
  return (
    <motion.div
      className={`hero-shape ${className}`}
      style={{ ...style, x: px, y: py }}
      drag
      dragMomentum={false}
      dragElastic={0.18}
      whileHover={{ scale: 1.08, rotate: 3 }}
      whileTap={{ scale: 0.9 }}
      whileDrag={{ scale: 1.12, rotate: -4, zIndex: 20 }}
      role="img"
      aria-label={label}
      title="Drag me"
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
          transition={{ type: 'spring', stiffness: 190, damping: 17, delay: baseDelay + i * 0.07 }}
          whileHover={reduce ? undefined : { y: -12, rotate: i % 2 ? 5 : -5, transition: { type: 'spring', stiffness: 420, damping: 11 } }}
        >
          {ch}
        </motion.span>
      ))}
    </>
  );
}

export default function Hero() {
  const reduce = useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const mx = useSpring(rawX, { stiffness: 55, damping: 16 });
  const my = useSpring(rawY, { stiffness: 55, damping: 16 });

  const onMouseMove = (e: React.MouseEvent) => {
    if (reduce) return;
    rawX.set(e.clientX / window.innerWidth - 0.5);
    rawY.set(e.clientY / window.innerHeight - 0.5);
  };

  return (
    <section id="home" className="hero" ref={sectionRef} onMouseMove={onMouseMove} aria-label="Introduction">
      {/* Draggable paper shapes — kept in the margins so they never cover text */}
      <Shape style={{ top: '27%', right: '4%' }} depth={-26} className="shape-pos-star" mx={mx} my={my} label="Yellow paper star">
        <svg className="shape-star" viewBox="0 0 100 100" aria-hidden="true">
          <polygon
            points="50,2 61,36 98,36 68,58 79,94 50,72 21,94 32,58 2,36 39,36"
            fill="#ffc531" stroke="#16130e" strokeWidth="3" strokeLinejoin="round"
          />
        </svg>
      </Shape>
      <Shape style={{ top: '112px', left: '14px' }} depth={12} className="shape-pos-arch" mx={mx} my={my} delay={0.7} label="Ink paper arch">
        <svg className="shape-arch" viewBox="0 0 80 110" aria-hidden="true">
          <path d="M4 108 V44 A36 36 0 0 1 76 44 V108 Z" fill="#16130e" stroke="#16130e" strokeWidth="3" />
          <path d="M22 108 V52 A18 18 0 0 1 58 52 V108 Z" fill="#f4efe4" />
        </svg>
      </Shape>
      <Shape style={{ top: '33%', right: '13%' }} depth={-16} className="shape-pos-dot" mx={mx} my={my} delay={1.3} label="Red paper dot">
        <div className="shape-dot" />
      </Shape>
      <Shape style={{ bottom: '23%', right: '4%' }} depth={20} className="shape-pos-squiggle" mx={mx} my={my} delay={0.4} label="Yellow paper squiggle">
        <svg className="shape-squiggle" viewBox="0 0 170 44" aria-hidden="true">
          <path d="M4 30 Q 24 4, 44 28 T 84 28 T 124 28 T 166 24" fill="none" stroke="#ffc531" strokeWidth="13" strokeLinecap="round" />
          <path d="M4 30 Q 24 4, 44 28 T 84 28 T 124 28 T 166 24" fill="none" stroke="#16130e" strokeWidth="2.5" strokeLinecap="round" strokeDasharray="1 7" />
        </svg>
      </Shape>
      <Shape style={{ top: '104px', right: 'clamp(16px, 16vw, 300px)' }} depth={-12} mx={mx} my={my} drift={5} className="shape-pos-ticket" delay={1} label="Open to work ticket">
        <div className="open-ticket">OPEN TO WORK</div>
      </Shape>

      <div className="frame" style={{ width: '100%' }}>
        <motion.div
          className="hero-meta"
          initial={reduce ? false : { opacity: 0, y: -16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.1 }}
        >
          <span className="pill">Java · Spring Boot · React</span>
          <span className="right-meta">Bhopal, India · 2026</span>
        </motion.div>

        <h1 aria-label="Ritesh Choubey">
          <span className="line" aria-hidden="true">
            <Letters word="RITESH" baseDelay={0.18} />
          </span>
          <span className="line red-line" aria-hidden="true">
            <Letters word="CHOUBEY" baseDelay={0.62} />
          </span>
        </h1>

        <motion.div
          className="hero-bottom"
          initial={reduce ? false : { opacity: 0, y: 34 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 120, damping: 19, delay: 1.15 }}
        >
          <p className="hero-lede">
            <strong>Java Full-Stack Developer</strong> building useful, production-minded products
            from the interface to the database.
          </p>
          <span className="hero-drag-hint" aria-hidden="true">↔ drag the shapes</span>
          <div className="hero-actions">
            <MagneticButton href="#work" className="btn btn-red">
              <span
                onClick={(e) => {
                  e.preventDefault();
                  confettiBurst(e.clientX, e.clientY);
                  scrollToId('work');
                }}
              >
                See the work ↓
              </span>
            </MagneticButton>
            <MagneticButton href={`mailto:${PROFILE.email}`} className="btn">
              Say hello ↗
            </MagneticButton>
            <MagneticButton href="/api/cv" className="btn btn-yellow" external>
              Download CV ↓
            </MagneticButton>
          </div>
        </motion.div>
      </div>

      <div className="hero-edge" aria-hidden="true">
        <JaggedEdge fill="#ebe2d2" />
      </div>
    </section>
  );
}
