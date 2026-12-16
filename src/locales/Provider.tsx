'use client';
import { en } from './translations/en';
import { es } from './translations/es';
import { createInstance } from 'i18next';
import { useMemo } from 'react';
import { I18nextProvider } from 'react-i18next';

export default function Provider({
  lang,
  children,
}: {
  lang: string;
  children: React.ReactNode;
}) {
  const i18n = useMemo(() => {
    const instance = createInstance();
    void instance.init({
      resources: { en: { translation: en }, es: { translation: es } },
      lng: lang,
      fallbackLng: 'en',
      initImmediate: false,
      interpolation: { escapeValue: false },
    });
    return instance;
  }, [lang]);
  return <I18nextProvider i18n={i18n}>{children}</I18nextProvider>;
}
