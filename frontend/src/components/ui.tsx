import { motion, useReducedMotion } from 'framer-motion';
import { useEffect, useRef, type ReactNode, type MouseEvent as ReactMouseEvent } from 'react';

export function Eyebrow({ children }: { children: ReactNode }) {
  return (
    <motion.p
      className="eyebrow"
      initial={{ opacity: 0, x: -24 }}
      whileInView={{ opacity: 1, x: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ type: 'spring', stiffness: 160, damping: 20 }}
    >
      {children}
    </motion.p>
  );
}

/**
 * Rolling-letter headline. Always ends fully visible and respects reduced motion.
 */
export function RollingHeadline({ lines }: { lines: ReactNode[] }) {
  const reduce = useReducedMotion();
  return (
    <motion.h2
      className="headline"
      initial={reduce ? false : 'hidden'}
      whileInView="visible"
      viewport={{ once: true, margin: '-60px' }}
      transition={{ staggerChildren: 0.022 }}
    >
      {lines.map((line, li) => (
        <span className="roll-line" key={li}>
          {typeof line === 'string'
            ? line.split(' ').map((word, wi, words) => (
                <span key={wi}>
                  <span className="roll-word">
                    {word.split('').map((ch, i) => (
                      <motion.span
                        key={i}
                        className="roll-char"
                        variants={{
                          hidden: { y: '112%', rotate: 6 },
                          visible: {
                            y: '0%',
                            rotate: 0,
                            transition: { type: 'spring', stiffness: 215, damping: 24 },
                          },
                        }}
                      >
                        {ch}
                      </motion.span>
                    ))}
                  </span>
                  {wi < words.length - 1 ? ' ' : ''}
                </span>
              ))
            : line}
        </span>
      ))}
    </motion.h2>
  );
}

export function MagneticButton({
  href,
  className = 'btn',
  children,
  external = false,
  download,
  onClick,
}: {
  href: string;
  className?: string;
  children: ReactNode;
  external?: boolean;
  download?: string;
  onClick?: (e: ReactMouseEvent<HTMLAnchorElement>) => void;
}) {
  const ref = useRef<HTMLAnchorElement>(null);
  const reduce = useReducedMotion();
  const onMove = (e: ReactMouseEvent) => {
    if (reduce || !ref.current) return;
    if (!window.matchMedia('(pointer: fine)').matches) return;
    const r = ref.current.getBoundingClientRect();
    const x = (e.clientX - r.left - r.width / 2) * 0.2;
    const y = (e.clientY - r.top - r.height / 2) * 0.28;
    ref.current.style.transform = `translate(${x}px, ${y}px)`;
  };
  const onLeave = () => {
    if (ref.current) ref.current.style.transform = '';
  };
  return (
    <a
      ref={ref}
      href={href}
      className={className}
      onMouseMove={onMove}
      onMouseLeave={onLeave}
      onClick={onClick}
      {...(download ? { download } : {})}
      {...(external ? { target: '_blank', rel: 'noreferrer' } : {})}
    >
      {children}
    </a>
  );
}

/** Jagged torn-paper edge between sections (pop-up-book scene cut). */
export function JaggedEdge({ fill, flip = false, className = '' }: { fill: string; flip?: boolean; className?: string }) {
  const points =
    '0,84 60,40 130,66 210,26 300,58 390,18 480,52 570,30 660,64 750,22 840,56 930,34 1020,62 1110,24 1200,54 1290,30 1370,60 1440,36 1440,84';
  return (
    <svg
      className={`jagged-edge ${className}`}
      viewBox="0 0 1440 84"
      preserveAspectRatio="none"
      aria-hidden="true"
      style={flip ? { transform: 'scaleY(-1)' } : undefined}
    >
      <polygon points={points} fill={fill} />
    </svg>
  );
}

/* ------------------------------ Confetti -------------------------------- */

interface Particle {
  x: number; y: number; vx: number; vy: number;
  w: number; h: number; rot: number; vr: number; color: string; life: number;
}
const CONFETTI_COLORS = ['#e8491d', '#2b4bff', '#ffc531', '#16130e', '#f4efe4'];

export function ConfettiCanvas() {
  const ref = useRef<HTMLCanvasElement>(null);
  const reduce = useReducedMotion();

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    let particles: Particle[] = [];
    let raf = 0;
    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const tick = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      particles = particles.filter((p) => p.life > 0 && p.y < canvas.height + 40);
      for (const p of particles) {
        p.vy += 0.32;
        p.vx *= 0.99;
        p.x += p.vx;
        p.y += p.vy;
        p.rot += p.vr;
        p.life -= 1;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.globalAlpha = Math.min(1, p.life / 40);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        ctx.restore();
      }
      if (particles.length > 0) raf = requestAnimationFrame(tick);
      else ctx.clearRect(0, 0, canvas.width, canvas.height);
    };

    const burst = (e: Event) => {
      if (reduce) return;
      const { x, y } = (e as CustomEvent<{ x: number; y: number }>).detail;
      for (let i = 0; i < 65; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 3.5 + Math.random() * 8;
        particles.push({
          x, y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 5.5,
          w: 6 + Math.random() * 6,
          h: 4 + Math.random() * 5,
          rot: Math.random() * Math.PI,
          vr: (Math.random() - 0.5) * 0.28,
          color: CONFETTI_COLORS[i % CONFETTI_COLORS.length] ?? '#ffc531',
          life: 62 + Math.random() * 40,
        });
      }
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(tick);
    };
    window.addEventListener('paper-confetti', burst);
    return () => {
      window.removeEventListener('paper-confetti', burst);
      window.removeEventListener('resize', resize);
      cancelAnimationFrame(raf);
    };
  }, [reduce]);

  return <canvas ref={ref} className="confetti-canvas" aria-hidden="true" />;
}

/* --------------------------- Cursor sticker trail ------------------------ */

const STICKERS = ['API', 'JAVA', 'SQL', 'WS', '01'];

export function CursorTrail() {
  const reduce = useReducedMotion();
  useEffect(() => {
    if (reduce) return;
    if (!window.matchMedia('(pointer: fine)').matches) return;
    let last = 0;
    let idx = 0;
    const onMove = (e: PointerEvent) => {
      const now = performance.now();
      if (now - last < 160) return;
      last = now;
      const el = document.createElement('span');
      el.className = 'cursor-sticker';
      el.textContent = STICKERS[idx++ % STICKERS.length] ?? 'API';
      el.style.left = `${e.clientX}px`;
      el.style.top = `${e.clientY + 18}px`;
      const rot = (Math.random() - 0.5) * 20;
      el.animate(
        [
          { transform: `translate(-50%,-50%) rotate(${rot}deg) scale(0.65)`, opacity: 0 },
          { transform: `translate(-50%,-90%) rotate(${rot}deg) scale(0.95)`, opacity: 0.9, offset: 0.25 },
          { transform: `translate(-50%,-185%) rotate(${rot + 6}deg) scale(0.88)`, opacity: 0 },
        ],
        { duration: 760, easing: 'ease-out' },
      ).onfinish = () => el.remove();
      document.body.appendChild(el);
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, [reduce]);
  return null;
}
