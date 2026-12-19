import { AnimatePresence, motion, useMotionValue, useReducedMotion, useSpring } from 'framer-motion';
import { useEffect, useState } from 'react';
import { SPRINGS } from '../lib/motion';

/**
 * Restrained contextual cursor indicator for desktop fine pointers.
 * Only activates over elements marked with `data-cursor="..."`.
 * Never intercepts clicks or appears on touch devices.
 */
export default function CustomCursor({ motionOff }: { motionOff: boolean }) {
  const sysReduce = useReducedMotion();
  const disabled = Boolean(sysReduce) || motionOff;
  const [enabled, setEnabled] = useState(false);
  const [label, setLabel] = useState<string | null>(null);

  const rawX = useMotionValue(-100);
  const rawY = useMotionValue(-100);
  const x = useSpring(rawX, { stiffness: 420, damping: 32, mass: 0.45 });
  const y = useSpring(rawY, { stiffness: 420, damping: 32, mass: 0.45 });

  useEffect(() => {
    if (disabled) {
      setEnabled(false);
      return;
    }
    const mq = window.matchMedia('(pointer: fine) and (min-width: 1024px)');
    const sync = () => setEnabled(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, [disabled]);

  useEffect(() => {
    if (!enabled) {
      setLabel(null);
      return;
    }
    const onMove = (e: PointerEvent) => {
      rawX.set(e.clientX + 14);
      rawY.set(e.clientY + 18);
      const target = e.target as HTMLElement | null;
      const hit = target?.closest<HTMLElement>('[data-cursor]');
      setLabel(hit?.getAttribute('data-cursor') ?? null);
    };
    const onLeave = () => setLabel(null);
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerleave', onLeave);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerleave', onLeave);
    };
  }, [enabled, rawX, rawY]);

  if (!enabled) return null;

  return (
    <AnimatePresence>
      {label && (
        <motion.div
          className="smart-cursor"
          style={{ left: x, top: y }}
          initial={{ opacity: 0, scale: 0.78 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.78 }}
          transition={SPRINGS.crisp}
          aria-hidden="true"
        >
          {label}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
