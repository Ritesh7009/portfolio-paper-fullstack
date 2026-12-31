import { AnimatePresence, MotionConfig, useReducedMotion } from 'framer-motion';
import Lenis from 'lenis';
import { useCallback, useEffect, useRef, useState } from 'react';
import About from './components/About';
import Achievements from './components/Achievements';
import CaseStudyPage from './components/CaseStudyPage';
import CommandPalette from './components/CommandPalette';
import Contact from './components/Contact';
import CustomCursor from './components/CustomCursor';
import Footer from './components/Footer';
import Hero from './components/Hero';
import InfoTerminal from './components/InfoTerminal';
import Nav, { SECTION_IDS, scrollToId } from './components/Nav';
import PaperArcade from './components/PaperArcade';
import PaperMascot from './components/PaperMascot';
import ResumeModal from './components/ResumeModal';
import Stack from './components/Stack';
import Work from './components/Work';
import { ConfettiCanvas } from './components/ui';
import { ACHIEVEMENTS, EXPERIENCE, PROJECTS, SKILL_DRAWERS } from './data/content';
import { confettiBurst, loadSiteData, type SiteData } from './lib/api';
import { readMotionPref, writeMotionPref } from './lib/motion';

const KONAMI = [
  'arrowup', 'arrowup', 'arrowdown', 'arrowdown',
  'arrowleft', 'arrowright', 'arrowleft', 'arrowright',
  'b', 'a',
];

function parseProjectSlug(pathname: string): string | null {
  const m = /^\/projects\/([a-z0-9-]+)\/?$/.exec(pathname);
  return m?.[1] ?? null;
}

export default function App() {
  const sysReduce = useReducedMotion();
  const [motionOff, setMotionOff] = useState<boolean>(() => readMotionPref());
  const reduce = Boolean(sysReduce) || motionOff;

  const [data, setData] = useState<SiteData>({
    projects: PROJECTS,
    drawers: SKILL_DRAWERS,
    experience: EXPERIENCE,
    achievements: ACHIEVEMENTS,
    fromApi: false,
  });
  const [arcadeOpen, setArcadeOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [resumeOpen, setResumeOpen] = useState(false);
  const [terminalOpen, setTerminalOpen] = useState(false);
  const [gravityOn, setGravityOn] = useState(false);
  const [activeSlug, setActiveSlug] = useState<string | null>(() =>
    parseProjectSlug(window.location.pathname),
  );
  const savedHomeScrollRef = useRef<number>(0);
  const anyModalOpen = arcadeOpen || paletteOpen || resumeOpen || terminalOpen;

  const toggleMotion = useCallback(() => {
    setMotionOff((prev) => {
      const next = !prev;
      writeMotionPref(next);
      return next;
    });
  }, []);

  /* Live content from the API, bundled fallback if the backend is down. */
  useEffect(() => {
    let cancelled = false;
    void loadSiteData().then((d) => {
      if (!cancelled && d.fromApi) setData(d);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  /* Sync history navigation (back/forward) for /projects/<slug>/ case study pages. */
  useEffect(() => {
    const onPop = () => {
      setActiveSlug(parseProjectSlug(window.location.pathname));
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  const openProject = useCallback((id: string) => {
    if (!activeSlug) {
      savedHomeScrollRef.current = window.scrollY;
    }
    const nextPath = `/projects/${id}/`;
    if (window.location.pathname !== nextPath) {
      history.pushState({ projectId: id }, '', nextPath);
    }
    setActiveSlug(id);
    window.scrollTo({ top: 0, behavior: 'auto' });
    document.documentElement.scrollTop = 0;
  }, [activeSlug]);

  const closeProject = useCallback(() => {
    if (window.location.pathname !== '/') {
      history.pushState({}, '', '/#work');
    }
    const restoreY = savedHomeScrollRef.current;
    setActiveSlug(null);
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        if (restoreY > 0) {
          window.scrollTo({ top: restoreY, behavior: 'auto' });
          document.documentElement.scrollTop = restoreY;
        } else {
          document.getElementById('work')?.scrollIntoView({ behavior: 'auto' });
        }
      });
    });
  }, []);

  const navigateSection = useCallback(
    (id: string) => {
      if (activeSlug) {
        history.pushState({}, '', `/#${id}`);
        setActiveSlug(null);
        window.setTimeout(() => scrollToId(id), 80);
      } else {
        scrollToId(id);
      }
    },
    [activeSlug],
  );

  const toggleGravity = useCallback(() => {
    if (activeSlug) {
      history.pushState({}, '', '/');
      setActiveSlug(null);
    }
    setGravityOn((g) => !g);
    window.setTimeout(() => scrollToId('home'), 40);
  }, [activeSlug]);

  /* Lenis smooth scroll on homepage only (skipped for reduced motion and case-study pages). */
  useEffect(() => {
    if (reduce || activeSlug) return;
    const lenis = new Lenis({ duration: 1.05, smoothWheel: true });
    (window as unknown as { __lenis?: Lenis }).__lenis = lenis;
    let raf = 0;
    const loop = (time: number) => {
      lenis.raf(time);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      lenis.destroy();
      delete (window as unknown as { __lenis?: Lenis }).__lenis;
    };
  }, [reduce, activeSlug]);

  /* Fresh-load deep links (/#work, /#about, /#stack, /#achievements, /#contact) + hashchange. */
  useEffect(() => {
    if (activeSlug) return;
    const applyHash = () => {
      const id = window.location.hash.replace(/^#/, '');
      if (!id || !SECTION_IDS.has(id)) return;
      scrollToId(id, { immediate: true, updateHash: false });
    };
    const rawHash = window.location.hash.replace(/^#/, '');
    let cancelled = false;
    let userScrolled = false;
    const markUserScrolled = () => {
      userScrolled = true;
    };
    if (rawHash && SECTION_IDS.has(rawHash)) {
      window.addEventListener('wheel', markUserScrolled, { passive: true, once: true });
      window.addEventListener('touchstart', markUserScrolled, { passive: true, once: true });
      // Land immediately on first layout pass, then re-align once images/fonts settle if user hasn't scrolled
      requestAnimationFrame(() => {
        if (!cancelled) applyHash();
      });
      const t1 = window.setTimeout(() => {
        if (!cancelled && !userScrolled) applyHash();
      }, 180);
      const t2 = window.setTimeout(() => {
        if (!cancelled && !userScrolled) applyHash();
      }, 650);
      void document.fonts?.ready?.then(() => {
        if (!cancelled && !userScrolled) applyHash();
      });
      window.addEventListener('hashchange', applyHash);
      return () => {
        cancelled = true;
        clearTimeout(t1);
        clearTimeout(t2);
        window.removeEventListener('wheel', markUserScrolled);
        window.removeEventListener('touchstart', markUserScrolled);
        window.removeEventListener('hashchange', applyHash);
      };
    }
    window.addEventListener('hashchange', applyHash);
    return () => window.removeEventListener('hashchange', applyHash);
  }, [activeSlug]);

  /* Global keyboard shortcuts: Ctrl/Cmd+K command palette, P arcade, ` terminal, Konami code Easter egg. */
  useEffect(() => {
    let konamiIdx = 0;
    const onKey = (e: KeyboardEvent) => {
      if (document.querySelector('.site-menu[open]')) return;
      const lower = e.key.toLowerCase();
      if ((e.metaKey || e.ctrlKey) && lower === 'k') {
        e.preventDefault();
        setPaletteOpen((open) => !open);
        return;
      }

      const target = e.target as HTMLElement | null;
      const isTyping = target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName);
      if (isTyping) return;

      if (lower === KONAMI[konamiIdx]) {
        konamiIdx += 1;
        if (konamiIdx === KONAMI.length) {
          konamiIdx = 0;
          confettiBurst(window.innerWidth / 2, window.innerHeight / 2);
          setArcadeOpen(true);
        }
      } else {
        konamiIdx = lower === KONAMI[0] ? 1 : 0;
      }

      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (target && ['BUTTON', 'A'].includes(target.tagName)) return;

      if (lower === 'p') {
        setArcadeOpen(true);
      } else if (e.key === '`') {
        e.preventDefault();
        setTerminalOpen((t) => !t);
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => {
    document.documentElement.dataset.reduce = String(reduce);
  }, [reduce]);

  const activeIndex = activeSlug ? data.projects.findIndex((p) => p.id === activeSlug) : -1;
  const activeProject = activeIndex >= 0 ? data.projects[activeIndex] : undefined;

  return (
    <MotionConfig reducedMotion={motionOff ? 'always' : 'user'}>
      {activeProject ? (
        <>
          <div className="grain" aria-hidden="true" />
          <CustomCursor motionOff={motionOff} />
          <ConfettiCanvas />
          <CaseStudyPage
            project={activeProject}
            nextProject={data.projects[(activeIndex + 1) % data.projects.length] ?? activeProject}
            prevProject={
              data.projects[(activeIndex - 1 + data.projects.length) % data.projects.length] ?? activeProject
            }
            onBack={closeProject}
            onSelectProject={openProject}
          />
        </>
      ) : (
        <>
          <a className="skip-link" href="#work">
            Skip to projects
          </a>
          <div className="grain" aria-hidden="true" />
          <Nav reduce={reduce}
            onPlayArcade={() => setArcadeOpen(true)}
            onOpenPalette={() => setPaletteOpen(true)}
          />
          <CustomCursor motionOff={motionOff} />
          <ConfettiCanvas />
          <main>
            <Hero
              onPlayArcade={() => setArcadeOpen(true)}
              gravityOn={gravityOn}
              onResetGravity={() => setGravityOn(false)}
              motionOff={motionOff}
            />
            <Work projects={data.projects} onOpenProject={openProject} motionOff={motionOff} />
            <About experience={data.experience} onOpenResume={() => setResumeOpen(true)} />
            <Stack
              drawers={data.drawers}
              projects={data.projects}
              onOpenProject={openProject}
              motionOff={motionOff}
            />
            <Achievements achievements={data.achievements} motionOff={motionOff} />
            <Contact motionOff={motionOff} />
          </main>
          <Footer
            onPlayArcade={() => setArcadeOpen(true)}
            onOpenPalette={() => setPaletteOpen(true)}
            motionOff={motionOff}
            onToggleMotion={toggleMotion}
          />
          <PaperMascot
            motionOff={motionOff}
            suppressed={anyModalOpen}
            onOpenArcade={() => setArcadeOpen(true)}
            onOpenTerminal={() => setTerminalOpen(true)}
            onToggleGravity={toggleGravity}
            gravityOn={gravityOn}
          />
        </>
      )}

      <AnimatePresence>
        {arcadeOpen && <PaperArcade onClose={() => setArcadeOpen(false)} />}
      </AnimatePresence>
      <AnimatePresence>
        {paletteOpen && (
          <CommandPalette
            projects={data.projects}
            gravityOn={gravityOn}
            motionOff={motionOff}
            onClose={() => setPaletteOpen(false)}
            onNavigateSection={navigateSection}
            onOpenProject={openProject}
            onOpenResume={() => setResumeOpen(true)}
            onOpenArcade={() => setArcadeOpen(true)}
            onOpenTerminal={() => setTerminalOpen(true)}
            onToggleGravity={toggleGravity}
            onToggleMotion={toggleMotion}
          />
        )}
      </AnimatePresence>
      <AnimatePresence>
        {resumeOpen && <ResumeModal onClose={() => setResumeOpen(false)} motionOff={motionOff} />}
      </AnimatePresence>
      <AnimatePresence>
        {terminalOpen && (
          <InfoTerminal
            projects={data.projects}
            motionOff={motionOff}
            onClose={() => setTerminalOpen(false)}
            onOpenProject={openProject}
            onOpenArcade={() => setArcadeOpen(true)}
            onToggleGravity={toggleGravity}
            onOpenResume={() => setResumeOpen(true)}
          />
        )}
      </AnimatePresence>
    </MotionConfig>
  );
}
