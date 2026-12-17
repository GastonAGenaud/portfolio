import { seriesMeta } from '@/lib/content/publications/qa-ai-series/meta';
import { shortSeconds } from '@/lib/content/publications/qa-ai-series/shorts';
import type { Lang } from '@/lib/content/publications/types';

import Image from 'next/image';
import Link from 'next/link';

export default function FeaturedGuide({ lang }: { lang: Lang }) {
  const es = lang === 'es',
    first = seriesMeta[0];
  return (
    <Link
      href={(es ? '/es' : '') + '/publications/' + first.slug}
      prefetch={false}
      className="guide-feature"
    >
      <Image
        src={'/publications/qa-ai/shorts/d01-' + lang + '.jpg'}
        alt=""
        width={1280}
        height={720}
        unoptimized
      />
      <span className="guide-text">
        <span className="guide-label">
          {es ? 'Corto animado' : 'Animated short'} · {shortSeconds(1, lang)} s
        </span>
        <strong>
          {es
            ? '¿La IA aplicó bien el descuento?'
            : 'Did the AI get the discount right?'}
        </strong>
        <span>
          {es
            ? 'Probá el caso límite de un cupón y compará tu respuesta con la de la IA.'
            : 'Test the boundary of a coupon rule and compare your answer with the AI’s.'}
        </span>
        <span className="guide-action">
          {es ? 'Ver el corto y resolver el caso' : 'Watch and solve the case'}{' '}
          <span aria-hidden>→</span>
        </span>
      </span>
    </Link>
  );
}
