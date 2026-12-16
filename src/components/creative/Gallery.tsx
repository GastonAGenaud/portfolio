'use client';
import {
  creativePhotos,
  lightroomAlbumUrl,
  type PhotoSpan,
} from '@/lib/content/creative-photos';

import GalleryShowcase from '@/components/creative/GalleryShowcase';
import { useSwipe } from '@/components/creative/use-swipe';
import WaveCanvas from '@/components/creative/WaveCanvas';

import { tokens } from '@/locales/tokens';

import { Icon } from '@iconify/react';
import { AnimatePresence, motion } from 'framer-motion';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { useTranslation } from 'react-i18next';

const placeholderRatio: Record<PhotoSpan, string> = {
  tall: 'aspect-[3/4]',
  wide: 'aspect-[4/3]',
  square: 'aspect-square',
};

const Placeholder = ({ index }: { index: number }) => (
  <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-bg-secondary to-bg p-6 text-center">
    <Icon icon="tabler:camera" width="22" height="22" className="text-dark-3" />
    <span className="font-mono text-[10px] uppercase tracking-widest text-dark-3">
      Frame {String(index).padStart(2, '0')}
    </span>
  </div>
);

const collections = [
  ['All', 'Todas'],
  ['Portraits', 'Retratos'],
  ['Travel', 'Viajes'],
  ['Landscapes', 'Paisajes'],
  ['BA Cup', 'BA Cup'],
  ['Details', 'Detalles'],
];
function photoGroup(id: string) {
  if (id.startsWith('c')) return 4;
  const n = Number(id.slice(1));
  if (id.startsWith('v')) return 5;
  if (
    n < 10 ||
    (n >= 79 && n <= 94) ||
    [45, 46, 52, 53, 54, 55, 61, 63, 64].includes(n)
  )
    return 1;
  if (n <= 35 || [65, 66, 67].includes(n)) return 2;
  if ((n >= 39 && n <= 71) || n === 95) return 3;
  return 5;
}
const Gallery = () => {
  const { t, i18n } = useTranslation();
  const lang = i18n.language === 'es' ? 1 : 0;
  const [group, setGroup] = useState(0);
  const photos = useMemo(
    () =>
      creativePhotos
        .map((p) => ({
          ...p,
          alt:
            collections[photoGroup(p.id)][lang] +
            ' · ' +
            p.id.slice(1) +
            ' · Gaston Genaud',
        }))
        .filter((p) => group === 0 || photoGroup(p.id) === group),
    [group, lang]
  );
  const real = photos.filter((p) => p.src);
  const featured = useMemo(() => photos.filter((p) => p.stage), [photos]);
  const [active, setActive] = useState<number | null>(null);
  const [direction, setDirection] = useState<1 | -1>(1);
  // Portal target — the lightbox must escape the persona-transition wrapper,
  // whose blur filter would otherwise become the containing block for `fixed`.
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const close = useCallback(() => setActive(null), []);
  const go = useCallback(
    (dir: 1 | -1) => {
      setDirection(dir);
      setActive((cur) =>
        cur === null || real.length === 0
          ? cur
          : (cur + dir + real.length) % real.length
      );
    },
    [real.length]
  );

  const swipe = useSwipe(go);

  // Fetch the neighbours so the next step starts at once.
  useEffect(() => {
    if (active === null || real.length < 2) return;
    for (const dir of [1, -1]) {
      const photo = real[(active + dir + real.length) % real.length];
      if (!photo.fullVideo) new Image().src = photo.full;
    }
  }, [active, real]);

  useEffect(() => {
    if (active === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowRight') go(1);
      if (e.key === 'ArrowLeft') go(-1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [active, close, go]);

  return (
    <section id="gallery" className="py-16 sm:py-24">
      <div className="mb-10 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="font-serif text-4xl tracking-tight text-dark-1 sm:text-5xl">
            {t(tokens.creativeSectionType.galleryTitle)}
          </h2>
          <p className="mt-2 text-sm text-text">
            {t(tokens.creativeSectionType.gallerySubtitle)}
          </p>
        </div>
        <a
          href={lightroomAlbumUrl}
          target="_blank"
          rel="noreferrer"
          className="group inline-flex items-center gap-2 text-sm text-dark-2 transition-colors hover:text-accent"
        >
          <Icon icon="fa-brands:adobe" width="18" height="18" />
          {t(tokens.creativeSectionType.albumCta)}
          <Icon
            icon="tabler:arrow-up-right"
            width="16"
            height="16"
            className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
          />
        </a>
      </div>

      <div
        className="flex flex-wrap gap-3 mb-7"
        role="group"
        aria-label={lang ? 'Series de fotos' : 'Photo collections'}
      >
        {collections.map((labels, index) => (
          <button
            type="button"
            key={labels[0]}
            className="min-h-[44px] px-3 border-b border-transparent aria-pressed:border-accent aria-pressed:text-accent hover:text-accent"
            onClick={() => {
              setActive(null);
              setGroup(index);
            }}
            aria-pressed={group === index}
          >
            {labels[lang]}
          </button>
        ))}
      </div>
      {featured.length > 0 && (
        <GalleryShowcase
          key={group}
          photos={featured}
          paused={active !== null}
          onOpen={(photo) =>
            setActive(real.findIndex((r) => r.id === photo.id))
          }
        />
      )}

      <div className="gap-3 [column-fill:_balance] sm:gap-4 columns-2 md:columns-3">
        {photos.map((photo, i) => {
          const realIndex = real.findIndex((r) => r.id === photo.id);
          return (
            <motion.button
              key={photo.id}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-50px' }}
              transition={{ duration: 0.5, delay: (i % 6) * 0.05 }}
              onClick={() =>
                photo.src
                  ? setActive(realIndex)
                  : window.open(lightroomAlbumUrl, '_blank')
              }
              className={`group relative mb-3 block w-full break-inside-avoid overflow-hidden rounded-sm bg-bg-secondary sm:mb-4 ${
                photo.src
                  ? ''
                  : `${placeholderRatio[photo.span]} border border-white/[0.06]`
              }`}
            >
              {photo.gridVideo ? (
                <video
                  src={photo.gridVideo}
                  poster={photo.src}
                  width={photo.w}
                  height={photo.h}
                  aria-label={photo.alt}
                  muted
                  playsInline
                  preload="none"
                  className="h-auto w-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
              ) : photo.src ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={photo.src}
                  alt={photo.alt}
                  width={photo.w}
                  height={photo.h}
                  loading="lazy"
                  className="h-auto w-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
              ) : (
                <Placeholder index={i + 1} />
              )}
              <span className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/40 to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
            </motion.button>
          );
        })}
      </div>

      {mounted &&
        createPortal(
          <AnimatePresence>
            {active !== null && real[active] && (
              <motion.div
                className="fixed inset-0 z-[100] flex items-center justify-center bg-black/95"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={close}
                {...swipe}
              >
                {real[active].fullVideo ? (
                  <motion.video
                    key={real[active].id}
                    src={real[active].fullVideo}
                    poster={real[active].src}
                    aria-label={real[active].alt}
                    autoPlay
                    controls
                    loop
                    playsInline
                    className="max-h-[85vh] max-w-[90vw] object-contain"
                    initial={{ opacity: 0, scale: 0.98 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                    onClick={(e) => e.stopPropagation()}
                  />
                ) : (
                  // Clicks fall through to the backdrop, which closes.
                  <motion.div
                    className="pointer-events-none h-[85vh] w-[90vw]"
                    initial={{ opacity: 0, scale: 0.98 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                  >
                    <WaveCanvas
                      src={real[active].full}
                      alt={real[active].alt}
                      fit="contain"
                      direction={direction}
                      duration={600}
                      className="relative h-full w-full"
                    />
                  </motion.div>
                )}
                {/* Wide side zones change the photo; a video keeps its
                    controls free, so its zones stay narrow and stop short of
                    the corners where the native controls sit. */}
                {(
                  [
                    [-1, 'Previous', 'left-0 justify-start', 'chevron-left'],
                    [1, 'Next', 'right-0 justify-end', 'chevron-right'],
                  ] as const
                ).map(([dir, label, side, icon]) => (
                  <button
                    key={label}
                    className={`absolute flex items-center px-2 text-white/60 transition-colors hover:text-white sm:px-5 ${side} ${
                      real[active].fullVideo
                        ? 'inset-y-[30%] w-14'
                        : 'inset-y-0 w-[30%]'
                    }`}
                    onClick={(e) => {
                      e.stopPropagation();
                      go(dir);
                    }}
                    aria-label={label}
                  >
                    <Icon icon={`tabler:${icon}`} width="36" height="36" />
                  </button>
                ))}
                <button
                  className="absolute right-1 top-1 p-4 text-white/70 transition-colors hover:text-white sm:right-2 sm:top-2"
                  onClick={close}
                  aria-label="Close"
                >
                  <Icon icon="tabler:x" width="28" height="28" />
                </button>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body
        )}
    </section>
  );
};

export default Gallery;
