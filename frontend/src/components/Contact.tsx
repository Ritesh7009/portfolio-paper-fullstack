import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { useRef, useState, type FormEvent } from 'react';
import { PROFILE } from '../data/content';
import { confettiBurst, sendContact } from '../lib/api';
import { Eyebrow, RollingHeadline } from './ui';

const LINKS = [
  { label: PROFILE.email, href: `mailto:${PROFILE.email}` },
  { label: PROFILE.phone, href: `tel:${PROFILE.phone.replace(/\s/g, '')}` },
  { label: 'LinkedIn', href: PROFILE.linkedin, external: true },
  { label: 'GitHub', href: PROFILE.github, external: true },
];

export default function Contact() {
  const reduce = useReducedMotion();
  const [open, setOpen] = useState(false);
  const [status, setStatus] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);
  const [sending, setSending] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);

  const unwrap = (x?: number, y?: number) => {
    if (open) return;
    setOpen(true);
    confettiBurst(x, y);
    window.setTimeout(() => confettiBurst(), 260);
  };

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const payload = {
      name: String(data.get('name') ?? ''),
      email: String(data.get('email') ?? ''),
      message: String(data.get('message') ?? ''),
      website: String(data.get('website') ?? ''),
    };
    setSending(true);
    setStatus(null);
    try {
      await sendContact(payload);
      setStatus({ kind: 'ok', text: 'Message recorded — thank you. I will reply by email.' });
      formRef.current?.reset();
      const r = formRef.current?.getBoundingClientRect();
      if (r) confettiBurst(r.left + r.width / 2, r.top + 90);
    } catch (err) {
      setStatus({
        kind: 'err',
        text: err instanceof Error ? err.message : 'Something went wrong — email me directly instead.',
      });
    } finally {
      setSending(false);
    }
  };

  return (
    <section id="contact" className="contact section-pad" aria-label="Contact">
      <div className="frame" style={{ width: '100%' }}>
        <div className="unwrap-wrap">
          <div
            className="contact-inner"
            onFocus={() => unwrap()}
          >
            <Eyebrow>Open for a Java full-stack internship</Eyebrow>
            <RollingHeadline lines={["Let's make", 'it real.']} />
            <p className="contact-lede">
              Third-year B.Tech (IoT) student based in Bhopal, Madhya Pradesh, India. Available for
              conversations about full-stack product work.
            </p>

            <div className="contact-grid">
              <div className="contact-links">
                {LINKS.map((l) => (
                  <a
                    key={l.label}
                    className="contact-link"
                    href={l.href}
                    {...('external' in l && l.external ? { target: '_blank', rel: 'noreferrer' } : {})}
                  >
                    <span>{l.label}</span>
                    <span className="arr" aria-hidden="true">↗</span>
                  </a>
                ))}
              </div>

              <form ref={formRef} className="contact-form" onSubmit={onSubmit} noValidate={false}>
                <h3>Send a note</h3>
                <p>Straight into the backend — no mail client needed.</p>
                <div className="field">
                  <label htmlFor="cf-name">Your name</label>
                  <input id="cf-name" name="name" type="text" autoComplete="name" required minLength={2} maxLength={80} placeholder="Ada Lovelace" />
                </div>
                <div className="field">
                  <label htmlFor="cf-email">Email</label>
                  <input id="cf-email" name="email" type="email" autoComplete="email" required placeholder="you@company.com" />
                </div>
                <div className="field">
                  <label htmlFor="cf-message">Message</label>
                  <textarea id="cf-message" name="message" required minLength={10} maxLength={2000} placeholder="We have a Java full-stack internship opening…" />
                </div>
                <div className="honeypot" aria-hidden="true">
                  <label htmlFor="cf-website">Website</label>
                  <input id="cf-website" name="website" type="text" tabIndex={-1} autoComplete="off" />
                </div>
                <button type="submit" className="btn btn-red" disabled={sending}>
                  {sending ? 'Sending…' : 'Send message →'}
                </button>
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
                    transition={{ type: 'spring', stiffness: 90, damping: 17 }}
                  />
                  <motion.div
                    className="unwrap-half right"
                    exit={reduce ? { opacity: 0 } : { x: '108%', rotate: 2.5 }}
                    transition={{ type: 'spring', stiffness: 90, damping: 17 }}
                  />
                </div>
                <motion.div className="unwrap-btn-wrap" exit={{ opacity: 0, scale: 0.8 }}>
                  <motion.button
                    type="button"
                    className="btn unwrap-btn"
                    drag="x"
                    dragConstraints={{ left: 0, right: 0 }}
                    dragElastic={0.65}
                    whileHover={{ scale: 1.05, rotate: -1 }}
                    whileTap={{ scale: 0.96 }}
                    onDragEnd={(e, info) => {
                      if (Math.abs(info.offset.x) > 90) {
                        const ev = e as PointerEvent;
                        unwrap(ev.clientX, ev.clientY);
                      }
                    }}
                    onClick={(e) => unwrap(e.clientX, e.clientY)}
                    aria-expanded={open}
                  >
                    Pull to unwrap contact →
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
