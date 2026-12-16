'use client';
import { localPath } from '@/lib/site';

import Image from 'next/image';
import { useRef, useState } from 'react';

const photos = [
  ['54', 'Retrato junto al lago', 'Lakeside portrait'],
  ['35', 'Reflejos en la ciudad', 'City reflections'],
  ['92', 'Retrato en blanco y negro', 'Black and white portrait'],
  ['46', 'Camino entre los árboles', 'Road through the forest'],
  ['33', 'Barcos en el canal', 'Boats on the canal'],
  ['78', 'Luces de neón', 'Neon lights'],
];
export default function PhotoSelection({ es }: { es: boolean }) {
  const [i, setIndex] = useState(0);
  const dialog = useRef<HTMLDialogElement>(null);
  const move = (step: number) =>
    setIndex((v) => (v + step + photos.length) % photos.length);
  const alt = es ? 1 : 2;
  return (
    <section id="photography" className="art-preview">
      <div className="section-top">
        <h2 className="gg-sub">{es ? 'Fotografía' : 'Photography'}</h2>
        <a
          className="gg-link"
          data-testid="persona-creative"
          href={localPath('/studio', es)}
        >
          {es ? 'Abrir el estudio' : 'Open the studio'} ↗
        </a>
      </div>
      <div className="contact-sheet">
        {photos.map(([n, ...titles], index) => (
          <button
            key={n}
            type="button"
            aria-haspopup="dialog"
            onClick={() => {
              setIndex(index);
              dialog.current?.showModal();
            }}
          >
            <Image
              src={'/gallery/hero/print-' + n + '.webp'}
              width={900}
              height={1125}
              alt={titles[es ? 0 : 1]}
            />
          </button>
        ))}
      </div>
      <div className="gg-row">
        <a href={localPath('/studio', es) + '#gallery'}>
          {es ? 'Ver toda la galería' : 'View the full gallery'} →
        </a>
        <a href={localPath('/contact', es) + '#photography'}>
          {es ? 'Pedir una sesión' : 'Request a photo session'} ↗
        </a>
      </div>
      <dialog
        ref={dialog}
        aria-label={es ? 'Fotografías' : 'Photographs'}
        className="print-view"
        onKeyDown={(e) => {
          if (e.key === 'ArrowRight') move(1);
          if (e.key === 'ArrowLeft') move(-1);
        }}
      >
        <div>
          <button
            type="button"
            aria-label={es ? 'Anterior' : 'Previous'}
            onClick={() => move(-1)}
          >
            ←
          </button>
          <span aria-live="polite">
            {i + 1} / {photos.length}
          </span>
          <button
            type="button"
            aria-label={es ? 'Siguiente' : 'Next'}
            onClick={() => move(1)}
          >
            →
          </button>
          <button
            type="button"
            aria-label={es ? 'Cerrar' : 'Close'}
            onClick={() => dialog.current?.close()}
          >
            ×
          </button>
        </div>
        <Image
          key={i}
          src={'/gallery/hero/print-' + photos[i][0] + '.webp'}
          width={900}
          height={1125}
          alt={photos[i][alt]}
        />
      </dialog>
    </section>
  );
}
