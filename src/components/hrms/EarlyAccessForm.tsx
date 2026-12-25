'use client';

import React, { useState } from 'react';
import { contactApi } from '@/api';

const field =
  'w-full rounded-lg border border-pb-border bg-pb-surface px-4 py-3 text-pb-text outline-none transition-colors focus:border-pb-accent focus:ring-1 focus:ring-pb-accent';
const label = 'mb-2 block text-sm font-medium text-pb-text';

export default function EarlyAccessForm() {
  const [state, setState] = useState<'idle' | 'sending' | 'done' | 'error'>('idle');

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    const get = (k: string) => String(data.get(k) ?? '').trim();
    setState('sending');
    try {
      await contactApi.submit({
        name: get('name'),
        email: get('email'),
        subject: 'HRMS early access',
        message: [
          `Company: ${get('company')}`,
          `Team size: ${get('size')}`,
          `Needs most: ${get('need')}`,
          `Uses today: ${get('today') || 'not given'}`,
        ].join('\n'),
      });
      form.reset();
      setState('done');
    } catch {
      setState('error');
    }
  };

  return (
    <div
      id="early-access"
      className="scroll-mt-28 rounded-[var(--radius-card)] border border-pb-border bg-pb-secondary p-6 sm:p-8"
    >
      {state === 'done' ? (
        <div role="status">
          <h2 className="font-display text-2xl font-semibold text-pb-text">You are on the list</h2>
          <p className="mt-3 leading-7 text-pb-muted">
            Thank you. We will email you when early access opens.
          </p>
        </div>
      ) : (
        <form onSubmit={onSubmit} className="space-y-5">
          <h2 className="font-display text-2xl font-semibold text-pb-text">Join early access</h2>
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="ea-name" className={label}>Your name</label>
              <input id="ea-name" name="name" required autoComplete="name" className={field} />
            </div>
            <div>
              <label htmlFor="ea-email" className={label}>Work email</label>
              <input id="ea-email" name="email" type="email" required autoComplete="email" className={field} />
            </div>
            <div>
              <label htmlFor="ea-company" className={label}>Company</label>
              <input id="ea-company" name="company" required autoComplete="organization" className={field} />
            </div>
            <div>
              <label htmlFor="ea-size" className={label}>Team size</label>
              <select id="ea-size" name="size" required defaultValue="" className={field}>
                <option value="" disabled>Choose one</option>
                <option>1 to 10</option>
                <option>11 to 50</option>
                <option>51 to 200</option>
                <option>More than 200</option>
              </select>
            </div>
          </div>
          <div>
            <label htmlFor="ea-need" className={label}>What do you need most?</label>
            <select id="ea-need" name="need" required defaultValue="" className={field}>
              <option value="" disabled>Choose one</option>
              <option>HR</option>
              <option>ERP</option>
              <option>Team workspace</option>
              <option>All three together</option>
            </select>
          </div>
          <div>
            <label htmlFor="ea-today" className={label}>What do you use today? (optional)</label>
            <input id="ea-today" name="today" className={field} />
          </div>
          <button
            type="submit"
            disabled={state === 'sending'}
            className="w-full rounded-full bg-pb-accent px-6 py-3.5 font-medium text-white transition-colors hover:bg-[#0057d6] disabled:opacity-60"
          >
            {state === 'sending' ? 'Sending...' : 'Join early access'}
          </button>
          {state === 'error' && (
            <p role="alert" className="text-sm leading-6 text-red-300">
              That did not go through. Please try again, or email{' '}
              <a className="underline" href="mailto:info@pixalbotic.com">info@pixalbotic.com</a>.
            </p>
          )}
        </form>
      )}
    </div>
  );
}
