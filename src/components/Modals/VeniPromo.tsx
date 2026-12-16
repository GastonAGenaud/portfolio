'use client';
import { VENI_DOMAIN, VENI_PREVIEW_URL, VENI_URL } from '@/lib/config/veni';

import VeniLogo from '@/components/ui/VeniLogo';

import { tokens } from '@/locales/tokens';

import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';

const STORAGE_KEY = 'veni-promo-dismissed';
const SHOW_DELAY_MS = 3500;

const t$ = tokens.veniPromo;

// Storage can throw in private windows; the card then simply shows again next visit.
const wasDismissed = () => {
  try {
    return window.localStorage.getItem(STORAGE_KEY) === '1';
  } catch {
    return false;
  }
};

const rememberDismissal = () => {
  try {
    window.localStorage.setItem(STORAGE_KEY, '1');
  } catch {
    // Nothing to do: the card will come back on the next visit.
  }
};

/** Corner card promoting Veni a Ver. Slides in a few seconds after load, once per visitor. */
const VeniPromo = () => {
  const { t } = useTranslation();
  const reduceMotion = useReducedMotion();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (wasDismissed()) return;
    const hero = document.getElementById('hero');
    if (!hero) return;
    let timer: number;
    const observer = new IntersectionObserver(
      ([entry]) => {
        window.clearTimeout(timer);
        if (entry.intersectionRatio >= 0.15 && !wasDismissed()) {
          timer = window.setTimeout(() => setOpen(true), SHOW_DELAY_MS);
        } else setOpen(false);
      },
      { rootMargin: '-90px 0px 0px', threshold: 0.15 }
    );
    observer.observe(hero);
    return () => {
      observer.disconnect();
      window.clearTimeout(timer);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (
        event.key === 'Escape' &&
        !event.defaultPrevented &&
        !document.querySelector('dialog[open]')
      )
        close();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open]);

  const close = () => {
    rememberDismissal();
    setOpen(false);
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.aside
          aria-label={t(t$.label)}
          initial={reduceMotion ? false : { opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          exit={reduceMotion ? undefined : { opacity: 0, y: 14 }}
          transition={{ duration: 0.32, ease: 'easeOut' }}
          className="veni-paper fixed bottom-4 left-4 right-4 z-50 max-h-[80svh] overflow-y-auto rounded-lg shadow-2xl sm:bottom-5 sm:left-auto sm:right-5 sm:w-[340px]"
        >
          <button
            type="button"
            onClick={close}
            aria-label={t(t$.close)}
            className="absolute right-3 top-3 z-10 flex h-8 w-8 items-center justify-center rounded-full border border-[#a79d8e] text-lg leading-none transition-colors before:absolute before:-inset-1.5 before:content-[''] hover:border-[#173e32]"
          >
            ×
          </button>
          <div className="flex flex-col items-start gap-2 p-4 sm:p-5">
            <a
              href={VENI_URL}
              target="_blank"
              rel="noreferrer"
              aria-label={VENI_DOMAIN}
              onClick={close}
              className="transition-opacity hover:opacity-70"
            >
              <VeniLogo className="h-5 sm:h-6" />
            </a>
            <p className="text-xs font-semibold uppercase tracking-[0.1em] text-[#97391f]">
              {t(t$.eyebrow)}
            </p>
            <h2 className="hidden font-serif text-4xl font-semibold tracking-tight sm:block">
              {t(t$.title)}
            </h2>
            <p className="text-sm leading-relaxed sm:text-base">{t(t$.text)}</p>
            <a
              href={VENI_PREVIEW_URL}
              target="_blank"
              rel="noreferrer"
              onClick={close}
              className="inline-flex min-h-[44px] sm:mt-2 items-center justify-center gap-2 rounded-full bg-[#173e32] px-5 py-2.5 text-sm font-semibold text-[#fff6df] motion-safe:transition-transform motion-safe:hover:-translate-y-0.5"
            >
              {t(t$.cta)} ↗
            </a>
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
};

export default VeniPromo;
