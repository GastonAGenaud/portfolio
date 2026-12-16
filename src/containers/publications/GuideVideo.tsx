import type { Lang, PublicationVideo } from '@/lib/content/publications/types';

import story from '../../../scripts/guide-videos/shorts/story.json';
import { useRef, useState } from 'react';

function Coupon({ es }: { es: boolean }) {
  const [answer, setAnswer] = useState<number>();
  return (
    <div className="coupon-lab">
      <p className="guide-label">{es ? 'Tu turno' : 'Your turn'}</p>
      <fieldset>
        <legend>
          {es
            ? 'La oferta cambia a «10 % a partir de $200». ¿Cuánto pagás por una compra de $200?'
            : 'The offer changes to “10% off orders of at least $200.” What do you pay for a $200 cart?'}
        </legend>
        <div className="guide-options">
          {[180, 189, 200].map((price) => (
            <button
              key={price}
              type="button"
              aria-pressed={price === answer}
              onClick={() => setAnswer(price)}
            >
              ${price}
            </button>
          ))}
        </div>
      </fieldset>
      <p role="status">
        {answer === 180
          ? es
            ? '¡Exacto! Ahora el límite está incluido. El descuento es de $20 y el total baja a $180.'
            : 'Exactly! The boundary is now included. The $20 discount brings the total to $180.'
          : answer === 189
          ? es
            ? 'Ese era el total del carrito de $210. Probá con el de $200.'
            : 'That was the total for $210. Try the $200 cart.'
          : answer === 200
          ? es
            ? 'Eso pasaba con «más de». «A partir de» incluye el límite. Probá otra vez.'
            : 'That was true for “over”. “At least” includes the boundary. Try again.'
          : null}
      </p>
    </div>
  );
}

export default function GuideVideo({
  lang,
  video,
  pilot,
}: {
  lang: Lang;
  video: PublicationVideo;
  pilot: boolean;
}) {
  const es = lang === 'es';
  const [short, setShort] = useState(pilot);
  const [playing, setPlaying] = useState(false);
  const [started, setStarted] = useState(false);
  const [error, setError] = useState(false);
  const player = useRef<HTMLVideoElement>(null);
  const file = '/publications/qa-ai/shorts/d01-' + lang;
  const source = short
    ? { src: file + '.mp4', poster: file + '.jpg', captions: file + '.vtt' }
    : video;
  const animated = es ? 'Corto animado' : 'Animated short';
  const full = es ? 'Clase completa' : 'Full lesson';
  const toggle = async () => {
    const el = player.current;
    if (!el) return;
    if (!el.paused) return el.pause();
    setStarted(true);
    el.muted = false;
    if (!el.volume) el.volume = 1;
    setError(false);
    try {
      await el.play();
    } catch {
      if (el === player.current) setError(true);
    }
  };
  return (
    <div className="guide-media">
      {pilot && (
        <div
          className="guide-options"
          role="group"
          aria-label={es ? 'Elegí el video' : 'Choose a video'}
        >
          {[true, false].map((mode) => (
            <button
              type="button"
              key={String(mode)}
              aria-pressed={short === mode}
              onClick={() => {
                if (short !== mode) {
                  player.current?.pause();
                  setError(false);
                  setStarted(false);
                  setPlaying(false);
                  setShort(mode);
                }
              }}
            >
              {mode ? animated + (es ? ' · 49 s' : ' · 51 s') : full}
            </button>
          ))}
        </div>
      )}
      <figure>
        <div className="guide-frame">
          <video
            ref={player}
            key={source.src}
            aria-label={short ? animated : full}
            controls={started}
            playsInline
            preload="none"
            poster={source.poster}
            width={1280}
            height={720}
            onPlay={() => setPlaying(true)}
            onPause={() => setPlaying(false)}
            onEnded={() => setPlaying(false)}
          >
            <source src={source.src} type="video/mp4" />
            <track
              kind="captions"
              src={source.captions}
              srcLang={lang}
              label={es ? 'Español' : 'English'}
            />
          </video>
          {!started && (
            <button
              className="guide-launch"
              type="button"
              aria-label={es ? 'Iniciar video' : 'Start video'}
              onClick={toggle}
            >
              <span aria-hidden>▶</span>
            </button>
          )}
        </div>
        <figcaption>
          <button type="button" className="gg-primary" onClick={toggle}>
            <span aria-hidden>{playing ? 'Ⅱ' : '▶'}</span>
            {playing
              ? es
                ? 'Pausar'
                : 'Pause'
              : es
              ? 'Reproducir con sonido'
              : 'Play with sound'}
          </button>
          <span>
            {es ? 'Voz sintética · Subtítulos CC' : 'Synthetic voice · CC'}
          </span>
        </figcaption>
        {error && (
          <a
            className="gg-link"
            href={source.src}
            target="_blank"
            rel="noreferrer"
          >
            {es ? 'Abrir video en otra ventana' : 'Open video directly'} ↗
          </a>
        )}
      </figure>
      {short && (
        <details>
          <summary>{es ? 'Leer la transcripción' : 'Read transcript'}</summary>
          <p>{story[lang].join(' ')}</p>
        </details>
      )}
      {pilot && <Coupon es={es} />}
    </div>
  );
}
