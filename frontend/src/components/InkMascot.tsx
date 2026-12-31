import { motion, useSpring, useTransform } from 'framer-motion';
import { useEffect, useRef } from 'react';

const follow = { stiffness: 125, damping: 18 };
const spikes = Array.from({ length: 36 }, (_, index) => {
  const angle = (index * Math.PI) / 18;
  const radius = index % 2 ? 131 : 162;
  return [250 + radius * Math.cos(angle), 196 + radius * Math.sin(angle)].join(',');
}).join(' ');

export default function InkMascot({ onPlay, reduce }: { onPlay: () => void; reduce: boolean }) {
  const anchor = useRef<HTMLButtonElement>(null);
  const horizontal = useSpring(0, follow);
  const vertical = useSpring(0, follow);
  const x = useTransform(horizontal, (value) => value * 42);
  const y = useTransform(vertical, (value) => value * 28);
  const rotate = useTransform(horizontal, (value) => value * 7);
  const gazeX = useTransform(horizontal, (value) => value * 15);
  const gazeY = useTransform(vertical, (value) => value * 21);

  useEffect(() => {
    if (reduce) return;
    function look(event: PointerEvent) {
      if (!anchor.current || event.pointerType === 'touch') return;
      const rect = anchor.current.getBoundingClientRect();
      if (rect.bottom < 0 || rect.top > window.innerHeight) return;
      const dx = event.clientX - rect.left - rect.width / 2;
      const dy = event.clientY - rect.top - rect.height * 0.43;
      const distance = Math.max(rect.width * 0.42, Math.hypot(dx, dy));
      horizontal.set(dx / distance);
      vertical.set(dy / distance);
    }
    function reset() {
      horizontal.set(0);
      vertical.set(0);
    }
    window.addEventListener('pointermove', look, { passive: true });
    document.addEventListener('pointerleave', reset);
    return () => {
      window.removeEventListener('pointermove', look);
      document.removeEventListener('pointerleave', reset);
    };
  }, [horizontal, vertical, reduce]);

  return (
    <button
      ref={anchor}
      type="button"
      className="ink-mascot"
      title="Play Paper Arcade"
      onClick={onPlay}
      aria-label="Play Paper Arcade"
      aria-haspopup="dialog"
    >
      <svg viewBox="0 0 500 470" fill="currentColor" aria-hidden="true">
        <defs>
          <path id="glint" d="M0 -28Q2 -2 21 0Q2 2 0 28Q-2 2 -21 0Q-2 -2 0 -28Z" />
        </defs>
        <ellipse cx="247" cy="436" rx="157" ry="12" opacity=".12" />
        <g fill="var(--red)">
          <use href="#glint" transform="translate(65 109) rotate(-12)" />
          <use href="#glint" transform="translate(429 64) scale(.78)" />
          <use href="#glint" transform="translate(456 91) scale(.42)" />
        </g>
        <motion.g style={reduce ? undefined : { x, y, rotate }}>
          <g fill="none" stroke="currentColor" strokeWidth="13" strokeLinecap="round">
            <path d="M206 287Q183 336 186 393M283 298Q332 315 304 384" />
            <path d="M131 235Q60 270 88 331M371 227Q439 244 449 171" />
          </g>
          <g stroke="currentColor" strokeWidth="5" fill="var(--red)" strokeLinejoin="round">
            <path d="M161 382Q183 368 207 380L212 424Q176 439 104 425Q91 394 161 392Z" />
            <path d="M290 369Q309 369 327 386L319 397Q372 394 374 425Q337 439 259 425Z" />
            <path
              d="M101 417Q158 425 212 414L212 427Q155 440 101 427ZM262 415Q318 425 374 415V428Q309 440 258 427Z"
              fill="var(--paper)"
            />
          </g>
          <path
            d="M145 392l6 9m7 -11 6 9m169 -4 -5 8m18 -5 -5 8"
            stroke="var(--paper)"
            strokeWidth="4"
            strokeLinecap="round"
          />
          <g fill="var(--paper)" stroke="currentColor" strokeWidth="5" strokeLinejoin="round">
            <path d="M71 321Q88 315 99 311L106 326Q127 346 111 354L100 348Q105 376 90 369Q77 379 71 364Q54 366 71 338Z" />
            <path d="M423 176L427 157Q401 128 419 127L431 137Q428 93 444 109L448 130Q458 90 469 109L463 137Q490 112 486 134L465 165L458 184Z" />
          </g>
          <polygon points={spikes} stroke="currentColor" strokeWidth="7" strokeLinejoin="round" />
          <g className="ink-eyes" fill="var(--paper)">
            {[209, 291].map((cx) => (
              <g key={cx}>
                <ellipse cx={cx} cy="176" rx="36" ry="56" />
                <motion.g style={reduce ? undefined : { x: gazeX, y: gazeY }}>
                  <ellipse cx={cx} cy="178" rx="17" ry="28" fill="var(--ink)" />
                  <circle cx={cx - 5} cy="167" r="5" />
                </motion.g>
              </g>
            ))}
          </g>
          <path
            d="M216 253Q249 284 284 253"
            fill="none"
            stroke="var(--paper)"
            strokeWidth="7"
            strokeLinecap="round"
          />
        </motion.g>
      </svg>
    </button>
  );
}
