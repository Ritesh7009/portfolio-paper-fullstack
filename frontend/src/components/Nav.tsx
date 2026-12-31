import { useRef, useState } from 'react';
import { PROFILE } from '../data/content';
import { useModalScrollLock } from '../lib/useModalScrollLock';

const LINKS = [
  { id: 'work', label: 'Work' },
  { id: 'about', label: 'About' },
  { id: 'stack', label: 'Stack' },
  { id: 'achievements', label: 'Achievements' },
  { id: 'contact', label: 'Contact' },
] as const;

export const SECTION_IDS = new Set(['home', ...LINKS.map((l) => l.id)]);

function getNavOffset(): number {
  const nav = document.querySelector<HTMLElement>('.masthead');
  if (nav && window.getComputedStyle(nav).display !== 'none') {
    return Math.ceil(nav.getBoundingClientRect().height + 24);
  }
  return 16;
}

export function scrollToId(id: string, opts?: { immediate?: boolean; updateHash?: boolean }) {
  const el = document.getElementById(id);
  if (!el) return;
  const offset = id === 'home' ? 0 : getNavOffset();
  const immediate = Boolean(opts?.immediate || document.documentElement.dataset.reduce === 'true');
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

interface NavProps {
  onPlayArcade: () => void;
  onOpenPalette: () => void;
  reduce: boolean;
}

const greetings = [
  ['en', 'Hello'],
  ['fr', 'Bonjour'],
  ['es', 'Hola'],
  ['it', 'Ciao'],
  ['hi', 'नमस्ते'],
] as const;

function firstVisit() {
  try {
    return !location.hash && !window.scrollY && !sessionStorage.getItem('coverSeen');
  } catch {
    return false;
  }
}

export default function Nav({ onPlayArcade, onOpenPalette, reduce }: NavProps) {
  const menu = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const [intro, setIntro] = useState(firstVisit);
  useModalScrollLock(open || (intro && !reduce));

  function dismissIntro() {
    setIntro(false);
    try {
      sessionStorage.setItem('coverSeen', '1');
    } catch {
      // Storage is optional in private browsing.
    }
  }

  function close(action?: () => void) {
    menu.current?.close();
    setOpen(false);
    if (action) requestAnimationFrame(() => action());
  }

  return (
    <>
      {intro && !reduce && (
        <button type="button" className="word-entry"
          style={{ animationDelay: `calc(var(--word-time) * ${greetings.length} + .9s)` }}
          aria-label="Skip introduction"
          autoFocus onClick={dismissIntro}
          onKeyDown={event => {
            if (event.key === 'Escape' || event.key === 'Tab') dismissIntro();
          }}
          onAnimationEnd={event => {
            if (event.target === event.currentTarget) dismissIntro();
          }}>
          {greetings.map(([lang, word], index) => (
            <span key={lang} lang={lang} aria-hidden="true"
              style={{ animationDelay: `calc(var(--word-time) * ${index})` }}>{word}</span>
          ))}
          <span className="entry-name" aria-hidden="true"
            style={{ animationDelay: `calc(var(--word-time) * ${greetings.length})` }}>Ritesh Choubey</span>
          <small>Skip intro</small>
        </button>
      )}
      <header className="masthead">
        <div className="frame header-line">
          <a className="monogram" href="#home" aria-label="Ritesh Choubey, home"
            onClick={e => { e.preventDefault(); scrollToId('home'); }}>RKC<span>.</span></a>
          <div className="header-controls">
            <button onClick={onOpenPalette} aria-label="Open command palette">⌘ K</button>
            <button className="menu-trigger" aria-expanded={open} aria-controls="site-menu"
              onClick={() => { dismissIntro(); menu.current?.showModal(); setOpen(true); }}>
              Menu <i aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>
      <dialog id="site-menu" className="site-menu" aria-label="Site menu" ref={menu}
        onCancel={() => setOpen(false)} data-lenis-prevent>
        <div className="frame menu-frame">
          <div className="header-line">
            <span className="monogram">RKC<span>.</span></span>
            <button className="menu-trigger" onClick={() => close()}>Close ×</button>
          </div>
          <nav aria-label="Primary">
            {[{ id: 'home', label: 'Home' }, ...LINKS].map(({ id, label }, index) => (
              <a key={id} aria-label={label} href={'#' + id} style={{ animationDelay: index * 35 + 'ms' }}
                onClick={event => {
                  event.preventDefault();
                  close(() => {
                    scrollToId(id);
                    const target = document.getElementById(id);
                    if (target) {
                      target.tabIndex = -1;
                      target.focus({ preventScroll: true });
                    }
                  });
                }}>
                <span className="roll-label" aria-hidden="true">
                  {Array.from(label, (letter, position) => (
                    <span className="roll-letter" key={position} data-letter={letter}
                      style={{ transitionDelay: position * 16 + 'ms', animationDelay: 100 + index * 48 + position * 20 + 'ms' }}>{letter}</span>
                  ))}
                </span>
                <span className="menu-arrow" aria-hidden="true">→</span>
              </a>
            ))}
          </nav>
          <div className="menu-social">
            <a href={PROFILE.github}>GitHub</a>
            <a href={PROFILE.linkedin}>LinkedIn</a>
            <a href={PROFILE.resumePath} download>Résumé ↓</a>
            <button onClick={() => close(onPlayArcade)}>Arcade</button>
          </div>
        </div>
      </dialog>
    </>
  );
}
