import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import { SPRINGS } from '../lib/motion';

const MASCOT_HIDE_KEY = 'paper-mascot-hidden-v1';

/**
 * Original folded-paper mascot ("Nib").
 * Eyes track the cursor on fine pointers, hops on click, can be gently dragged,
 * and opens quick playful actions without obstructing the interface.
 */
export default function PaperMascot({
  motionOff,
  suppressed = false,
  onOpenArcade,
  onOpenTerminal,
  onToggleGravity,
  gravityOn,
}: {
  motionOff: boolean;
  suppressed?: boolean;
  onOpenArcade: () => void;
  onOpenTerminal: () => void;
  onToggleGravity: () => void;
  gravityOn: boolean;
}) {
  const sysReduce = useReducedMotion();
  const reduce = Boolean(sysReduce) || motionOff;
  const [hidden, setHidden] = useState<boolean>(() => {
    try {
      return window.localStorage.getItem(MASCOT_HIDE_KEY) === '1';
    } catch {
      return false;
    }
  });
  const [inHero, setInHero] = useState(true);
  useEffect(() => {
    const hero = document.querySelector('#home .cover-layout');
    if (!hero) return;
    const observer = new IntersectionObserver(([entry]) => {
      setInHero(Boolean(entry?.isIntersecting));
      if (entry?.isIntersecting) setMenuOpen(false);
    // Observe the content above the footer edge, excluding the fixed header.
    }, { rootMargin: '-58px 0px 0px' });
    observer.observe(hero);
    return () => observer.disconnect();
  }, []);

  const [menuOpen, setMenuOpen] = useState(false);
  const [mood, setMood] = useState<'idle' | 'happy' | 'blink'>('idle');
  const [pupil, setPupil] = useState({ x: 0, y: 0 });
  const bodyRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (hidden || inHero || suppressed || reduce) return;

    const onMove = (e: PointerEvent) => {
      const el = bodyRef.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const dx = e.clientX - (r.left + r.width / 2);
      const dy = e.clientY - (r.top + r.height / 2);
      const dist = Math.max(1, Math.hypot(dx, dy));
      const clamp = Math.min(1, dist / 200);
      setPupil({ x: (dx / dist) * 2.6 * clamp, y: (dy / dist) * 2.2 * clamp });
    };
    window.addEventListener('pointerdown', onMove, { passive: true });
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => {
      window.removeEventListener('pointerdown', onMove);
      window.removeEventListener('pointermove', onMove);
    };
  }, [hidden, inHero, suppressed, reduce]);

  useEffect(() => {
    if (hidden || inHero || suppressed || reduce) return;
    const id = window.setInterval(() => {
      setMood((m) => (m === 'happy' ? m : 'blink'));
      window.setTimeout(() => {
        setMood((m) => (m === 'blink' ? 'idle' : m));
      }, 150);
    }, 4200);
    return () => window.clearInterval(id);
  }, [hidden, inHero, suppressed, reduce]);

  const dismiss = () => {
    setHidden(true);
    setMenuOpen(false);
    try {
      window.localStorage.setItem(MASCOT_HIDE_KEY, '1');
    } catch {
      /* ignore */
    }
  };

  if (hidden || inHero || suppressed) {
    return null;
  }

  return (
    <div className="mascot-dock" ref={bodyRef}>
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            className="mascot-menu"
            role="menu"
            aria-label="Paper mascot quick actions"
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: 8, scale: 0.92 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: 6, scale: 0.94 }}
            transition={SPRINGS.crisp}
          >
            <p className="mascot-say">Hi! Need a quick detour?</p>
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setMenuOpen(false);
                onOpenArcade();
              }}
            >
              Play Arcade ↗
            </button>
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setMenuOpen(false);
                onToggleGravity();
              }}
            >
              {gravityOn ? 'Reset Gravity' : 'Gravity Mode'}
            </button>
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setMenuOpen(false);
                onOpenTerminal();
              }}
            >
              Info Terminal
            </button>
            <button type="button" role="menuitem" className="muted" onClick={dismiss}>
              Hide Nib
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.button
        type="button"
        className="mascot-btn"
        aria-label="Nib the paper mascot — click for quick actions"
        aria-expanded={menuOpen}
        data-cursor="Hi!"
        drag={!reduce && window.matchMedia('(pointer: fine)').matches}
        dragSnapToOrigin
        dragElastic={0.35}
        whileHover={reduce ? undefined : { scale: 1.08, rotate: -4 }}
        whileTap={reduce ? undefined : { scale: 0.92, y: -4 }}
        onClick={() => {
          setMenuOpen((o) => !o);
          setMood('happy');
          window.setTimeout(() => setMood('idle'), 900);
        }}
      >
        <svg viewBox="0 0 64 64" width="52" height="52" aria-hidden="true">
          {/* Folded paper square body */}
          <rect x="12" y="16" width="40" height="38" rx="4" fill="#ffc531" stroke="#16130e" strokeWidth="3" />
          {/* Dog-ear fold corner */}
          <polygon points="38,16 52,16 52,30" fill="#f4efe4" stroke="#16130e" strokeWidth="3" strokeLinejoin="round" />
          <line x1="38" y1="16" x2="38" y2="30" stroke="#16130e" strokeWidth="2.5" />
          <line x1="38" y1="30" x2="52" y2="30" stroke="#16130e" strokeWidth="2.5" />
          {/* Tiny red paper bookmark ear */}
          <polygon points="20,16 24,6 28,16" fill="#e8491d" stroke="#16130e" strokeWidth="2.5" strokeLinejoin="round" />
          {/* Eyes */}
          {mood === 'blink' ? (
            <>
              <line x1="21" y1="35" x2="29" y2="35" stroke="#16130e" strokeWidth="3" strokeLinecap="round" />
              <line x1="35" y1="35" x2="43" y2="35" stroke="#16130e" strokeWidth="3" strokeLinecap="round" />
            </>
          ) : (
            <>
              <circle cx="25" cy="35" r="4.5" fill="#fffdf6" stroke="#16130e" strokeWidth="2" />
              <circle cx={25 + pupil.x} cy={35 + pupil.y} r="2.1" fill="#16130e" />
              <circle cx="39" cy="35" r="4.5" fill="#fffdf6" stroke="#16130e" strokeWidth="2" />
              <circle cx={39 + pupil.x} cy={35 + pupil.y} r="2.1" fill="#16130e" />
            </>
          )}
          {/* Mouth */}
          {mood === 'happy' ? (
            <path d="M25 43 Q32 49 39 43" fill="none" stroke="#16130e" strokeWidth="2.6" strokeLinecap="round" />
          ) : (
            <path d="M27 44 Q32 46 37 44" fill="none" stroke="#16130e" strokeWidth="2.4" strokeLinecap="round" />
          )}
        </svg>
      </motion.button>
    </div>
  );
}
