import { FormEvent, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, Clock, Copy, Mail, Phone, Send, Sparkles } from 'lucide-react';
import { SITE } from '../content/site';
import { SectionLabel } from '../components/SectionLabel';
import { ParticleBackground } from '../components/ParticleBackground';
import { DinoRunnerGame } from '../components/DinoRunnerGame';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

type SubmitState = 'idle' | 'sending' | 'sent' | 'error';

const CATEGORIES = [
  'Internship / Role',
  'Project Collaboration',
  'Computer Vision / AI',
  'Full-Stack / Web Build',
  'Embedded / Robotics',
  'Mentorship / Outreach',
  'Speaking / Event Hosting',
  'General Inquiry',
] as const;

function formatISTTime(): string {
  try {
    return new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Kolkata',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).format(new Date());
  } catch {
    return '--:--';
  }
}

export function ContactPage() {
  useDocumentTitle('Contact — Harshit Gaur', 'Get in touch with Harshit Gaur for collaborative projects, ideas, or conversations.');

  const detailsRef = useRef<HTMLTextAreaElement>(null);
  const [copied, setCopied] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [category, setCategory] = useState<string>(CATEGORIES[0]);
  const [preferredTime, setPreferredTime] = useState('');
  const [details, setDetails] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [errors, setErrors] = useState<{ name?: string; email?: string; details?: string }>({});
  const [status, setStatus] = useState<SubmitState>('idle');
  const [errorMessage, setErrorMessage] = useState('');
  const [fallbackMailto, setFallbackMailto] = useState('');
  const [istTime, setIstTime] = useState<string>(() => formatISTTime());

  useEffect(() => {
    const id = window.setInterval(() => setIstTime(formatISTTime()), 15_000);
    return () => window.clearInterval(id);
  }, []);

  // Auto-grow textarea from a compact 3-row box so typed text is never cut off
  const handleDetailsChange = (val: string) => {
    setDetails(val);
    const el = detailsRef.current;
    if (el) {
      el.style.height = 'auto';
      el.style.height = `${Math.max(82, el.scrollHeight)}px`;
    }
  };

  const completedRequired =
    (name.trim() ? 1 : 0) +
    (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) ? 1 : 0) +
    (details.trim().length >= 10 ? 1 : 0);
  const completionPct = Math.round((completedRequired / 3) * 100);

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(SITE.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const validate = () => {
    const next: typeof errors = {};
    if (!name.trim()) next.name = 'Please share your full name.';
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      next.email = 'Please enter a valid email address.';
    }
    if (details.trim().length < 10) {
      next.details = 'Please add a short description (at least 10 characters).';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (honeypot) return;
    if (!validate()) return;

    setStatus('sending');
    setErrorMessage('');

    const payload = {
      name: name.trim(),
      email: email.trim(),
      phone: phone.trim() || undefined,
      category,
      preferredTime: preferredTime.trim() || undefined,
      message: details.trim(),
      website: honeypot,
    };

    const subject = encodeURIComponent(`[${category}] Message from ${payload.name}`);
    const body = encodeURIComponent(
      [
        `Category: ${category}`,
        `Name: ${payload.name}`,
        `Email: ${payload.email}`,
        payload.phone ? `Phone: ${payload.phone}` : null,
        payload.preferredTime ? `Preferred Time: ${payload.preferredTime}` : null,
        '',
        payload.message,
      ]
        .filter((line) => line !== null)
        .join('\n')
    );
    const mailtoHref = `mailto:${SITE.email}?subject=${subject}&body=${body}`;
    setFallbackMailto(mailtoHref);

    const resetForm = () => {
      setName('');
      setEmail('');
      setPhone('');
      setPreferredTime('');
      setDetails('');
      setFallbackMailto('');
      if (detailsRef.current) detailsRef.current.style.height = '82px';
    };

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(payload),
      });

      const contentType = res.headers.get('content-type') || '';
      const data = contentType.includes('application/json')
        ? ((await res.json().catch(() => ({}))) as { ok?: boolean; error?: string; code?: string })
        : {};

      if (res.ok && data.ok) {
        setStatus('sent');
        resetForm();
        return;
      }

      // When /api/contact is unavailable (e.g. plain local `vite dev`) or unconfigured, try optional Formspree
      const apiUnavailable = !contentType.includes('application/json') || res.status === 404 || res.status === 503;
      if (apiUnavailable && SITE.formspreeEndpoint) {
        const fsRes = await fetch(SITE.formspreeEndpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({
            name: payload.name,
            email: payload.email,
            phone: payload.phone || '—',
            category,
            preferredTime: payload.preferredTime || 'Anytime',
            message: payload.message,
          }),
        });
        if (fsRes.ok) {
          setStatus('sent');
          resetForm();
          return;
        }
      }

      setErrorMessage(
        data.error ||
          "Couldn't send your message automatically right now. You can send it directly via email below."
      );
      setStatus('error');
    } catch {
      if (SITE.formspreeEndpoint) {
        try {
          const fsRes = await fetch(SITE.formspreeEndpoint, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
            body: JSON.stringify({
              name: payload.name,
              email: payload.email,
              phone: payload.phone || '—',
              category,
              preferredTime: payload.preferredTime || 'Anytime',
              message: payload.message,
            }),
          });
          if (fsRes.ok) {
            setStatus('sent');
            resetForm();
            return;
          }
        } catch {
          // Fall through to error alert below
        }
      }
      setErrorMessage(
        "Couldn't reach the mail server right now. You can send your prefilled message directly via email below."
      );
      setStatus('error');
    }
  };

  return (
    <div className="bg-bg pb-24">
      {/* Header Band: text on top & Dino strip cleanly BELOW text on mobile; side-by-side on md+ */}
      <section className="relative overflow-hidden border-b border-line bg-bg-alt/70 pt-24 pb-4 md:pt-36 md:pb-14">
        <ParticleBackground densityScale={0.45} />

        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="container-star pointer-events-none relative z-10"
        >
          <SectionLabel index="01" label="Get in touch" className="mb-3" />
          <h1 className="max-w-3xl font-display text-3xl font-bold leading-[1.08] tracking-tight text-ink sm:text-5xl">
            Every way to reach out, build, or collaborate
          </h1>
          <p className="mt-4 max-w-2xl text-sm leading-[1.7] text-muted sm:text-[17px]">
            Working on something interesting, exploring a collaborative project, or just want to say hello? Drop a
            note below — always happy to connect.
          </p>
        </motion.div>

        <DinoRunnerGame />
      </section>

      {/* Main 5-Column Asymmetric Split (3fr Form Card / 2fr Sidebar Stack) */}
      <div className="container-star mt-12">
        <div className="grid items-start gap-8 lg:grid-cols-5 lg:gap-10">
          {/* Left Column (3 cols): Animated Form Card */}
          <motion.div
            initial={{ opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-3"
          >
            <form
              onSubmit={handleSubmit}
              noValidate
              style={{ boxShadow: 'var(--shadow-card)' }}
              className="relative overflow-hidden rounded-[24px] border border-line bg-surface p-5 sm:rounded-[28px] sm:p-8"
            >
              {/* Animated completion progress bar along top edge */}
              <div aria-hidden="true" className="absolute inset-x-0 top-0 h-[3px] bg-line">
                <motion.div
                  className="h-full bg-gradient-to-r from-accent to-star"
                  animate={{ width: `${completionPct}%` }}
                  transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                />
              </div>

              {/* Hidden honeypot */}
              <div className="hidden" aria-hidden="true">
                <label htmlFor="contact-company-website">Website</label>
                <input
                  id="contact-company-website"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={honeypot}
                  onChange={(e) => setHoneypot(e.target.value)}
                />
              </div>

              <div className="flex items-center justify-between gap-3">
                <span className="inline-flex items-center gap-1.5 font-mono text-[10.5px] uppercase tracking-[0.09em] text-accent">
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>Direct Message</span>
                </span>
                <span className="font-mono text-[10.5px] uppercase tracking-[0.08em] text-muted tabular-nums">
                  {completedRequired}/3 Ready
                </span>
              </div>

              {/* Form Fields Grid */}
              <div className="mt-6 grid gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="contact-name" className="mb-1.5 block text-xs font-semibold text-ink">
                    Full Name <span className="text-accent">*</span>
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full rounded-xl border border-line-strong bg-surface-soft px-3.5 py-2.5 text-sm text-ink transition-colors placeholder:text-muted/60 focus:border-accent focus:outline-none"
                  />
                  {errors.name && <p className="mt-1 font-mono text-[11px] text-star">{errors.name}</p>}
                </div>

                <div>
                  <label htmlFor="contact-email" className="mb-1.5 block text-xs font-semibold text-ink">
                    Email Address <span className="text-accent">*</span>
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full rounded-xl border border-line-strong bg-surface-soft px-3.5 py-2.5 text-sm text-ink transition-colors placeholder:text-muted/60 focus:border-accent focus:outline-none"
                  />
                  {errors.email && <p className="mt-1 font-mono text-[11px] text-star">{errors.email}</p>}
                </div>

                <div>
                  <label htmlFor="contact-phone" className="mb-1.5 block text-xs font-semibold text-ink">
                    Phone Number <span className="font-normal text-muted">(Optional)</span>
                  </label>
                  <input
                    id="contact-phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 93682 42569"
                    className="w-full rounded-xl border border-line-strong bg-surface-soft px-3.5 py-2.5 text-sm text-ink transition-colors placeholder:text-muted/60 focus:border-accent focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="contact-time" className="mb-1.5 block text-xs font-semibold text-ink">
                    Preferred Contact Time <span className="font-normal text-muted">(Optional)</span>
                  </label>
                  <input
                    id="contact-time"
                    type="text"
                    value={preferredTime}
                    onChange={(e) => setPreferredTime(e.target.value)}
                    placeholder="e.g. Weekdays 4 PM – 7 PM IST"
                    className="w-full rounded-xl border border-line-strong bg-surface-soft px-3.5 py-2.5 text-sm text-ink transition-colors placeholder:text-muted/60 focus:border-accent focus:outline-none"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label htmlFor="contact-category" className="mb-1.5 block text-xs font-semibold text-ink">
                    Request Category <span className="text-accent">*</span>
                  </label>
                  <select
                    id="contact-category"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full rounded-xl border border-line-strong bg-surface-soft px-3.5 py-2.5 text-sm text-ink transition-colors focus:border-accent focus:outline-none"
                  >
                    {CATEGORIES.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Compact auto-expanding textarea — never clips or cuts off text */}
                <div className="sm:col-span-2">
                  <label htmlFor="contact-details" className="mb-1.5 block text-xs font-semibold text-ink">
                    Project / Request Details <span className="text-accent">*</span>
                  </label>
                  <textarea
                    ref={detailsRef}
                    id="contact-details"
                    required
                    rows={3}
                    value={details}
                    onChange={(e) => handleDetailsChange(e.target.value)}
                    placeholder="Describe the role, project scope, timeline, or questions..."
                    style={{ minHeight: '82px' }}
                    className="w-full resize-y overflow-hidden rounded-xl border border-line-strong bg-surface-soft px-3.5 py-2.5 text-sm leading-relaxed text-ink transition-colors placeholder:text-muted/60 focus:border-accent focus:outline-none"
                  />
                  {errors.details && <p className="mt-1 font-mono text-[11px] text-star">{errors.details}</p>}
                </div>
              </div>

              <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:gap-4">
                <motion.button
                  type="submit"
                  disabled={status === 'sending'}
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.98 }}
                  className="inline-flex min-h-[44px] w-full items-center justify-center gap-2.5 rounded-full bg-ink px-6 py-2.5 text-sm font-semibold text-bg transition-colors duration-200 hover:bg-accent hover:text-accent-ink disabled:opacity-60 sm:w-auto"
                >
                  <span>{status === 'sending' ? 'Sending...' : 'Submit Request'}</span>
                  <Send className="h-3.5 w-3.5" />
                </motion.button>

                <span className="font-mono text-[10.5px] uppercase tracking-[0.06em] text-muted">
                  {SITE.replyTime}
                </span>
              </div>

              <AnimatePresence>
                {status === 'sent' && (
                  <motion.p
                    role="status"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="mt-5 rounded-xl border border-accent-border bg-accent-soft px-4 py-3 text-sm text-accent"
                  >
                    Message received — thanks for reaching out. Looking forward to reading it.
                  </motion.p>
                )}

                {status === 'error' && (
                  <motion.div
                    role="alert"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="mt-5 rounded-xl border border-star-border bg-star-soft px-4 py-3 text-sm text-star"
                  >
                    <p>{errorMessage}</p>
                    <p className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
                      <a
                        href={fallbackMailto || `mailto:${SITE.email}`}
                        className="font-semibold underline underline-offset-4"
                      >
                        Open prefilled email
                      </a>
                      <span aria-hidden="true">·</span>
                      <a href={`mailto:${SITE.email}`} className="underline underline-offset-4">
                        {SITE.email}
                      </a>
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>
            </form>
          </motion.div>

          {/* Right Column (2 cols): Contact Details + Quick Links */}
          <div className="space-y-5 lg:col-span-2">
            {/* Card 1: Contact Details + Live IST Signal */}
            <motion.div
              initial={{ opacity: 0, y: 22 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.14, ease: [0.22, 1, 0.36, 1] }}
              className="rounded-[24px] border border-line bg-surface p-6 transition-colors duration-200 hover:border-accent-border"
            >
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-display text-xl font-bold text-ink">Contact details</h2>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-accent-border bg-accent-soft px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.07em] text-accent">
                  <span className="h-1.5 w-1.5 rounded-full bg-accent motion-safe:animate-ping" />
                  <span className="tabular-nums">IST {istTime}</span>
                </span>
              </div>

              <div className="mt-5 space-y-4">
                <div className="flex items-start gap-3.5">
                  <Mail className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold text-ink">Email</p>
                    <div className="mt-0.5 flex flex-wrap items-center gap-2">
                      <a
                        href={`mailto:${SITE.email}`}
                        className="truncate text-sm text-muted underline decoration-line-strong underline-offset-4 transition-colors hover:text-accent"
                      >
                        {SITE.email}
                      </a>
                      <button
                        type="button"
                        onClick={copyEmail}
                        aria-label="Copy email address"
                        className="inline-flex items-center gap-1 rounded-full border border-line-strong bg-surface-soft px-2.5 py-0.5 font-mono text-[9.5px] uppercase tracking-[0.06em] text-muted transition-colors hover:border-accent-border hover:text-accent"
                      >
                        <AnimatePresence mode="wait">
                          {copied ? (
                            <motion.span
                              key="copied"
                              initial={{ opacity: 0, scale: 0.9 }}
                              animate={{ opacity: 1, scale: 1 }}
                              exit={{ opacity: 0 }}
                              className="inline-flex items-center gap-1 text-accent"
                            >
                              <Check className="h-2.5 w-2.5" />
                              <span>Copied</span>
                            </motion.span>
                          ) : (
                            <motion.span
                              key="copy"
                              initial={{ opacity: 0 }}
                              animate={{ opacity: 1 }}
                              exit={{ opacity: 0 }}
                              className="inline-flex items-center gap-1"
                            >
                              <Copy className="h-2.5 w-2.5" />
                              <span>Copy</span>
                            </motion.span>
                          )}
                        </AnimatePresence>
                      </button>
                    </div>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <Phone className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                  <div>
                    <p className="text-xs font-semibold text-ink">Phone</p>
                    <a
                      href={`tel:${SITE.phone.replace(/\s+/g, '')}`}
                      className="mt-0.5 block text-sm text-muted transition-colors hover:text-accent"
                    >
                      {SITE.phone}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <Clock className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                  <div>
                    <p className="text-xs font-semibold text-ink">Response time</p>
                    <p className="mt-0.5 text-sm text-muted">{SITE.replyTime}</p>
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Card 2: Interactive "Good Reasons to Say Hi" topic selector */}
            <motion.div
              initial={{ opacity: 0, y: 22 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
              className="rounded-[24px] border border-line bg-bg-alt p-6 transition-colors duration-200 hover:border-accent-border"
            >
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-display text-xl font-bold text-ink">Good reasons to say hi</h2>
                <span className="font-mono text-[9.5px] uppercase tracking-[0.09em] text-star">Tap to pick</span>
              </div>

              <div className="mt-4 flex flex-col gap-2">
                {[
                  { label: 'Collaborative Project', hint: 'Build something together', cat: 'Project Collaboration' },
                  { label: 'AI / Computer Vision', hint: 'Models, datasets & experiments', cat: 'Computer Vision / AI' },
                  { label: 'Full-Stack / Web Build', hint: 'Interfaces, APIs & product ideas', cat: 'Full-Stack / Web Build' },
                  { label: 'Just Saying Hello', hint: 'Questions, notes, or good conversations', cat: 'General Inquiry' },
                ].map((item) => {
                  const active = category === item.cat;
                  return (
                    <button
                      key={item.cat}
                      type="button"
                      onClick={() => {
                        setCategory(item.cat);
                        detailsRef.current?.focus();
                      }}
                      className={`group flex w-full items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 text-left transition-all duration-150 ${
                        active
                          ? 'border-accent bg-accent-soft/75 text-ink'
                          : 'border-line bg-surface/75 text-muted hover:border-accent-border hover:text-ink'
                      }`}
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-ink">{item.label}</p>
                        <p className="truncate text-xs text-muted">{item.hint}</p>
                      </div>
                      <span
                        aria-hidden="true"
                        className={`h-2 w-2 shrink-0 rounded-full transition-colors ${
                          active ? 'bg-accent' : 'bg-line-strong group-hover:bg-star'
                        }`}
                      />
                    </button>
                  );
                })}
              </div>

              <p className="mt-4 border-t border-line pt-3.5 font-mono text-[10px] uppercase tracking-[0.07em] text-muted">
                Based in {SITE.homeRegion} · Open to remote chats
              </p>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
}
