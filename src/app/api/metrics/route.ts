import { sections } from '@/lib/site';

export async function POST(request: Request) {
  const empty = () => new Response(null, { status: 204 });
  if (
    request.headers.get('sec-fetch-site') !== 'same-origin' ||
    Number(request.headers.get('content-length')) > 512
  )
    return empty();
  const data = await request.json().catch(() => null);
  if (!data) return empty();
  const { event, section, device, lang, value } = data;
  if (
    ![
      'view',
      'cv',
      'whatsapp',
      'email',
      'contact_open',
      'contact_sent',
      'project',
      'CLS',
      'LCP',
      'INP',
    ].includes(event) ||
    ![...Object.keys(sections), 'other', 'guide'].includes(section) ||
    !['mobile', 'desktop'].includes(device) ||
    !['en', 'es'].includes(lang)
  )
    return empty();
  // Only allow aggregate dimensions, never URLs, identifiers or form contents.
  // eslint-disable-next-line no-console
  console.info(
    'portfolio_metric',
    JSON.stringify({
      event,
      section,
      device,
      lang,
      value: Number.isFinite(value) ? value : undefined,
    })
  );
  return empty();
}
