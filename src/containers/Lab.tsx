'use client';
import { useFeaturedProjectsSection } from '@/lib/content/featured-projects';

import { LifeProjects, Newsletter } from '@/containers';

import { useState } from 'react';
import { useTranslation } from 'react-i18next';
export default function Lab() {
  const { projects } = useFeaturedProjectsSection(),
    tv = projects.find((p) => p.video);
  const { i18n } = useTranslation(),
    es = i18n.language === 'es';
  const [play, setPlay] = useState(false);
  return (
    <>
      {tv && (
        <section className="gg-intro">
          <div>
            <h2 className="gg-sub">{tv.name}</h2>
            <p>{tv.description}</p>
            <a href={tv.url} className="gg-link mt-4">
              GitHub ↗
            </a>
          </div>
          {play ? (
            <video
              controls
              autoPlay
              playsInline
              src={tv.video}
              aria-label={tv.name}
              className="w-full rounded-lg"
            />
          ) : (
            <button
              className="gg-video"
              style={{ backgroundImage: 'url(/projects/tv-preview.webp)' }}
              onClick={() => setPlay(true)}
            >
              <span className="gg-primary">
                {es ? 'Ver demostración' : 'Play demo'} ▶
              </span>
            </button>
          )}
        </section>
      )}
      <LifeProjects />
      <Newsletter />
    </>
  );
}
