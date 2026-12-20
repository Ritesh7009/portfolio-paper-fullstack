import { motion, useReducedMotion } from 'framer-motion';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { PROFILE, type Project } from '../data/content';
import { SPRINGS } from '../lib/motion';
import { useModalScrollLock } from '../lib/useModalScrollLock';

interface Line {
  id: number;
  kind: 'cmd' | 'out';
  text: string;
}

/**
 * Optional retro paper-styled info terminal.
 * Supports real portfolio commands without fake telemetry or fabricated stats.
 */
export default function InfoTerminal({
  projects,
  motionOff,
  onClose,
  onOpenProject,
  onOpenArcade,
  onToggleGravity,
  onOpenResume,
}: {
  projects: Project[];
  motionOff: boolean;
  onClose: () => void;
  onOpenProject: (id: string) => void;
  onOpenArcade: () => void;
  onToggleGravity: () => void;
  onOpenResume: () => void;
}) {
  const sysReduce = useReducedMotion();
  const reduce = Boolean(sysReduce) || motionOff;
  const inputRef = useRef<HTMLInputElement>(null);
  const logRef = useRef<HTMLDivElement>(null);
  const seqRef = useRef(2);
  const [cmd, setCmd] = useState('');
  const [lines, setLines] = useState<Line[]>([
    { id: 0, kind: 'out', text: `${PROFILE.name} — Paper Portfolio Info Terminal` },
    { id: 1, kind: 'out', text: 'Type "help" for available commands.' },
  ]);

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

  useEffect(() => {
    logRef.current?.scrollTo({ top: logRef.current.scrollHeight });
  }, [lines]);

  const append = (next: Array<{ kind: 'cmd' | 'out'; text: string }>) => {
    setLines((prev) => [
      ...prev,
      ...next.map((item) => ({ ...item, id: seqRef.current++ })),
    ]);
  };

  const runCommand = (raw: string) => {
    const trimmed = raw.trim();
    const lower = trimmed.toLowerCase();
    if (!trimmed) return;

    if (lower === 'clear') {
      setLines([]);
      return;
    }
    if (lower === 'exit' || lower === 'quit') {
      onClose();
      return;
    }
    if (lower === 'help') {
      append([
        { kind: 'cmd', text: trimmed },
        {
          kind: 'out',
          text: [
            'about     — Role, education & internship',
            'projects  — List all 6 featured projects',
            'open <id> — Open a case study (e.g. open mandisaathi)',
            'skills    — Primary stack & learning direction',
            'resume    — Open the PDF resume viewer',
            'arcade    — Launch Paper Arcade (4 games)',
            'gravity   — Toggle hero shapes gravity mode',
            'clear     — Clear output',
            'exit      — Close terminal',
          ].join('\n'),
        },
      ]);
      return;
    }
    if (lower === 'about') {
      append([
        { kind: 'cmd', text: trimmed },
        {
          kind: 'out',
          text: `${PROFILE.fullName} · ${PROFILE.role}\n${PROFILE.degree} at ${PROFILE.institute}\nInternship: Full Stack Developer Intern at 3skill (Nov 2025 – Jan 2026)\nEmail: ${PROFILE.email}`,
        },
      ]);
      return;
    }
    if (lower === 'projects') {
      append([
        { kind: 'cmd', text: trimmed },
        {
          kind: 'out',
          text: projects.map((p) => `${p.num}. ${p.title} (${p.id}) — ${p.status}`).join('\n'),
        },
      ]);
      return;
    }
    if (lower.startsWith('open ')) {
      const slug = lower.slice(5).trim();
      const found = projects.find((p) => p.id === slug || p.title.toLowerCase() === slug);
      if (found) {
        append([
          { kind: 'cmd', text: trimmed },
          { kind: 'out', text: `Opening ${found.title} case study…` },
        ]);
        window.setTimeout(() => {
          onClose();
          onOpenProject(found.id);
        }, 120);
      } else {
        append([
          { kind: 'cmd', text: trimmed },
          { kind: 'out', text: `No project found for "${slug}". Try "projects".` },
        ]);
      }
      return;
    }
    if (lower === 'skills') {
      append([
        { kind: 'cmd', text: trimmed },
        {
          kind: 'out',
          text: 'Active: Java 21, Spring Boot, PostgreSQL, Redis, React, TypeScript, Node.js, Express, MongoDB, Docker\nLearning: Python & FastAPI',
        },
      ]);
      return;
    }
    if (lower === 'arcade') {
      onClose();
      onOpenArcade();
      return;
    }
    if (lower === 'resume') {
      onClose();
      onOpenResume();
      return;
    }
    if (lower === 'gravity') {
      onToggleGravity();
      append([
        { kind: 'cmd', text: trimmed },
        { kind: 'out', text: 'Toggled Hero shapes gravity mode.' },
      ]);
      return;
    }
    append([
      { kind: 'cmd', text: trimmed },
      { kind: 'out', text: `Unknown command "${trimmed}". Type "help".` },
    ]);
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    runCommand(cmd);
    setCmd('');
  };

  return (
    <motion.div
      className="pong-backdrop"
      data-lenis-prevent
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
    >
      <motion.div
        className="term-modal"
        data-lenis-prevent
        role="dialog"
        aria-modal="true"
        aria-label="Info terminal"
        initial={reduce ? { opacity: 0 } : { opacity: 0, y: 24, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={reduce ? { opacity: 0 } : { opacity: 0, y: 18, scale: 0.98 }}
        transition={SPRINGS.crisp}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="term-bar">
          <span>ritesh@paper-portfolio</span>
          <button type="button" className="term-close" onClick={onClose} aria-label="Close terminal">
            ✕
          </button>
        </div>

        <div className="term-log" ref={logRef} aria-live="polite">
          {lines.map((l) => (
            <pre key={l.id} className={`term-line ${l.kind}`}>
              {l.kind === 'cmd' ? `$ ${l.text}` : l.text}
            </pre>
          ))}
        </div>

        <form className="term-form" onSubmit={onSubmit}>
          <span className="term-prompt" aria-hidden="true">$</span>
          <input
            ref={inputRef}
            type="text"
            value={cmd}
            onChange={(e) => setCmd(e.target.value)}
            placeholder="type help, about, projects, arcade, gravity…"
            aria-label="Terminal command input"
          />
        </form>
      </motion.div>
    </motion.div>
  );
}
