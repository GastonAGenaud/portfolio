'use client';
import { sections } from '@/lib/site';

import { useReportWebVitals } from 'next/web-vitals';
import { useEffect } from 'react';

export function record(event: string, value?: number) {
  if (navigator.doNotTrack === '1' || navigator.webdriver) return;
  const path = location.pathname.replace(/^\/es(?=\/|$)/, '') || '/';
  const section = Object.hasOwn(sections, path)
    ? path
    : path.startsWith('/publications/')
    ? 'guide'
    : 'other';
  const body = JSON.stringify({
    event,
    section,
    lang: document.documentElement.lang,
    device: window.innerWidth < 768 ? 'mobile' : 'desktop',
    value,
  });
  navigator.sendBeacon?.('/api/metrics', body);
}
function report(metric: { name: string; value: number }) {
  if (['CLS', 'LCP', 'INP'].includes(metric.name))
    record(metric.name, Number(metric.value.toFixed(3)));
}
export default function Metrics() {
  useReportWebVitals(report);
  useEffect(() => {
    const legacy: Record<string, string> = {
      '#life-projects': '/lab#life-projects',
      '#newsletter': '/lab#newsletter',
      '#courses': '/lab#courses',
    };
    const destination = legacy[location.hash];
    if (destination && ['/', '/es'].includes(location.pathname)) {
      location.replace(
        (location.pathname === '/es' ? '/es' : '') + destination
      );
      return;
    }
    record('view');
    const click = (e: MouseEvent) => {
      const link = (e.target as Element)?.closest?.('a');
      if (!link) return;
      if (link.pathname.endsWith('.pdf')) record('cv');
      else if (link.hostname === 'wa.me') record('whatsapp');
      else if (link.protocol === 'mailto:') record('email');
      else if (link.pathname.endsWith('/contact')) record('contact_open');
      else if (link.closest('#projects') || link.hostname === 'github.com')
        record('project');
    };
    document.addEventListener('click', click);
    return () => document.removeEventListener('click', click);
  }, []);
  return null;
}
