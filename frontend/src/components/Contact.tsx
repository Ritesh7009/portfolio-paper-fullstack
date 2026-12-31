import FooterCrowd from "./FooterCrowd";
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { useRef, useState, type FormEvent } from 'react';
import { PROFILE } from '../data/content';
import { sendContact } from '../lib/api';
import { Eyebrow, RollingHeadline } from './ui';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const LINKS = [
  { label: PROFILE.email, href: `mailto:${PROFILE.email}` },
  { label: 'LinkedIn', href: PROFILE.linkedin, external: true },
  { label: 'GitHub', href: PROFILE.github, external: true },
  { label: 'Download Resume (PDF)', href: PROFILE.resumePath, download: 'Ritesh_Choubey_Resume.pdf' },
  { label: 'Print-ready CV', href: '/api/cv', external: true },
];

type FieldErrors = Partial<Record<'name' | 'email' | 'message', string>>;

export default function Contact({ motionOff }: { motionOff: boolean }) {
  const systemReduce = useReducedMotion();
  const reduce = motionOff || systemReduce;
  const [status, setStatus] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [sending, setSending] = useState(false);
  const lastSubmittedRef = useRef<string>('');
  const formRef = useRef<HTMLFormElement>(null);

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

    const errs: FieldErrors = {};
    if (payload.name.length < 2 || payload.name.length > 80) {
      errs.name = 'Enter your name (2–80 characters).';
    }
    if (!EMAIL_RE.test(payload.email)) {
      errs.email = 'Enter a valid email address.';
    }
    if (payload.message.length < 10 || payload.message.length > 2000) {
      errs.message = 'Message must be 10–2000 characters.';
    }

    if (Object.keys(errs).length > 0) {
      setFieldErrors(errs);
      setStatus({ kind: 'err', text: 'Please check the highlighted fields above.' });
      return;
    }

    setFieldErrors({});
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

    } catch (err) {
      setStatus({
        kind: 'err',
        text:
          err instanceof Error
            ? `${err.message} You can also email ${PROFILE.email} directly.`
            : `Could not send right now — please email ${PROFILE.email} directly.`,
      });
    } finally {
      setSending(false);
    }
  };

  return (
    <section id="contact" className="contact section-pad" style={{ paddingBottom: 0 }} aria-label="Contact">
      <div className="frame">
        <Eyebrow>Open for backend internships · 2027</Eyebrow>
        <RollingHeadline lines={["Let's make", 'it real.']} />
        <p className="contact-lede">
          Third-year B.Tech CSE (IoT) student at SATI Vidisha (expected 2028), based in Bhopal,
          India. Seeking 2027 backend engineering internships, with a current learning focus on Python and FastAPI.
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

          <form ref={formRef} className="contact-form" onInput={() => setStatus(null)} onSubmit={onSubmit} noValidate>
            <h3>Send a note</h3>
            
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
                aria-invalid={Boolean(fieldErrors.name)}
                aria-describedby={fieldErrors.name ? 'cf-name-err' : undefined}
                onChange={() => fieldErrors.name && setFieldErrors((p) => ({ ...p, name: undefined }))}
              />
              {fieldErrors.name && (
                <span id="cf-name-err" className="field-error" role="alert">
                  {fieldErrors.name}
                </span>
              )}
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
                aria-invalid={Boolean(fieldErrors.email)}
                aria-describedby={fieldErrors.email ? 'cf-email-err' : undefined}
                onChange={() => fieldErrors.email && setFieldErrors((p) => ({ ...p, email: undefined }))}
              />
              {fieldErrors.email && (
                <span id="cf-email-err" className="field-error" role="alert">
                  {fieldErrors.email}
                </span>
              )}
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
                aria-invalid={Boolean(fieldErrors.message)}
                aria-describedby={fieldErrors.message ? 'cf-message-err' : undefined}
                onChange={() => fieldErrors.message && setFieldErrors((p) => ({ ...p, message: undefined }))}
              />
              {fieldErrors.message && (
                <span id="cf-message-err" className="field-error" role="alert">
                  {fieldErrors.message}
                </span>
              )}
            </div>
            <div className="honeypot" aria-hidden="true">
              <label htmlFor="cf-website">Website</label>
              <input id="cf-website" name="website" type="text" tabIndex={-1} autoComplete="off" />
            </div>
            <div className="form-submit-row">
              <button type="submit" className="btn btn-red" disabled={sending} aria-busy={sending}>
                {sending ? 'Sending…' : 'Send message →'}
              </button>
              <AnimatePresence>
                {status?.kind === 'ok' && (
                  <motion.span
                    className="sent-stamp"
                    initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 1.4, rotate: -10 }}
                    animate={{ opacity: 1, scale: 1, rotate: -3 }}
                    exit={{ opacity: 0 }}
                    transition={{ type: 'spring', stiffness: 300, damping: 18 }}
                  >
                    Sent
                    {!reduce && Array.from({ length: 16 }, (_, i) => (
                      <motion.i key={i} aria-hidden="true" className="ink-speck"
                        animate={{ x: 65 * Math.cos(i * 2.4), y: 50 * Math.sin(i * 2.4), opacity: 0 }}
                        transition={{ duration: .6, delay: i * .012 }} />
                    ))}
                  </motion.span>
                )}
              </AnimatePresence>
            </div>
            <p className={`form-status${status ? ` ${status.kind}` : ''}`} role="status" aria-live="polite">
              {status?.text ?? ''}
            </p>
          </form>
        </div>
      </div>
      <FooterCrowd reduced={Boolean(reduce)} />
    </section>
  );
}
