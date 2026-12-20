import { motion, useScroll, useSpring } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';

const LINKS = [
  { id: 'work', label: 'Work' },
  { id: 'about', label: 'About' },
  { id: 'stack', label: 'Stack' },
  { id: 'achievements', label: 'Wins' },
  { id: 'contact', label: 'Contact', cta: true },
] as const;

export const SECTION_IDS = new Set(['home', ...LINKS.map((l) => l.id)]);

function getNavOffset(): number {
  const nav = document.querySelector<HTMLElement>('.pill-nav');
  if (nav && window.getComputedStyle(nav).display !== 'none') {
    return Math.ceil(nav.getBoundingClientRect().height + 24);
  }
  return 16;
}

export function scrollToId(id: string, opts?: { immediate?: boolean; updateHash?: boolean }) {
  const el = document.getElementById(id);
  if (!el) return;
  const offset = id === 'home' ? 0 : getNavOffset();
  const immediate = Boolean(opts?.immediate);
  const updateHash = opts?.updateHash !== false;
  const targetY =
    id === 'home' ? 0 : Math.max(0, el.getBoundingClientRect().top + window.scrollY - offset);

  const lenis = (
    window as unknown as {
      __lenis?: {
        scrollTo: (
          t: number | HTMLElement,
          o?: { offset?: number; immediate?: boolean; force?: boolean },
        ) => void;
      };
    }
  ).__lenis;

  if (lenis) {
    if (immediate) {
      lenis.scrollTo(targetY, { immediate: true, force: true });
      window.scrollTo({ top: targetY, behavior: 'auto' });
      document.documentElement.scrollTop = targetY;
    } else {
      lenis.scrollTo(el, { offset: -offset });
    }
  } else {
    window.scrollTo({ top: targetY, behavior: immediate ? 'auto' : 'smooth' });
    if (immediate) document.documentElement.scrollTop = targetY;
  }

  if (updateHash && window.location.pathname === '/') {
    const nextHash = id === 'home' ? '' : `#${id}`;
    if (window.location.hash !== nextHash) {
      history.replaceState(null, '', nextHash || '/');
    }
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
  const [active, setActive] = useState(() => {
    const h = window.location.hash.replace(/^#/, '');
    return h && h !== 'home' && SECTION_IDS.has(h) ? h : '';
  });
  const [compact, setCompact] = useState(false);
  const lastYRef = useRef(0);

  // Predictable hysteresis scroll collapse (only reacts to deliberate scrolls > 48px)
  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      const delta = y - lastYRef.current;
      if (y < 240) {
        setCompact(false);
        setActive((prev) => (y < 120 ? '' : prev));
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

  // Deterministic active-section tracking based on viewport anchor line
  useEffect(() => {
    const computeActive = () => {
      const y = window.scrollY;
      if (y < 140) {
        setActive('');
        return;
      }
      const nearBottom =
        window.innerHeight + y >= document.documentElement.scrollHeight - 40;
      if (nearBottom) {
        setActive('contact');
        return;
      }
      const anchorLine = Math.max(120, Math.min(window.innerHeight * 0.32, 260));
      let current = '';
      for (const l of LINKS) {
        const el = document.getElementById(l.id);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= anchorLine) {
          current = l.id;
        }
      }
      setActive(current);
    };

    computeActive();
    let raf = 0;
    const onScroll = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        computeActive();
      });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    window.addEventListener('hashchange', computeActive);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      window.removeEventListener('hashchange', computeActive);
    };
  }, []);

  const go = (e: React.MouseEvent, id: string) => {
    e.preventDefault();
    setActive(id === 'home' ? '' : id);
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
                {l.label === 'Wins' ? 'Achievements' : l.label}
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
