import { motion, useReducedMotion } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import { PROFILE, type ExperienceItem } from '../data/content';
import { Eyebrow, RollingHeadline } from './ui';

export default function About({
  experience,
  onOpenResume,
}: {
  experience: ExperienceItem[];
  onOpenResume: () => void;
}) {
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
      { threshold: 0.5 },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  return (
    <section id="about" className="about section-pad" aria-label="About and experience">
      <div className="frame">
        <Eyebrow>About the builder</Eyebrow>
        <RollingHeadline lines={['Code, context,', 'consequence.']} />
        <motion.p
          className="intro"
          initial={reduce ? false : { opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-60px' }}
          transition={{ duration: 0.5 }}
        >
          Backend-focused developer working from data models and API contracts up to the human
          interface.
        </motion.p>

        <div className="about-grid">
          <div className="about-copy-col">
            <motion.p
              className="about-big"
              initial={reduce ? false : { opacity: 0, y: 34 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-80px' }}
              transition={{ type: 'spring', stiffness: 115, damping: 20 }}
            >
              Third-year B.Tech CSE (IoT) student at SATI Vidisha focused on{' '}
              <span ref={hlRef} className={`highlight${drawn ? ' drawn' : ''}`}>
                backend engineering and reliable APIs.
              </span>{' '}
              I build systems with Java 21, Spring Boot, PostgreSQL, and Redis — alongside React
              and TypeScript frontends — and completed a two-month full-stack internship at 3skill.
              I am currently learning Python and FastAPI to broaden my backend toolkit.
            </motion.p>

            {/* Editorial Experience ledger */}
            <div className="experience-block" aria-label="Experience">
              <p className="eyebrow" style={{ marginTop: 44, marginBottom: 16 }}>
                Experience
              </p>
              {experience.map((exp) => (
                <motion.article
                  key={exp.id}
                  className="exp-card"
                  initial={reduce ? false : { opacity: 0, y: 26 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-50px' }}
                  transition={{ type: 'spring', stiffness: 130, damping: 20 }}
                >
                  <div className="exp-head">
                    <span>
                      {exp.type} · {exp.company}
                    </span>
                    <span>{exp.period}</span>
                  </div>
                  <div className="exp-body">
                    <h3>{exp.role}</h3>
                    <p>{exp.summary}</p>
                    <ul>
                      {exp.highlights.map((h) => (
                        <li key={h}>{h}</li>
                      ))}
                    </ul>
                    <ul className="work-tech" aria-label={`${exp.company} stack`}>
                      {exp.tech.map((t) => (
                        <li key={t}>{t}</li>
                      ))}
                    </ul>
                  </div>
                </motion.article>
              ))}
            </div>
          </div>

          <motion.aside
            className="ticket"
            aria-label="Education and builder profile"
            initial={reduce ? false : { opacity: 0, y: -44, rotate: 6, scale: 1.08 }}
            whileInView={{ opacity: 1, y: 0, rotate: 1.8, scale: 1 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ type: 'spring', stiffness: 165, damping: 17 }}
            whileHover={reduce ? undefined : { rotate: 0, y: -4 }}
          >
            <h3>Admit one · Builder</h3>
            <dl>
              <div>
                <dt>Focus</dt>
                <dd>{PROFILE.role}</dd>
              </div>
              <div>
                <dt>Degree</dt>
                <dd>{PROFILE.degree}</dd>
              </div>
              <div>
                <dt>Institute</dt>
                <dd>{PROFILE.institute}</dd>
              </div>
              <div>
                <dt>Expected Graduation</dt>
                <dd>{PROFILE.graduation}</dd>
              </div>
              <div>
                <dt>CGPA</dt>
                <dd className="cgpa">{PROFILE.cgpa}</dd>
              </div>
              <div>
                <dt>Learning Direction</dt>
                <dd>Python &amp; FastAPI</dd>
              </div>
              <div>
                <dt>Base</dt>
                <dd>{PROFILE.base}</dd>
              </div>
            </dl>
            <div className="ticket-actions">
              <button type="button" className="btn btn-yellow" onClick={onOpenResume} aria-haspopup="dialog">
                View Resume
              </button>
              <a
                href={PROFILE.resumePath}
                download="Ritesh_Choubey_Resume.pdf"
                className="btn"
              >
                PDF ↓
              </a>
            </div>
          </motion.aside>
        </div>

        <motion.p
          className="coursework"
          initial={reduce ? false : { opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true, margin: '-40px' }}
          transition={{ duration: 0.5 }}
        >
          <strong>COURSEWORK</strong> / {PROFILE.coursework.join(' · ')}
        </motion.p>
      </div>
    </section>
  );
}
