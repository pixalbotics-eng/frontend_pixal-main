'use client';

import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import Script from 'next/script';
import { FiMessageCircle } from 'react-icons/fi';

const SCRIPT_SRC =
  'https://api-staging.convergeit.app/widget/quasars/quasars-solutions/pixalbotics.com/assetsloader.js';

function removeWidgetDom() {
  document
    .querySelectorAll(
      'script[src*="convergeit.app/widget"], iframe[src*="convergeit"], [id*="converge" i], [class*="converge" i], [data-converge]',
    )
    .forEach((el) => el.remove());
  // Common chat bubbles appended to body without a converge class
  document.querySelectorAll('body > div').forEach((el) => {
    const id = (el.id || '').toLowerCase();
    const cls = (typeof el.className === 'string' ? el.className : '').toLowerCase();
    if (id.includes('converge') || cls.includes('converge') || id.includes('quasar')) {
      el.remove();
    }
  });
}

/**
 * Public-site chat only, never on /admin.
 * The widget opens itself as soon as it loads. That covers most of a phone screen,
 * so on small screens it loads only after the visitor taps the chat button.
 */
export default function ConvergeWidget() {
  const pathname = usePathname();
  const isAdmin = pathname?.startsWith('/admin');

  const [mode, setMode] = useState<'unknown' | 'button' | 'loading' | 'widget'>('unknown');

  useEffect(() => {
    setMode(window.matchMedia('(max-width: 767px)').matches ? 'button' : 'widget');
  }, []);

  useEffect(() => {
    if (mode !== 'loading') return;
    // Leave the button in place until the widget has had time to appear.
    const timer = setTimeout(() => setMode('widget'), 4000);
    return () => clearTimeout(timer);
  }, [mode]);

  useEffect(() => {
    if (isAdmin) removeWidgetDom();
  }, [isAdmin]);

  if (isAdmin || mode === 'unknown') return null;

  return (
    <>
      {(mode === 'button' || mode === 'loading') && (
        <button
          type="button"
          onClick={() => setMode('loading')}
          disabled={mode === 'loading'}
          aria-label={mode === 'loading' ? 'Opening chat' : 'Open chat'}
          className="fixed bottom-7 right-4 z-[60] flex h-14 w-14 items-center justify-center rounded-full bg-pb-accent text-white shadow-lg disabled:opacity-70"
        >
          <FiMessageCircle className={`h-6 w-6 ${mode === 'loading' ? 'animate-pulse' : ''}`} aria-hidden />
        </button>
      )}
      {mode !== 'button' && <Script src={SCRIPT_SRC} strategy="lazyOnload" data-cfasync="false" />}
    </>
  );
}
