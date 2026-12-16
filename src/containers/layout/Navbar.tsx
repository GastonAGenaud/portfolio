'use client';
import { localPath, type Section, sections } from '@/lib/site';

import { DarkModeButton } from '@/components';

import Console from './Console';
import Search from './Search';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

export default function Navbar() {
  const { i18n } = useTranslation(),
    es = i18n.language === 'es';
  const path = usePathname().replace(/^\/es(?=\/|$)/, '') || '/';
  const [open, setOpen] = useState<'nav' | 'lang' | null>(null);
  const menu = useRef<HTMLButtonElement>(null),
    language = useRef<HTMLButtonElement>(null),
    bar = useRef<HTMLElement>(null);
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && open) {
        setOpen(null);
        (open === 'nav' ? menu : language).current?.focus();
      }
    };
    const close = (e: Event) => {
      if (!bar.current?.contains(e.target as Node)) setOpen(null);
    };
    document.addEventListener('keydown', key);
    document.addEventListener('pointerdown', close);
    document.addEventListener('focusin', close);
    return () => {
      document.removeEventListener('keydown', key);
      document.removeEventListener('pointerdown', close);
      document.removeEventListener('focusin', close);
    };
  }, [open]);
  const link = (url: Section, title?: string, id?: string) => (
    <a
      key={url}
      data-testid={id}
      aria-current={path === url ? 'page' : undefined}
      href={localPath(url, es)}
      onClick={() => setOpen(null)}
    >
      {title || sections[url][es ? 1 : 0]}
    </a>
  );
  return (
    <header ref={bar} id="navbar" className="gg-bar">
      <a
        className="font-signature text-accent gg-brand"
        aria-label="Gaston Genaud"
        href={localPath('/', es)}
      >
        Gaston Genaud
      </a>
      <div className="gg-controls">
        <Console onOpen={() => setOpen(null)} />
        <Search onOpen={() => setOpen(null)} />
        <button
          type="button"
          data-testid="language-button"
          aria-label={es ? 'Idioma ES' : 'Language EN'}
          aria-expanded={open === 'lang'}
          aria-haspopup="menu"
          ref={language}
          onClick={() => setOpen(open === 'lang' ? null : 'lang')}
        >
          {es ? 'ES' : 'EN'}
        </button>
        {open === 'lang' && (
          <div role="menu" className="gg-language">
            {[false, true].map((spanish) => (
              <a
                key={String(spanish)}
                onClick={() => {
                  document.cookie =
                    'portfolio-language=' +
                    (spanish ? 'es' : 'en') +
                    '; Path=/; Max-Age=31536000; SameSite=Lax';
                }}
                role="menuitem"
                href={
                  localPath(path, spanish) +
                  window.location.search +
                  window.location.hash
                }
              >
                {spanish ? 'Spanish' : 'English'}
              </a>
            ))}
          </div>
        )}
        <button
          ref={menu}
          type="button"
          className="lg:hidden"
          aria-label={es ? 'Menú' : 'Menu'}
          aria-controls="navigation"
          aria-expanded={open === 'nav'}
          onClick={() => setOpen(open === 'nav' ? null : 'nav')}
        >
          <svg width="22" height="22" viewBox="0 0 22 22" aria-hidden>
            <path
              d={
                open === 'nav'
                  ? 'M3 3L19 19M19 3L3 19'
                  : 'M1 5H21M1 11H21M1 17H21'
              }
              stroke="currentColor"
              strokeWidth="2"
            />
          </svg>
        </button>
      </div>
      <nav
        id="navigation"
        className={open === 'nav' ? 'gg-nav expanded' : 'gg-nav'}
      >
        {[
          ['projects', es ? 'Productos' : 'Products'],
          ['photography', es ? 'Fotografía' : 'Photography'],
          ['experience', es ? 'Experiencia' : 'Experience'],
          ['publications', es ? 'Guías' : 'Guides'],
        ].map(([id, label]) => (
          <a
            key={id}
            onClick={() => setOpen(null)}
            href={localPath('/', es) + '#' + id}
          >
            {label}
          </a>
        ))}
        {link('/playground', 'QA Lab')}
        {link('/servicios', undefined, 'persona-services')}
        {link('/contact')}
        {link('/cv', es ? 'CV' : 'Resume')}
        <span className="lg:hidden">{link('/lab')}</span>
        <DarkModeButton className="!p-2.5" />
      </nav>
    </header>
  );
}
