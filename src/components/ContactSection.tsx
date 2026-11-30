'use client';

import React, { useEffect, useRef, useState } from 'react';
import {
  UK_PHONE_DISPLAY,
  UK_PHONE_E164,
  UK_PHONE_WA_DIGITS,
  PK_SALES_PHONE_DISPLAY,
  PK_SALES_PHONE_E164,
  PK_SALES_WHATSAPP_DIGITS,
} from '@/config/contact';
import { contactApi, testimonialsApi } from '@/api';
import { ApiError } from '@/api/client';
import siteContent from '@/data/site-content.json';
import { SectionIntro } from './ui/Section';
import ScrollCard3D from './motion/ScrollCard3D';

const cc = siteContent.contactSection;
const f = cc.forms;

/* Client-side limits. The API must enforce its own; these just stop junk early. */
const LIMITS = { name: 80, email: 120, subject: 120, phone: 24, message: 4000, reviewTitle: 100, review: 2000 };
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_RE = /^[+()\d\s-]{6,24}$/;
const MIN_FILL_MS = 2500; // humans don't submit a form 2s after it renders

const field =
  'w-full rounded-xl border border-line-strong bg-surface px-4 py-3 text-[15px] text-ink placeholder:text-muted outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/25';
// override the global light input rule for this dark form
const fieldStyle: React.CSSProperties = {};

function Label({ htmlFor, children }: { htmlFor: string; children: React.ReactNode }) {
  return (
    <label htmlFor={htmlFor} className="mb-2 block text-sm text-muted">
      {children}
    </label>
  );
}

function Honeypot() {
  // Hidden from people and assistive tech; bots that fill every input trip it.
  return (
    <div aria-hidden="true" className="absolute left-[-9999px] top-auto h-px w-px overflow-hidden">
      <label htmlFor="company_website">Leave empty</label>
      <input id="company_website" name="company_website" type="text" tabIndex={-1} autoComplete="off" />
    </div>
  );
}

const val = (form: HTMLFormElement, name: string) =>
  ((form.elements.namedItem(name) as HTMLInputElement | HTMLTextAreaElement | null)?.value ?? '').trim();

export default function ContactSection() {
  const [mode, setMode] = useState<'contact' | 'review'>('contact');
  const [rating, setRating] = useState(0);
  const [status, setStatus] = useState<{ kind: 'idle' | 'loading' | 'ok' | 'error'; msg?: string }>({ kind: 'idle' });
  const mountedAt = useRef(Date.now());

  useEffect(() => {
    const id = 'tp-widget-bootstrap';
    if (document.getElementById(id)) return;
    const s = document.createElement('script');
    s.id = id;
    s.async = true;
    s.src = 'https://widget.trustpilot.com/bootstrap/v5/tp.widget.bootstrap.js';
    document.body.appendChild(s);
  }, []);

  useEffect(() => {
    setStatus({ kind: 'idle' });
    mountedAt.current = Date.now();
  }, [mode]);

  const looksAutomated = (form: HTMLFormElement) =>
    val(form, 'company_website') !== '' || Date.now() - mountedAt.current < MIN_FILL_MS;

  async function submitContact(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    if (status.kind === 'loading') return;
    if (looksAutomated(form)) {
      // pretend success so bots get no signal
      setStatus({ kind: 'ok', msg: f.successContact });
      form.reset();
      return;
    }
    const data = {
      name: val(form, 'name').slice(0, LIMITS.name),
      email: val(form, 'email').slice(0, LIMITS.email),
      subject: val(form, 'subject').slice(0, LIMITS.subject),
      phone: val(form, 'phone').slice(0, LIMITS.phone),
      message: val(form, 'message').slice(0, LIMITS.message),
    };
    if (!data.name || !data.message) return setStatus({ kind: 'error', msg: 'Please fill in your name and message.' });
    if (!EMAIL_RE.test(data.email)) return setStatus({ kind: 'error', msg: 'Please enter a valid email address.' });
    if (data.phone && !PHONE_RE.test(data.phone)) return setStatus({ kind: 'error', msg: 'Please enter a valid phone number.' });

    setStatus({ kind: 'loading' });
    try {
      await contactApi.submit(data);
      setStatus({ kind: 'ok', msg: f.successContact });
      form.reset();
    } catch (err) {
      setStatus({ kind: 'error', msg: err instanceof ApiError ? err.message : f.errorContact });
    }
  }

  async function submitReview(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    if (status.kind === 'loading') return;
    if (looksAutomated(form)) {
      setStatus({ kind: 'ok', msg: f.successReview });
      form.reset();
      setRating(0);
      return;
    }
    const clientName = val(form, 'reviewName').slice(0, LIMITS.name);
    const title = val(form, 'reviewTitle').slice(0, LIMITS.reviewTitle);
    const body = val(form, 'reviewMessage').slice(0, LIMITS.review);
    if (!clientName || !body) return setStatus({ kind: 'error', msg: 'Please add your name and review.' });
    if (rating < 1 || rating > 5) return setStatus({ kind: 'error', msg: f.ratingHintNone });

    setStatus({ kind: 'loading' });
    try {
      await testimonialsApi.create({ clientName, reviewText: title ? `${title}\n\n${body}` : body, stars: rating }, undefined);
      setStatus({ kind: 'ok', msg: f.successReview });
      setRating(0);
      form.reset();
    } catch (err) {
      setStatus({ kind: 'error', msg: err instanceof ApiError ? err.message : f.errorReview });
    }
  }

  const loading = status.kind === 'loading';

  return (
    <section id="contact" aria-labelledby="contact-heading" className="section-shell py-3 text-ink">
      <div className="section-island relative overflow-hidden px-5 py-20 sm:px-8 lg:px-12 lg:py-28">
      <div
        aria-hidden
        className="pointer-events-none absolute -left-16 top-10 h-56 w-56 rounded-full bg-brand/15 blur-[100px]"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -right-10 bottom-0 h-48 w-48 rounded-full bg-accent/10 blur-[90px]"
      />
      <div className="relative mx-auto max-w-[1360px]">
        <SectionIntro id="contact-heading" label={cc.badge} title={cc.title} lead={cc.subtitle} />

        <div className="mt-16 grid grid-cols-1 gap-10 lg:grid-cols-12">
          {/* form */}
          <ScrollCard3D
            wrapperClassName="lg:col-span-7"
            delay={0.05}
            maxTilt={6}
            className="rounded-[28px]"
          >
          <div className="card-3d-face relative rounded-[28px] p-6 sm:p-10">
            <div role="tablist" aria-label="Form type" className="inline-flex rounded-full border border-line p-1">
              {(['contact', 'review'] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  role="tab"
                  aria-selected={mode === m}
                  onClick={() => setMode(m)}
                  className={`rounded-full px-4 py-2 text-sm font-medium transition ${
                    mode === m ? 'bg-ink text-paper' : 'text-ink-soft hover:text-ink'
                  }`}
                >
                  {m === 'contact' ? cc.toggleContact : cc.toggleReview}
                </button>
              ))}
            </div>

            {mode === 'contact' ? (
              <form onSubmit={submitContact} noValidate className="relative mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2">
                <Honeypot />
                <div>
                  <Label htmlFor="c-name">{f.nameLabel}</Label>
                  <input id="c-name" name="name" required maxLength={LIMITS.name} autoComplete="name" placeholder={f.placeholders.name} className={field} style={fieldStyle} />
                </div>
                <div>
                  <Label htmlFor="c-email">{f.emailLabel}</Label>
                  <input id="c-email" name="email" type="email" required maxLength={LIMITS.email} autoComplete="email" placeholder={f.placeholders.email} className={field} style={fieldStyle} />
                </div>
                <div>
                  <Label htmlFor="c-subject">{f.subjectLabel}</Label>
                  <input id="c-subject" name="subject" maxLength={LIMITS.subject} placeholder={f.placeholders.subject} className={field} style={fieldStyle} />
                </div>
                <div>
                  <Label htmlFor="c-phone">{f.phoneLabel}</Label>
                  <input id="c-phone" name="phone" type="tel" inputMode="tel" maxLength={LIMITS.phone} autoComplete="tel" placeholder="+1 555 000 0000" className={field} style={fieldStyle} />
                </div>
                <div className="sm:col-span-2">
                  <Label htmlFor="c-message">{f.messageLabel}</Label>
                  <textarea id="c-message" name="message" required rows={6} maxLength={LIMITS.message} placeholder={f.placeholders.message} className={`${field} resize-y`} style={fieldStyle} />
                </div>
                <div className="flex flex-col gap-4 sm:col-span-2 sm:flex-row sm:items-center sm:justify-between">
                  <p role="status" aria-live="polite" className={`text-sm ${status.kind === 'error' ? 'text-accent' : 'text-ink-soft'}`}>
                    {status.kind === 'ok' || status.kind === 'error' ? status.msg : ''}
                  </p>
                  <button
                    type="submit"
                    disabled={loading}
                    className="inline-flex items-center justify-center gap-2 rounded-full bg-brand px-7 py-3.5 text-sm font-semibold text-white shadow-[0_4px_0_0_var(--brand-deep)] transition hover:bg-brand-deep disabled:opacity-60"
                  >
                    {loading ? f.sending : f.sendMessage}
                  </button>
                </div>
              </form>
            ) : (
              <form onSubmit={submitReview} noValidate className="relative mt-8 grid grid-cols-1 gap-5">
                <Honeypot />
                <div>
                  <Label htmlFor="r-name">{f.nameLabel}</Label>
                  <input id="r-name" name="reviewName" required maxLength={LIMITS.name} autoComplete="name" placeholder={f.placeholders.name} className={field} style={fieldStyle} />
                </div>
                <fieldset>
                  <legend className="mb-2 block text-sm text-muted">{f.reviewRatingLabel}</legend>
                  <div className="flex gap-1.5">
                    {[1, 2, 3, 4, 5].map((n) => (
                      <button
                        key={n}
                        type="button"
                        onClick={() => setRating(n)}
                        aria-label={`${n} star${n > 1 ? 's' : ''}`}
                        aria-pressed={rating === n}
                        className={`flex h-10 w-10 items-center justify-center rounded-lg border transition ${
                          n <= rating ? 'border-accent bg-accent/15 text-accent' : 'border-line-strong text-muted hover:text-ink'
                        }`}
                      >
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
                          <path d="M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3l-5.9 3.3 1.3-6.6L2.5 9.4l6.6-.8L12 2.5z" />
                        </svg>
                      </button>
                    ))}
                  </div>
                </fieldset>
                <div>
                  <Label htmlFor="r-title">{f.reviewTitleLabel}</Label>
                  <input id="r-title" name="reviewTitle" maxLength={LIMITS.reviewTitle} placeholder={f.placeholders.reviewTitle} className={field} style={fieldStyle} />
                </div>
                <div>
                  <Label htmlFor="r-body">{f.reviewBodyLabel}</Label>
                  <textarea id="r-body" name="reviewMessage" required rows={5} maxLength={LIMITS.review} placeholder={f.placeholders.reviewBody} className={`${field} resize-y`} style={fieldStyle} />
                </div>
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <p role="status" aria-live="polite" className={`text-sm ${status.kind === 'error' ? 'text-accent' : 'text-ink-soft'}`}>
                    {status.kind === 'ok' || status.kind === 'error' ? status.msg : ''}
                  </p>
                  <button
                    type="submit"
                    disabled={loading}
                    className="inline-flex items-center justify-center rounded-full bg-brand px-7 py-3.5 text-sm font-semibold text-white shadow-[0_4px_0_0_var(--brand-deep)] transition hover:bg-brand-deep disabled:opacity-60"
                  >
                    {loading ? f.submitting : f.submitReview}
                  </button>
                </div>
              </form>
            )}
          </div>
          </ScrollCard3D>

          <ScrollCard3D wrapperClassName="lg:col-span-5" delay={0.12} maxTilt={7} className="rounded-[28px]">
            <aside className="card-3d-face-night relative flex h-full flex-col divide-y divide-white/15 overflow-hidden rounded-[28px]">
              {[
                {
                  h: cc.infoCard.emailHeading,
                  body: (
                    <a href={cc.infoCard.emailHref} className="card-3d-pop font-display text-2xl tracking-tight text-white hover:text-[#a9b9ff]">
                      {cc.infoCard.emailDisplay}
                    </a>
                  ),
                },
                {
                  h: cc.infoCard.phoneHeading,
                  body: (
                    <div className="card-3d-pop space-y-1 text-white/80">
                      <a href={`tel:${UK_PHONE_E164}`} className="block hover:text-[#a9b9ff]">{cc.infoCard.ukBranch} · {UK_PHONE_DISPLAY}</a>
                      <a href={`tel:${PK_SALES_PHONE_E164}`} className="block hover:text-[#a9b9ff]">{cc.infoCard.pkBranch} · {PK_SALES_PHONE_DISPLAY}</a>
                    </div>
                  ),
                },
                {
                  h: cc.infoCard.whatsappHeading,
                  body: (
                    <div className="card-3d-pop flex flex-wrap gap-2">
                      <a href={`https://wa.me/${UK_PHONE_WA_DIGITS}`} target="_blank" rel="noopener noreferrer" className="rounded-full border border-white/35 px-4 py-2 text-sm text-white transition hover:border-white hover:bg-white hover:text-[#060b2e]">
                        {cc.infoCard.ukBranch}
                      </a>
                      <a href={`https://wa.me/${PK_SALES_WHATSAPP_DIGITS}`} target="_blank" rel="noopener noreferrer" className="rounded-full border border-white/35 px-4 py-2 text-sm text-white transition hover:border-white hover:bg-white hover:text-[#060b2e]">
                        {cc.infoCard.pkBranch}
                      </a>
                      <p className="w-full text-xs text-white/60">{cc.infoCard.pkWhatsAppNote}</p>
                    </div>
                  ),
                },
                { h: cc.infoCard.hoursHeading, body: <p className="card-3d-pop text-white/80">{cc.infoCard.hoursLine}</p> },
              ].map((row) => (
                <div key={row.h} className="p-6 sm:p-8">
                  <p className="mb-3 text-sm text-white/60">{row.h}</p>
                  {row.body}
                </div>
              ))}
              <div className="p-6 sm:p-8">
                <p className="mb-3 text-sm text-white/60">{cc.trustpilot.title}</p>
                <div
                  className="trustpilot-widget card-3d-pop rounded-xl bg-white p-3"
                  data-locale="en-US"
                  data-template-id="56278e9abfbbba0bdcd568bc"
                  data-businessunit-id="69e0d43879fa28791387d80b"
                  data-style-height="52px"
                  data-style-width="100%"
                  data-theme="light"
                >
                  <a href={cc.trustpilot.linkHref} target="_blank" rel="noopener noreferrer" className="text-sm text-[#0e0f12] underline underline-offset-4">
                    {cc.trustpilot.linkLabel}
                  </a>
                </div>
              </div>
            </aside>
          </ScrollCard3D>
        </div>
      </div>
      </div>
    </section>
  );
}
