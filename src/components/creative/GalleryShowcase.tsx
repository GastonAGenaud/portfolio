'use client';
import { type CreativePhoto } from '@/lib/content/creative-photos';

import { useSwipe } from '@/components/creative/use-swipe';
import WaveCanvas from '@/components/creative/WaveCanvas';

import { tokens } from '@/locales/tokens';

import { Icon } from '@iconify/react';
import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

const INTERVAL = 6000;

const pad = (n: number) => String(n).padStart(2, '0');

type Props = {
  photos: CreativePhoto[];
  /** Autoplay stops while this is true (the lightbox is open). */
  paused?: boolean;
  onOpen: (photo: CreativePhoto) => void;
};

/**
 * Large stage above the grid: one photo at a time, each change played as a
 * ripple by WaveCanvas.
 */
const GalleryShowcase = ({ photos, paused = false, onOpen }: Props) => {
  const { t } = useTranslation();
  const [index, setIndex] = useState(0);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [hovered, setHovered] = useState(false);
  const [visible, setVisible] = useState(false);
  const stage = useRef<HTMLDivElement>(null);

  const go = (dir: 1 | -1) => {
    setDirection(dir);
    setIndex((cur) => (cur + dir + photos.length) % photos.length);
  };

  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => setVisible(entry.isIntersecting),
      { threshold: 0.35 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const swipe = useSwipe(go);

  const playing = visible && !hovered && !paused && photos.length > 1;

  useEffect(() => {
    if (!playing) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const id = window.setTimeout(() => go(1), INTERVAL);
    return () => window.clearTimeout(id);
  }, [playing, index]);

  // Warm the cache so the next ripple starts without a wait.
  useEffect(() => {
    if (!visible || photos.length < 2) return;
    const img = new Image();
    img.src = photos[(index + 1) % photos.length].stage ?? '';
  }, [visible, index, photos]);

  if (photos.length === 0) return null;
  const photo = photos[index];

  return (
    <div
      ref={stage}
      data-testid="gallery-showcase"
      className="group/stage relative mb-3 aspect-[3/2] overflow-hidden rounded-sm bg-black sm:mb-4 sm:aspect-[16/9]"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      {...swipe}
    >
      <WaveCanvas
        src={photo.stage ?? photo.full}
        alt={photo.alt}
        direction={direction}
        duration={800}
        className="absolute inset-0"
      />
      {/* The middle opens the photo; each side quarter changes it. */}
      <button
        type="button"
        onClick={() => onOpen(photo)}
        aria-label={photo.alt}
        className="absolute inset-y-0 left-1/4 right-1/4 cursor-zoom-in"
      />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-2/5 bg-gradient-to-t from-black/70 to-transparent" />

      <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-4 text-white sm:p-8">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-white/70 sm:text-xs sm:tracking-[0.3em]">
            {t(tokens.creativeSectionType.showcaseLabel)}
          </p>
          <p className="mt-1 flex items-baseline gap-2 font-serif leading-none">
            <span
              key={index}
              className="animate-[showcase-count_0.9s_ease-out] text-4xl tracking-tight sm:text-7xl"
            >
              {pad(index + 1)}
            </span>
            <span className="text-base text-white/60 sm:text-xl">
              / {pad(photos.length)}
            </span>
          </p>
        </div>
      </div>

      {(
        [
          [-1, 'Previous', 'left-0 justify-start', 'tabler:arrow-left'],
          [1, 'Next', 'right-0 justify-end', 'tabler:arrow-right'],
        ] as const
      ).map(([dir, label, side, icon]) => (
        <button
          key={label}
          type="button"
          onClick={() => go(dir)}
          aria-label={label}
          className={`group/zone absolute inset-y-0 flex w-1/4 items-center px-3 text-white sm:px-5 ${side}`}
        >
          <span className="rounded-full border border-white/30 bg-black/20 p-2 text-white/70 transition-colors group-hover/zone:border-white group-hover/zone:bg-black/40 group-hover/zone:text-white sm:p-3">
            <Icon icon={icon} width="20" height="20" />
          </span>
        </button>
      ))}

      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-white/20">
        <div
          key={`${index}-${playing}`}
          className="h-full origin-left bg-white/80"
          style={
            playing
              ? { animation: `showcase-progress ${INTERVAL}ms linear both` }
              : { transform: 'scaleX(0)' }
          }
        />
      </div>
    </div>
  );
};

export default GalleryShowcase;
