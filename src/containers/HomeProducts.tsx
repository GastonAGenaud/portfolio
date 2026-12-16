'use client';
import { VENI_PREVIEW_URL, VENI_URL } from '@/lib/config/veni';
import { harness, localPath, vera, veraApp } from '@/lib/site';

import { useReducedMotion } from 'framer-motion';
import dynamic from 'next/dynamic';
import { useCallback, useEffect, useRef, useState } from 'react';

const Player = dynamic(
  () => import('@lottiefiles/react-lottie-player').then((m) => m.Player),
  { ssr: false }
);

function Illustration({ name, play }: { name: string; play: boolean }) {
  const box = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [animation, setAnimation] =
    useState<import('lottie-web').AnimationItem>();
  const saveAnimation = useCallback(
    (item: import('lottie-web').AnimationItem) => setAnimation(item),
    []
  );
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        setVisible(entry.isIntersecting);
        if (entry.isIntersecting) setLoaded(true);
      },
      { rootMargin: '120px 0px' }
    );
    if (box.current) observer.observe(box.current);
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    if (!animation) return;
    if (play && visible) animation.play();
    else if (!animation.currentFrame) animation.goToAndStop(25, true);
    else animation.pause();
    return () => animation.pause();
  }, [animation, play, visible]);
  return (
    <div ref={box} className="product-drawing" aria-hidden="true">
      {loaded && (
        <Player
          lottieRef={saveAnimation}
          src={'/lotties/' + name + '.json'}
          loop
          autoplay={play && visible}
        />
      )}
    </div>
  );
}
export default function HomeProducts({ es }: { es: boolean }) {
  const reduced = useReducedMotion();
  const [override, setOverride] = useState<boolean>();
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  const play = override ?? (ready && !reduced);
  const products = [
    {
      title: 'Vení a Ver',
      asset: 'frontend-dark',
      text: es
        ? 'Armá una web para tu comercio. Probá un diseño con el nombre del local y recibí consultas por WhatsApp.'
        : 'Try a website design with your shop’s name and let customers contact you on WhatsApp.',
      href: VENI_PREVIEW_URL,
      cta: es ? 'Probar mi diseño' : 'Try a design',
      more: VENI_URL,
      label: es ? 'Visitar Vení a Ver' : 'Visit Vení a Ver',
    },
    {
      title: 'VERA',
      asset: 'designing-dark',
      text: es
        ? 'Reuní los resultados de Playwright y descubrí qué pruebas fallan de forma intermitente.'
        : 'Bring Playwright results together and find the tests that fail intermittently.',
      href: localPath(vera, es),
      cta: es ? 'Ver cómo funciona VERA' : 'See how VERA works',
      more: veraApp,
      label: es ? 'Iniciar sesión en VERA' : 'Sign in to VERA',
    },
    {
      title: 'QA Harness',
      asset: 'coding',
      text: es
        ? 'Dale reglas a tus agentes de IA para que investiguen los errores y pidan aprobación antes de editar código.'
        : 'Give your AI agents rules for investigating bugs and asking for approval before editing code.',
      href: harness,
      cta: es ? 'Ver en GitHub' : 'View on GitHub',
      more: harness + '/blob/main/docs/user-manual.md',
      label: es ? 'Leer el manual' : 'Read the manual',
    },
  ];
  return (
    <section className="products" id="projects">
      <div className="section-top">
        <h2 className="gg-sub">{es ? 'Mis productos' : 'My products'}</h2>
        <button type="button" onClick={() => setOverride(!play)}>
          {play
            ? es
              ? 'Ⅱ Pausar animaciones'
              : 'Ⅱ Pause animations'
            : es
            ? '▷ Animar'
            : '▷ Play animations'}
        </button>
      </div>
      <div className="product-list">
        {products.map((p) => (
          <article key={p.title}>
            <Illustration name={p.asset} play={play} />
            <h3>{p.title}</h3>
            <p>{p.text}</p>
            <a className="gg-link" href={p.href}>
              {p.cta} ↗
            </a>
            <a className="sub-action" href={p.more}>
              {p.label} ↗
            </a>
          </article>
        ))}
      </div>
      <div className="gg-row">
        <a href={localPath('/projects', es)}>
          {es ? 'Ver proyectos de ingeniería' : 'Explore engineering projects'}{' '}
          →
        </a>
        <a href={localPath('/servicios', es)}>
          {es ? 'Ver servicios y clientes' : 'View services and client work'} →
        </a>
      </div>
    </section>
  );
}
