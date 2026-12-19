import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { useRef, useState, type FormEvent } from 'react';
import { PROFILE } from '../data/content';
import { confettiBurst, sendContact } from '../lib/api';
import { Eyebrow, RollingHeadline } from './ui';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const LINKS = [
  { label: PROFILE.email, href: `mailto:${PROFILE.email}` },
  { label: 'LinkedIn', href: PROFILE.linkedin, external: true },
  { label: 'GitHub', href: PROFILE.github, external: true },
  { label: 'Download Resume (PDF)', href: PROFILE.resumePath, download: 'Ritesh_Choubey_Resume.pdf' },
  { label: 'Print-ready CV', href: '/api/cv', external: true },
];

export default function Contact() {
  const reduce = useReducedMotion();
  const [open, setOpen] = useState(false);
  const [status, setStatus] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);
  const [sending, setSending] = useState(false);
  const lastSubmittedRef = useRef<string>('');
  const formRef = useRef<HTMLFormElement>(null);

  const unwrap = (x?: number, y?: number) => {
    if (open) return;
    setOpen(true);
    confettiBurst(x, y);
  };

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (sending) return;

    const data = new FormData(e.currentTarget);
    const payload = {
      name: String(data.get('name') ?? '').trim(),
      email: String(data.get('email') ?? '').trim(),
      message: String(data.get('message') ?? '').trim(),
      website: String(data.get('website') ?? '').trim(),
    };

    if (payload.name.length < 2 || payload.name.length > 80) {
      setStatus({ kind: 'err', text: 'Please enter your name (2–80 characters).' });
      return;
    }
    if (!EMAIL_RE.test(payload.email)) {
      setStatus({ kind: 'err', text: 'Please enter a valid email address.' });
      return;
    }
    if (payload.message.length < 10 || payload.message.length > 2000) {
      setStatus({ kind: 'err', text: 'Message must be 10–2000 characters.' });
      return;
    }

    const signature = `${payload.email.toLowerCase()}::${payload.message}`;
    if (lastSubmittedRef.current === signature) {
      setStatus({ kind: 'err', text: 'You already sent this exact message. Edit it or email directly.' });
      return;
    }

    setSending(true);
    setStatus(null);
    try {
      await sendContact(payload);
      lastSubmittedRef.current = signature;
      setStatus({ kind: 'ok', text: 'Message saved on the server — thank you! I will reply by email.' });
      formRef.current?.reset();
      const r = formRef.current?.getBoundingClientRect();
      if (r) confettiBurst(r.left + r.width / 2, r.top + 80);
    } catch (err) {
      setStatus({
        kind: 'err',
        text: err instanceof Error ? err.message : 'Could not send right now — please email directly instead.',
      });
    } finally {
      setSending(false);
    }
  };

  return (
    <section id="contact" className="contact section-pad" aria-label="Contact">
      <div className="frame" style={{ width: '100%' }}>
        <div className="unwrap-wrap">
          <div className="contact-inner" onFocus={() => unwrap()}>
            <Eyebrow>Open for backend &amp; full-stack internships</Eyebrow>
            <RollingHeadline lines={["Let's make", 'it real.']} />
            <p className="contact-lede">
              Third-year B.Tech CSE (IoT) student at SATI Vidisha (expected 2028), based in Bhopal,
              India. Reach out about backend engineering or full-stack product opportunities.
            </p>

            <div className="contact-grid">
              <div className="contact-links">
                {LINKS.map((l) => (
                  <a
                    key={l.label}
                    className="contact-link"
                    href={l.href}
                    {...('download' in l && l.download ? { download: l.download } : {})}
                    {...('external' in l && l.external ? { target: '_blank', rel: 'noreferrer' } : {})}
                  >
                    <span>{l.label}</span>
                    <span className="arr" aria-hidden="true">
                      {'download' in l ? '↓' : '↗'}
                    </span>
                  </a>
                ))}
              </div>

              <form ref={formRef} className="contact-form" onSubmit={onSubmit} noValidate>
                <h3>Send a note</h3>
                <p>Validated, rate-limited, and saved straight to the backend.</p>
                <div className="field">
                  <label htmlFor="cf-name">Your name</label>
                  <input
                    id="cf-name"
                    name="name"
                    type="text"
                    autoComplete="name"
                    required
                    minLength={2}
                    maxLength={80}
                    placeholder="Ada Lovelace"
                    disabled={sending}
                  />
                </div>
                <div className="field">
                  <label htmlFor="cf-email">Email</label>
                  <input
                    id="cf-email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    required
                    placeholder="you@company.com"
                    disabled={sending}
                  />
                </div>
                <div className="field">
                  <label htmlFor="cf-message">Message</label>
                  <textarea
                    id="cf-message"
                    name="message"
                    required
                    minLength={10}
                    maxLength={2000}
                    placeholder="We have a backend or full-stack internship opening…"
                    disabled={sending}
                  />
                </div>
                <div className="honeypot" aria-hidden="true">
                  <label htmlFor="cf-website">Website</label>
                  <input id="cf-website" name="website" type="text" tabIndex={-1} autoComplete="off" />
                </div>
                <button type="submit" className="btn btn-red" disabled={sending} aria-busy={sending}>
                  {sending ? 'Sending…' : 'Send message →'}
                </button>
                <AnimatePresence>
                  {status?.kind === 'ok' && (
                    <motion.div
                      className="sent-stamp"
                      initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 1.5, rotate: -14 }}
                      animate={{ opacity: 1, scale: 1, rotate: -4 }}
                      exit={{ opacity: 0 }}
                      transition={{ type: 'spring', stiffness: 300, damping: 16 }}
                    >
                      Sealed &amp; Delivered
                    </motion.div>
                  )}
                </AnimatePresence>
                <p className={`form-status${status ? ` ${status.kind}` : ''}`} role="status" aria-live="polite">
                  {status?.text ?? ''}
                </p>
              </form>
            </div>
          </div>

          <AnimatePresence>
            {!open && (
              <>
                <div className="unwrap-halves" aria-hidden="true">
                  <motion.div
                    className="unwrap-half left"
                    exit={reduce ? { opacity: 0 } : { x: '-108%', rotate: -2.5 }}
                    transition={{ type: 'spring', stiffness: 95, damping: 18 }}
                  />
                  <motion.div
                    className="unwrap-half right"
                    exit={reduce ? { opacity: 0 } : { x: '108%', rotate: 2.5 }}
                    transition={{ type: 'spring', stiffness: 95, damping: 18 }}
                  />
                </div>
                <motion.div className="unwrap-btn-wrap" exit={{ opacity: 0, scale: 0.85 }}>
                  <motion.button
                    type="button"
                    className="btn unwrap-btn"
                    whileHover={reduce ? undefined : { scale: 1.04, rotate: -1 }}
                    whileTap={{ scale: 0.96 }}
                    onClick={(e) => unwrap(e.clientX, e.clientY)}
                    aria-expanded={open}
                  >
                    Open contact sheet →
                  </motion.button>
                </motion.div>
              </>
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
