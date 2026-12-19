import { AnimatePresence, useReducedMotion } from 'framer-motion';
import Lenis from 'lenis';
import { useCallback, useEffect, useState } from 'react';
import About from './components/About';
import Achievements from './components/Achievements';
import CaseStudyPage from './components/CaseStudyPage';
import Contact from './components/Contact';
import Footer from './components/Footer';
import Hero from './components/Hero';
import Marquee from './components/Marquee';
import Nav from './components/Nav';
import PaperArcade from './components/PaperArcade';
import Stack from './components/Stack';
import Work from './components/Work';
import { ConfettiCanvas, CursorTrail } from './components/ui';
import { ACHIEVEMENTS, EXPERIENCE, PROJECTS, SKILL_DRAWERS } from './data/content';
import { loadSiteData, type SiteData } from './lib/api';

function parseProjectSlug(pathname: string): string | null {
  const m = /^\/projects\/([a-z0-9-]+)\/?$/.exec(pathname);
  return m?.[1] ?? null;
}

export default function App() {
  const reduce = useReducedMotion();
  const [data, setData] = useState<SiteData>({
    projects: PROJECTS,
    drawers: SKILL_DRAWERS,
    experience: EXPERIENCE,
    achievements: ACHIEVEMENTS,
    fromApi: false,
  });
  const [arcadeOpen, setArcadeOpen] = useState(false);
  const [activeSlug, setActiveSlug] = useState<string | null>(() =>
    parseProjectSlug(window.location.pathname),
  );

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
    const nextPath = `/projects/${id}/`;
    if (window.location.pathname !== nextPath) {
      history.pushState({ projectId: id }, '', nextPath);
    }
    setActiveSlug(id);
  }, []);

  const closeProject = useCallback(() => {
    if (window.location.pathname !== '/') {
      history.pushState({}, '', '/#work');
    }
    setActiveSlug(null);
    window.setTimeout(() => {
      document.getElementById('work')?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
    }, 60);
  }, [reduce]);

  /* Lenis smooth scroll on homepage only (skipped for reduced motion and case-study pages). */
  useEffect(() => {
    if (reduce || activeSlug) return;
    const lenis = new Lenis({ duration: 1.1, smoothWheel: true });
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

  /* Optional arcade shortcut: press P when not typing in an input. */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() !== 'p' || e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (target && ['INPUT', 'TEXTAREA', 'SELECT', 'BUTTON', 'A'].includes(target.tagName)) return;
      setArcadeOpen(true);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);

  const activeIndex = activeSlug ? data.projects.findIndex((p) => p.id === activeSlug) : -1;
  const activeProject = activeIndex >= 0 ? data.projects[activeIndex] : undefined;

  if (activeProject) {
    const nextProject = data.projects[(activeIndex + 1) % data.projects.length] ?? activeProject;
    const prevProject =
      data.projects[(activeIndex - 1 + data.projects.length) % data.projects.length] ?? activeProject;
    return (
      <>
        <div className="grain" aria-hidden="true" />
        <ConfettiCanvas />
        <CaseStudyPage
          project={activeProject}
          nextProject={nextProject}
          prevProject={prevProject}
          onBack={closeProject}
          onSelectProject={openProject}
        />
      </>
    );
  }

  return (
    <>
      <a className="skip-link" href="#work">
        Skip to projects
      </a>
      <div className="grain" aria-hidden="true" />
      <Nav onPlayArcade={() => setArcadeOpen(true)} />
      <CursorTrail />
      <ConfettiCanvas />
      <main>
        <Hero onPlayArcade={() => setArcadeOpen(true)} />
        <Marquee />
        <Work projects={data.projects} onOpenProject={openProject} />
        <About experience={data.experience} />
        <Stack drawers={data.drawers} />
        <Achievements achievements={data.achievements} />
        <Contact />
      </main>
      <Footer onPlayArcade={() => setArcadeOpen(true)} />
      <AnimatePresence>
        {arcadeOpen && <PaperArcade onClose={() => setArcadeOpen(false)} />}
      </AnimatePresence>
    </>
  );
}
