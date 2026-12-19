import { motion, useReducedMotion } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import { Eyebrow, RollingHeadline } from './ui';

export default function About() {
  const reduce = useReducedMotion();
  const hlRef = useRef<HTMLSpanElement>(null);
  const [drawn, setDrawn] = useState(false);

  useEffect(() => {
    const el = hlRef.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setDrawn(true);
          obs.disconnect();
        }
      },
      { threshold: 0.6 },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  return (
    <section id="about" className="about section-pad" aria-label="About">
      <div className="frame">
        <Eyebrow>About the builder</Eyebrow>
        <RollingHeadline lines={['Code, context,', 'consequence.']} />
        <motion.p
          className="intro"
          initial={reduce ? false : { opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-60px' }}
          transition={{ duration: 0.55 }}
        >
          Ritesh works across the whole product surface — the human interaction and the system
          underneath it.
        </motion.p>

        <div className="about-grid">
          <motion.p
            className="about-big"
            initial={reduce ? false : { opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ type: 'spring', stiffness: 110, damping: 19 }}
          >
            Third-year B.Tech (IoT) student seeking a{' '}
            <span ref={hlRef} className={`highlight${drawn ? ' drawn' : ''}`}>
              Java Full-Stack Software Development Internship.
            </span>{' '}
            Strong in Java and data structures, building full-stack projects with Spring Boot,
            PostgreSQL and React, including a deployed civic-tech platform and a real client
            e-commerce project.
          </motion.p>

          <motion.aside
            className="ticket"
            aria-label="Education ticket"
            initial={reduce ? false : { opacity: 0, y: -70, rotate: 9, scale: 1.14 }}
            whileInView={{ opacity: 1, y: 0, rotate: 2, scale: 1 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ type: 'spring', stiffness: 170, damping: 15 }}
            whileHover={reduce ? undefined : { rotate: 0, y: -4 }}
          >
            <h3>Admit one · Builder</h3>
            <dl>
              <div>
                <dt>Degree</dt>
                <dd>B.Tech, Internet of Things (IoT) · 2024–2028</dd>
              </div>
              <div>
                <dt>School</dt>
                <dd>Samrat Ashok Technological Institute, Vidisha, Madhya Pradesh</dd>
              </div>
              <div>
                <dt>CGPA</dt>
                <dd className="cgpa">7.3</dd>
              </div>
              <div>
                <dt>Base</dt>
                <dd>Bhopal, Madhya Pradesh, India</dd>
              </div>
            </dl>
          </motion.aside>
        </div>

        <motion.p
          className="coursework"
          initial={reduce ? false : { opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true, margin: '-40px' }}
          transition={{ duration: 0.6 }}
        >
          <strong>COURSEWORK</strong> / DBMS · Operating Systems for IoT · AI &amp; ML · Foundation of
          Data Science · Ad-hoc &amp; Sensor Networks · Microprocessor &amp; Microcontroller ·
          Communication Systems
        </motion.p>
      </div>
    </section>
  );
}
