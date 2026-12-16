import { NextResponse } from 'next/server';

const base = 'https://api.github.com/repos/GastonAGenaud/portfolio/actions';
async function read(path: string) {
  const response = await fetch(base + path, {
    headers: { Accept: 'application/vnd.github+json' },
    next: { revalidate: 120 },
    signal: AbortSignal.timeout(5000),
  });
  if (!response.ok) throw Error('Unavailable');
  return response.json();
}
export async function GET() {
  try {
    const data = await read(
      '/workflows/qa.yml/runs?branch=develop&event=push&per_page=1'
    );
    const run = data.workflow_runs?.[0];
    if (!Number.isSafeInteger(run?.id)) throw Error();
    const summary = {
      id: run.id,
      startedAt: run.created_at,
      state: run.conclusion || run.status,
    };
    const artifacts = await read('/runs/' + run.id + '/artifacts');
    const artifact = artifacts.artifacts?.find((a: { name: string }) =>
      /^vera-\d+-\d+-\d+$/.test(a.name)
    );
    const counts = artifact
      ? artifact.name.split('-').slice(1).map(Number)
      : null;
    return NextResponse.json(
      { ...summary, counts },
      {
        headers: {
          'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=120',
        },
      }
    );
  } catch {
    return NextResponse.json(
      { state: 'unavailable' },
      { headers: { 'Cache-Control': 'public, s-maxage=60' } }
    );
  }
}
