import { motion, useScroll, useSpring } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import { SPRINGS } from '../lib/motion';

const LINKS = [
  { id: 'work', label: 'Work' },
  { id: 'about', label: 'About' },
  { id: 'stack', label: 'Stack' },
  { id: 'achievements', label: 'Wins' },
  { id: 'contact', label: 'Contact', cta: true },
] as const;

export function scrollToId(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  const nav = document.querySelector<HTMLElement>('.pill-nav');
  const offset = nav && window.getComputedStyle(nav).display !== 'none'
    ? nav.getBoundingClientRect().height + 24
    : 16;
  const lenis = (window as unknown as { __lenis?: { scrollTo: (t: HTMLElement, o?: object) => void } }).__lenis;
  if (lenis) lenis.scrollTo(el, { offset: id === 'home' ? 0 : -offset });
  else {
    const y = Math.max(0, el.getBoundingClientRect().top + window.scrollY - (id === 'home' ? 0 : offset));
    window.scrollTo({ top: y, behavior: 'smooth' });
  }
  if (window.location.pathname === '/') {
    history.replaceState(null, '', `#${id}`);
  }
}

export default function Nav({
  onPlayArcade,
  onOpenPalette,
}: {
  onPlayArcade: () => void;
  onOpenPalette: () => void;
}) {
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 180, damping: 30, mass: 0.35 });
  const [active, setActive] = useState('');
  const [compact, setCompact] = useState(false);
  const lastYRef = useRef(0);

  // Predictable hysteresis scroll collapse (only reacts to deliberate scrolls > 40px)
  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      const delta = y - lastYRef.current;
      if (y < 240) {
        setCompact(false);
        lastYRef.current = y;
        return;
      }
      if (delta > 48) {
        setCompact(true);
        lastYRef.current = y;
      } else if (delta < -48) {
        setCompact(false);
        lastYRef.current = y;
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const sections = LINKS.map((l) => document.getElementById(l.id)).filter(
      (el): el is HTMLElement => el !== null,
    );
    const obs = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        const top = visible[0];
        if (top) setActive(top.target.id);
      },
      { rootMargin: '-28% 0px -55% 0px', threshold: [0.05, 0.25, 0.5] },
    );
    sections.forEach((s) => obs.observe(s));
    return () => obs.disconnect();
  }, []);

  const go = (e: React.MouseEvent, id: string) => {
    e.preventDefault();
    scrollToId(id);
  };

  return (
    <>
      <motion.div className="scroll-progress" style={{ scaleX: progress }} aria-hidden="true" />
      <header className={`pill-nav${compact ? ' compact' : ''}`}>
        <a
          href="#home"
          className="brand"
          onClick={(e) => go(e, 'home')}
          aria-label="Ritesh Choubey — back to top"
        >
          RK<em>C</em>
        </a>
        <nav className="links" aria-label="Primary">
          {LINKS.map((l) => {
            const isActive = active === l.id;
            const isCta = 'cta' in l && l.cta;
            return (
              <a
                key={l.id}
                href={`#${l.id}`}
                onClick={(e) => go(e, l.id)}
                className={`nav-link${isCta ? ' nav-cta' : ''}${isActive ? ' active' : ''}`}
                aria-current={isActive ? 'true' : undefined}
              >
                {isActive && !isCta && (
                  <motion.span
                    layoutId="nav-active-pill"
                    className="nav-active-bg"
                    transition={SPRINGS.crisp}
                    aria-hidden="true"
                  />
                )}
                <span className="nav-link-text">{l.label === 'Wins' ? 'Achievements' : l.label}</span>
              </a>
            );
          })}
          <button
            type="button"
            className="nav-cmd-btn"
            onClick={onOpenPalette}
            aria-label="Open command palette (Ctrl+K)"
            title="Command palette (Ctrl+K / ⌘K)"
          >
            ⌘K
          </button>
          <button
            type="button"
            className="nav-arcade-btn"
            onClick={onPlayArcade}
            aria-haspopup="dialog"
          >
            Arcade
          </button>
        </nav>
      </header>

      <div className="mobile-nav">
        <nav aria-label="Primary mobile">
          {LINKS.map((l) => (
            <a
              key={l.id}
              href={`#${l.id}`}
              onClick={(e) => go(e, l.id)}
              className={`${'cta' in l && l.cta ? 'cta' : ''}${active === l.id ? ' active' : ''}`}
              aria-current={active === l.id ? 'true' : undefined}
            >
              {l.label}
            </a>
          ))}
        </nav>
      </div>
    </>
  );
}
