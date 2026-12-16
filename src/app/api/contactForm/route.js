/* eslint-disable no-undef */
import { NextResponse } from 'next/server';

export async function POST(req) {
  try {
    const input = await req.json().catch(() => null);
    if (
      !input ||
      ['name', 'email', 'subject', 'message'].some(
        (key) => typeof input[key] !== 'string' || !input[key].trim()
      ) ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.email) ||
      input.message.length > 4000
    )
      return NextResponse.json({ error: 'Invalid fields' }, { status: 400 });
    const { name, email, subject, message } = input;
    const isInterview = subject === 'Interview';
    const start = new Date(input.startAt);
    if (
      isInterview &&
      (typeof input.startAt !== 'string' ||
        !Number.isFinite(start.getTime()) ||
        start.getTime() <= Date.now() ||
        !['15', '30', '45', '60'].includes(input.minutes))
    )
      return NextResponse.json({ error: 'Invalid time' }, { status: 400 });
    const parsedBody = {
      name,
      email,
      subject,
      message: isInterview
        ? [
            'Entrevista solicitada · pendiente de confirmación',
            start.toLocaleString('es-AR', {
              timeZone: 'America/Argentina/Buenos_Aires',
            }) +
              ' Buenos Aires · ' +
              input.minutes +
              ' min',
            start.toISOString(),
            message,
          ].join('\n')
        : message,
      company:
        typeof input.company === 'string' && input.company.trim()
          ? input.company.trim()
          : 'N/A',
    };
    const { CONTACT_FORM_ENDPOINT, CONTACT_FORM_API_KEY } = process.env;
    verifyEnvironmentVariables(CONTACT_FORM_ENDPOINT, CONTACT_FORM_API_KEY);

    await makeExternalRequest(
      CONTACT_FORM_ENDPOINT,
      CONTACT_FORM_API_KEY,
      parsedBody
    );

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: 'Unable to submit' }, { status: 502 });
  }
}

function verifyEnvironmentVariables(endpoint, apiKey) {
  if (!endpoint || !apiKey) {
    throw new Error('Server configuration error.');
  }
}

async function makeExternalRequest(endpoint, apiKey, parsedBody) {
  const response = await fetch(endpoint, {
    method: 'POST',
    body: JSON.stringify(parsedBody),
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
      charset: 'utf-8',
    },
  });

  if (!response.ok) {
    throw new Error('Error al procesar la solicitud.');
  }
}
