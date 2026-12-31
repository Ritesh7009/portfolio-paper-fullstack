import { motion, useReducedMotion } from 'framer-motion';
import { useEffect, useMemo, useRef, useState } from 'react';
import { PROFILE, type Project } from '../data/content';
import { SPRINGS } from '../lib/motion';
import { useModalScrollLock } from '../lib/useModalScrollLock';

export interface CommandAction {
  id: string;
  label: string;
  group: 'Navigation' | 'Case Studies' | 'Actions' | 'Play';
  hint?: string;
  keywords?: string;
  href?: string;
  run?: () => void;
}

export default function CommandPalette({
  projects,
  gravityOn,
  motionOff,
  onClose,
  onNavigateSection,
  onOpenProject,
  onOpenResume,
  onOpenArcade,
  onOpenTerminal,
  onToggleGravity,
  onToggleMotion,
}: {
  projects: Project[];
  gravityOn: boolean;
  motionOff: boolean;
  onClose: () => void;
  onNavigateSection: (id: string) => void;
  onOpenProject: (id: string) => void;
  onOpenResume: () => void;
  onOpenArcade: () => void;
  onOpenTerminal: () => void;
  onToggleGravity: () => void;
  onToggleMotion: () => void;
}) {
  const sysReduce = useReducedMotion();
  const reduce = Boolean(sysReduce) || motionOff;
  const inputRef = useRef<HTMLInputElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const [query, setQuery] = useState('');
  const [caret, setCaret] = useState<number | null>(null);
  function trackCaret(input: HTMLInputElement) {
    const position = input.selectionStart;
    if (reduce || position === null || position !== input.selectionEnd ||
        !window.matchMedia('(pointer:fine)').matches || /[^ -~]/.test(input.value)) {
      setCaret(null);
      return;
    }
    const context = document.createElement('canvas').getContext('2d');
    if (!context) return;
    context.font = getComputedStyle(input).font;
    const offset = context.measureText(input.value.slice(0, position)).width - input.scrollLeft;
    setCaret(offset < 0 || offset >= input.clientWidth ? null : offset);
  }
  const [activeIdx, setActiveIdx] = useState(0);

  const actions = useMemo<CommandAction[]>(() => {
    const base: CommandAction[] = [
      { id: 'nav-work', label: 'Go to Projects', group: 'Navigation', hint: '#work', keywords: 'work showcase portfolio', run: () => onNavigateSection('work') },
      { id: 'nav-about', label: 'Go to About & Experience', group: 'Navigation', hint: '#about', keywords: 'bio internship 3skill education', run: () => onNavigateSection('about') },
      { id: 'nav-stack', label: 'Go to Technical Stack', group: 'Navigation', hint: '#stack', keywords: 'skills tools java spring redis', run: () => onNavigateSection('stack') },
      { id: 'nav-achievements', label: 'Go to Achievements', group: 'Navigation', hint: '#achievements', keywords: 'wins timeline finalist', run: () => onNavigateSection('achievements') },
      { id: 'nav-contact', label: 'Go to Contact', group: 'Navigation', hint: '#contact', keywords: 'email message form', run: () => onNavigateSection('contact') },
      ...projects.map<CommandAction>((p) => ({
        id: `proj-${p.id}`,
        label: p.title,
        group: 'Case Studies',
        hint: p.num,
        keywords: `${p.subtitle} ${p.kind} ${p.tech.join(' ')}`,
        run: () => onOpenProject(p.id),
      })),
      { id: 'act-resume', label: 'Open Resume Viewer', group: 'Actions', hint: 'PDF', keywords: 'cv download résumé', run: onOpenResume },
      { id: 'act-github', label: 'Open GitHub Profile', group: 'Actions', hint: '↗', keywords: 'code repos ritesh7009', href: PROFILE.github },
      { id: 'act-linkedin', label: 'Open LinkedIn Profile', group: 'Actions', hint: '↗', keywords: 'social profile', href: PROFILE.linkedin },
      { id: 'play-arcade', label: 'Open Paper Arcade', group: 'Play', hint: 'P', keywords: 'games pong snake breakout dodge', run: onOpenArcade },
      { id: 'play-terminal', label: 'Open Info Terminal', group: 'Play', hint: '`', keywords: 'retro console cli help', run: onOpenTerminal },
      { id: 'play-gravity', label: gravityOn ? 'Reset Hero Gravity' : 'Toggle Hero Gravity Mode', group: 'Play', hint: 'FX', keywords: 'physics antigravity drop', run: onToggleGravity },
      { id: 'act-motion', label: motionOff ? 'Enable Decorative Animations' : 'Reduce Decorative Animations', group: 'Actions', hint: 'A11y', keywords: 'motion reduced accessibility', run: onToggleMotion },
    ];
    return base;
  }, [
    projects,
    gravityOn,
    motionOff,
    onNavigateSection,
    onOpenProject,
    onOpenResume,
    onOpenArcade,
    onOpenTerminal,
    onToggleGravity,
    onToggleMotion,
  ]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return actions;
    return actions.filter(
      (a) =>
        a.label.toLowerCase().includes(q) ||
        a.group.toLowerCase().includes(q) ||
        (a.keywords?.toLowerCase().includes(q) ?? false),
    );
  }, [actions, query]);

  useEffect(() => {
    setActiveIdx(0);
  }, [query]);

  useModalScrollLock(true);

  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null;
    inputRef.current?.focus({ preventScroll: true });

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      prev?.focus?.({ preventScroll: true });
    };
  }, [onClose]);

  const execute = (action: CommandAction | undefined) => {
    if (!action) return;
    if (action.href) {
      const a = document.createElement('a');
      a.href = action.href;
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      document.body.appendChild(a);
      a.click();
      a.remove();
      onClose();
      return;
    }
    onClose();
    window.setTimeout(() => action.run?.(), 30);
  };

  return (
    <motion.div
      className="cmd-backdrop"
      data-lenis-prevent
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
    >
      <motion.div
        ref={dialogRef}
        className="cmd-dialog"
        data-lenis-prevent
        role="dialog"
        aria-modal="true"
        aria-label="Command palette"
        initial={reduce ? { opacity: 0 } : { opacity: 0, y: -20, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={reduce ? { opacity: 0 } : { opacity: 0, y: -14, scale: 0.98 }}
        transition={SPRINGS.crisp}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="cmd-input-row">
          <span className="cmd-prefix" aria-hidden="true">⌘K</span>
          <div className="search-field">
          <input
            ref={inputRef}
            style={{ caretColor: caret === null ? undefined : 'transparent' }}
            onSelect={event => trackCaret(event.currentTarget)}
            onFocus={event => trackCaret(event.currentTarget)}
            onScroll={event => trackCaret(event.currentTarget)}
            onBlur={() => setCaret(null)}
            onCompositionStart={() => setCaret(null)}
            className="cmd-input"
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'ArrowDown') {
                e.preventDefault();
                setActiveIdx((i) => Math.min(filtered.length - 1, i + 1));
              } else if (e.key === 'ArrowUp') {
                e.preventDefault();
                setActiveIdx((i) => Math.max(0, i - 1));
              } else if (e.key === 'Enter') {
                e.preventDefault();
                execute(filtered[activeIdx]);
              }
            }}
            placeholder="Jump to a project, section, resume, or game…"
            aria-label="Search commands"
          />
          {caret !== null && <motion.span className="search-caret" aria-hidden="true"
            initial={false} animate={{ x: caret }} transition={{ type: 'spring', stiffness: 600, damping: 40 }} />}
          </div>
          <button type="button" className="cmd-esc" onClick={onClose} aria-label="Close command palette">
            Esc
          </button>
        </div>

        <ul className="cmd-list" role="listbox" aria-label="Available commands">
          {filtered.length === 0 ? (
            <li className="cmd-empty">No commands match “{query}”.</li>
          ) : (
            filtered.map((item, idx) => (
              <li key={item.id} role="option" aria-selected={idx === activeIdx}>
                <button
                  type="button"
                  className={`cmd-item${idx === activeIdx ? ' active' : ''}`}
                  onMouseEnter={() => setActiveIdx(idx)}
                  onClick={() => execute(item)}
                >
                  <span className="cmd-item-main">
                    <span className="cmd-item-group">{item.group}</span>
                    <span className="cmd-item-label">{item.label}</span>
                  </span>
                  {item.hint && <span className="cmd-item-hint">{item.hint}</span>}
                </button>
              </li>
            ))
          )}
        </ul>
      </motion.div>
    </motion.div>
  );
}
