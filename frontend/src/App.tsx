import { AnimatePresence, useReducedMotion } from 'framer-motion';
import Lenis from 'lenis';
import { useEffect, useState } from 'react';
import About from './components/About';
import Achievements from './components/Achievements';
import Contact from './components/Contact';
import Footer from './components/Footer';
import Hero from './components/Hero';
import Marquee from './components/Marquee';
import Nav from './components/Nav';
import Pong from './components/Pong';
import Stack from './components/Stack';
import Work from './components/Work';
import { ConfettiCanvas, CursorTrail } from './components/ui';
import { ACHIEVEMENTS, PROJECTS, SKILL_DRAWERS } from './data/content';
import { loadSiteData, type SiteData } from './lib/api';

export default function App() {
  const reduce = useReducedMotion();
  const [data, setData] = useState<SiteData>({
    projects: PROJECTS,
    drawers: SKILL_DRAWERS,
    achievements: ACHIEVEMENTS,
    fromApi: false,
  });
  const [pongOpen, setPongOpen] = useState(false);

  /* Live content from the API, bundled fallback if the backend is down. */
  useEffect(() => {
    let cancelled = false;
    loadSiteData().then((d) => {
      if (!cancelled && d.fromApi) setData(d);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  /* Lenis smooth scroll (skipped for reduced motion). */
  useEffect(() => {
    if (reduce) return;
    const lenis = new Lenis({ duration: 1.15, smoothWheel: true });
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
  }, [reduce]);

  /* Pong easter egg: explicit trigger only — footer button or the P key. */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() !== 'p' || e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)) return;
      setPongOpen(true);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);

  return (
    <>
      <a className="skip-link" href="#work">
        Skip to work
      </a>
      <div className="grain" aria-hidden="true" />
      <Nav />
      <CursorTrail />
      <ConfettiCanvas />
      <main>
        <Hero />
        <Marquee />
        <Work projects={data.projects} />
        <About />
        <Stack drawers={data.drawers} />
        <Achievements achievements={data.achievements} />
        <Contact />
      </main>
      <Footer onPlayPong={() => setPongOpen(true)} />
      <AnimatePresence>{pongOpen && <Pong onClose={() => setPongOpen(false)} />}</AnimatePresence>
    </>
  );
}
