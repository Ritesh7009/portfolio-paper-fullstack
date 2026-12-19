import { motion, useScroll, useSpring } from 'framer-motion';
import { useEffect, useState } from 'react';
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
  const lenis = (window as unknown as { __lenis?: { scrollTo: (t: HTMLElement, o?: object) => void } }).__lenis;
  if (lenis) lenis.scrollTo(el, { offset: id === 'home' ? 0 : -12 });
  else el.scrollIntoView({ behavior: 'smooth' });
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
  const progress = useSpring(scrollYProgress, { stiffness: 140, damping: 26, mass: 0.4 });
  const [compact, setCompact] = useState(false);
  const [active, setActive] = useState('');

  useEffect(() => {
    let lastY = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      setCompact(y > 360 && y > lastY + 6);
      if (y < lastY - 6 || y < 360) setCompact(false);
      lastY = y;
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
        for (const e of entries) if (e.isIntersecting) setActive(e.target.id);
      },
      { rootMargin: '-38% 0px -55% 0px' },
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
            className="nav-link nav-cmd-btn"
            onClick={onOpenPalette}
            aria-label="Open command palette (Ctrl+K)"
            title="Command palette (Ctrl+K / ⌘K)"
          >
            ⌘K
          </button>
          <button
            type="button"
            className="nav-link nav-arcade-btn"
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
