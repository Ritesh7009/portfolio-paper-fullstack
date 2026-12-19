import { motion, useReducedMotion } from 'framer-motion';
import { useEffect, useRef, type ReactNode, type MouseEvent as ReactMouseEvent } from 'react';

export function Eyebrow({ children }: { children: ReactNode }) {
  return (
    <motion.p
      className="eyebrow"
      initial={{ opacity: 0, x: -16 }}
      whileInView={{ opacity: 1, x: 0 }}
      viewport={{ once: true, margin: '-20px' }}
      transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
    >
      {children}
    </motion.p>
  );
}

/**
 * Rolling-letter headline with proper screen-reader semantics.
 * Exposes complete text via aria-label and hides animated character spans from assistive tech.
 */
export function RollingHeadline({ lines }: { lines: ReactNode[] }) {
  const reduce = useReducedMotion();
  const plainText = lines
    .map((l) => (typeof l === 'string' ? l : ''))
    .filter(Boolean)
    .join(' ');

  return (
    <motion.h2
      className="headline"
      aria-label={plainText || undefined}
      initial={reduce ? false : 'hidden'}
      whileInView="visible"
      viewport={{ once: true, margin: '-20px' }}
      transition={{ staggerChildren: 0.014 }}
    >
      {lines.map((line, li) => (
        <span className="roll-line" key={li} aria-hidden={plainText ? 'true' : undefined}>
          {typeof line === 'string'
            ? line.split(' ').map((word, wi, words) => (
                <span key={wi}>
                  <span className="roll-word">
                    {word.split('').map((ch, i) => (
                      <motion.span
                        key={i}
                        className="roll-char"
                        variants={{
                          hidden: { y: '105%', opacity: 0.2 },
                          visible: {
                            y: '0%',
                            opacity: 1,
                            transition: { type: 'spring', stiffness: 260, damping: 26 },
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
    const x = (e.clientX - r.left - r.width / 2) * 0.16;
    const y = (e.clientY - r.top - r.height / 2) * 0.2;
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

/** Jagged torn-paper edge between sections. */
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
      for (let i = 0; i < 48; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 3.2 + Math.random() * 7;
        particles.push({
          x, y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 4.8,
          w: 5 + Math.random() * 5,
          h: 4 + Math.random() * 4,
          rot: Math.random() * Math.PI,
          vr: (Math.random() - 0.5) * 0.25,
          color: CONFETTI_COLORS[i % CONFETTI_COLORS.length] ?? '#ffc531',
          life: 52 + Math.random() * 32,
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

/* --------------------- Restrained Cursor sticker trail ------------------ */

const STICKERS = ['API', 'JAVA', 'SQL', 'WS'];
const TRAIL_BLOCK_SELECTOR =
  '[role="dialog"], .pong-backdrop, .cmd-backdrop, .lightbox-backdrop, .arch-figure, form, input, textarea, select, canvas, button, a, .work-card, .drawer';

export function CursorTrail() {
  const reduce = useReducedMotion();
  useEffect(() => {
    if (reduce) return;
    if (!window.matchMedia('(pointer: fine)').matches) return;
    let last = 0;
    let idx = 0;
    const onMove = (e: PointerEvent) => {
      const target = e.target as HTMLElement | null;
      if (target?.closest(TRAIL_BLOCK_SELECTOR)) return;
      const now = performance.now();
      if (now - last < 320) return;
      last = now;
      const el = document.createElement('span');
      el.className = 'cursor-sticker';
      el.setAttribute('aria-hidden', 'true');
      el.textContent = STICKERS[idx++ % STICKERS.length] ?? 'API';
      el.style.left = `${e.clientX}px`;
      el.style.top = `${e.clientY + 18}px`;
      const rot = (Math.random() - 0.5) * 14;
      el.animate(
        [
          { transform: `translate(-50%,-50%) rotate(${rot}deg) scale(0.7)`, opacity: 0 },
          { transform: `translate(-50%,-85%) rotate(${rot}deg) scale(0.92)`, opacity: 0.72, offset: 0.25 },
          { transform: `translate(-50%,-155%) rotate(${rot + 4}deg) scale(0.85)`, opacity: 0 },
        ],
        { duration: 640, easing: 'ease-out' },
      ).onfinish = () => el.remove();
      document.body.appendChild(el);
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, [reduce]);
  return null;
}
