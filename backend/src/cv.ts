import { ACHIEVEMENTS, PROFILE, PROJECTS, SKILL_DRAWERS } from './data.js';

const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** Print-ready one-page CV generated from the same data the site serves. */
export function renderCvHtml(): string {
  const skills = SKILL_DRAWERS.map(
    (d) => `<p><strong>${esc(d.title)}:</strong> ${d.skills.map(esc).join(', ')}</p>`,
  ).join('\n');
  const projects = PROJECTS.map(
    (p) => `
      <article>
        <h3>${esc(p.title)} <span>— ${esc(p.kind)}</span></h3>
        <p>${esc(p.desc)}</p>
        <p class="tech">${p.tech.map(esc).join(' · ')}</p>
        ${p.live ? `<p class="tech">Live: ${esc(p.live)}${p.github ? ` &nbsp;|&nbsp; GitHub: ${esc(p.github)}` : ''}</p>` : ''}
      </article>`,
  ).join('\n');
  const achievements = ACHIEVEMENTS.map(
    (a) => `<li><strong>${esc(a.title)}</strong> — ${esc(a.note)}</li>`,
  ).join('\n');

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${esc(PROFILE.name)} — CV</title>
<style>
  @page { size: A4; margin: 16mm; }
  * { box-sizing: border-box; }
  body { font-family: Georgia, 'Times New Roman', serif; color: #16130e; background: #f4efe4; margin: 0; padding: 40px 20px; }
  main { max-width: 760px; margin: 0 auto; background: #fffdf6; border: 2px solid #16130e; box-shadow: 8px 8px 0 #16130e; padding: 44px 48px; }
  h1 { font-family: Helvetica, Arial, sans-serif; font-size: 40px; letter-spacing: -0.02em; margin: 0; text-transform: uppercase; }
  h1 .red { color: #e8491d; }
  .role { font-family: Helvetica, Arial, sans-serif; font-weight: 700; margin: 6px 0 2px; }
  .contact { font-size: 14px; color: #44403a; margin: 0 0 8px; }
  h2 { font-family: Helvetica, Arial, sans-serif; font-size: 13px; letter-spacing: 0.18em; text-transform: uppercase; border-bottom: 2px solid #16130e; padding-bottom: 4px; margin: 28px 0 12px; }
  h3 { font-family: Helvetica, Arial, sans-serif; margin: 16px 0 4px; font-size: 17px; }
  h3 span { font-weight: 400; color: #675f54; font-size: 14px; }
  p, li { font-size: 15px; line-height: 1.55; }
  .tech { font-size: 13px; color: #675f54; margin: 2px 0; }
  ul { padding-left: 20px; margin: 8px 0; }
  .print-hint { max-width: 760px; margin: 0 auto 16px; font-family: Helvetica, Arial, sans-serif; font-size: 13px; }
  .print-hint button { font: inherit; font-weight: 700; background: #e8491d; color: #fff; border: 2px solid #16130e; box-shadow: 4px 4px 0 #16130e; padding: 8px 16px; cursor: pointer; }
  @media print { body { background: #fff; padding: 0; } main { border: 0; box-shadow: none; padding: 0; } .print-hint { display: none; } }
</style>
</head>
<body>
<p class="print-hint"><button onclick="window.print()">Print / Save as PDF</button></p>
<main>
  <h1>Ritesh <span class="red">Choubey</span></h1>
  <p class="role">Java Full-Stack Developer</p>
  <p class="contact">${esc(PROFILE.email)} · ${esc(PROFILE.phone)} · ${esc(PROFILE.base)}<br />
  LinkedIn: ${esc(PROFILE.linkedin)}<br />GitHub: ${esc(PROFILE.github)}</p>

  <h2>Summary</h2>
  <p>Third-year B.Tech (IoT) student seeking a Java Full-Stack Software Development Internship.
  Strong in Java and data structures, building full-stack projects with Spring Boot, PostgreSQL
  and React, including a deployed civic-tech platform and a real client e-commerce project.</p>

  <h2>Education</h2>
  <p><strong>B.Tech, Internet of Things (IoT) · 2024–2028</strong><br />
  Samrat Ashok Technological Institute, Vidisha, Madhya Pradesh · CGPA 7.3</p>
  <p class="tech">Coursework: DBMS · Operating Systems for IoT · AI &amp; ML · Foundation of Data Science ·
  Ad-hoc &amp; Sensor Networks · Microprocessor &amp; Microcontroller · Communication Systems</p>

  <h2>Skills</h2>
  ${skills}

  <h2>Projects</h2>
  ${projects}

  <h2>Achievements</h2>
  <ul>${achievements}</ul>
</main>
</body>
</html>`;
}
