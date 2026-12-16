import { type Check, checks, type Update } from '@/lib/playground';

import { toVeraStatus } from '@vera/playwright-reporter';
import { chromium } from 'playwright-core';

export const runtime = 'nodejs';
export const maxDuration = 30;
let busy = false;
let nextRun = 0;

// Only the two fixed versions of this offline demo can run in the browser.
function fixture(regression: boolean) {
  return `<!DOCTYPE html><html lang="en"><title>Tickets</title>
 <button id="add">Add ticket</button><button id="coupon">Apply discount</button><button id="reset">Clear</button>
 <output id="total">0</output>
 <script>
 let quantity=0,discount=0;
 function update(){document.querySelector('#total').value=String(quantity*(100-discount))}
 document.querySelector('#add').onclick=()=>{quantity++;update()};
 document.querySelector('#coupon').onclick=()=>{discount=${
   regression ? 5 : 10
 };update()};
 document.querySelector('#reset').onclick=()=>{quantity=discount=0;update()};
 </script></html>`;
}

async function launch() {
  if (!process.env.VERCEL) return chromium.launch({ headless: true });
  const { default: binary } = await import('@sparticuz/chromium');
  return chromium.launch({
    args: binary.args,
    executablePath: await binary.executablePath(),
    headless: true,
    timeout: 12000,
  });
}

export async function POST(req: Request) {
  if (
    req.headers.get('sec-fetch-site') !== 'same-origin' ||
    req.headers.get('content-type') !== 'application/json'
  )
    return new Response(null, { status: 403 });
  const mode = new URL(req.url).searchParams.get('mode');
  if (!['normal', 'regression'].includes(mode || ''))
    return new Response(null, { status: 400 });
  if (busy || Date.now() < nextRun)
    return new Response(null, { status: 429, headers: { 'Retry-After': '3' } });
  busy = true;
  nextRun = Date.now() + 3000;
  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    async start(controller) {
      const send = (event: Update) => {
        if (!req.signal.aborted)
          controller.enqueue(encoder.encode(JSON.stringify(event) + '\n'));
      };
      const start = Date.now();
      const regression = mode === 'regression';
      let browser;
      try {
        browser = await launch();
        const page = await browser.newPage({
          offline: true,
          serviceWorkers: 'block',
        });
        page.setDefaultTimeout(2500);
        await page.route('**/*', (route) => route.abort());
        await page.setContent(fixture(regression));
        const version = browser.version();
        send({ type: 'ready', browser: version });
        const results: Check[] = [];
        for (const { id, expected } of checks) {
          if (req.signal.aborted) break;
          const at = Date.now();
          const button = page.locator('#' + id);
          await button.click();
          if (id === 'add') await button.click();
          const actual = await page.locator('#total').innerText();
          const result = {
            id,
            expected,
            actual,
            durationMs: Date.now() - at,
            status: toVeraStatus(actual === expected ? 'passed' : 'failed'),
          };
          results.push(result);
          send({ type: 'step', result });
        }
        if (results.length === checks.length)
          send({
            type: 'report',
            report: {
              startedAt: new Date(start).toISOString(),
              durationMs: Date.now() - start,
              browser: version,
              regression,
              results,
            },
          });
      } catch {
        if (!req.signal.aborted) send({ type: 'error' });
      } finally {
        await browser?.close().catch(() => undefined);
        busy = false;
        if (!req.signal.aborted) controller.close();
      }
    },
  });
  return new Response(stream, {
    headers: {
      'Content-Type': 'application/x-ndjson',
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
    },
  });
}
