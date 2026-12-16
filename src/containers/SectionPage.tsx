'use client';
import { type Section,sections } from '@/lib/site';

import { Layout } from '@/containers';

import { useTranslation } from 'react-i18next';

export default function SectionPage({
  path,
  children,
}: {
  path: Section;
  children: React.ReactNode;
}) {
  const { i18n } = useTranslation();
  return (
    <Layout>
      <div className="gg-page">
        <h1 className="gg-title">
          {sections[path][i18n.language === 'es' ? 1 : 0]}
        </h1>
        {children}
      </div>
    </Layout>
  );
}
