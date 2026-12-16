'use client';
import { useState } from 'react';
export default function Interview({ es }: { es: boolean }) {
  const [time, select] = useState('');
  const zone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const date = time ? new Date(time) : null;
  return (
    <fieldset className="interview">
      <legend>{es ? 'Proponé una entrevista' : 'Request an interview'}</legend>
      <p>
        {es
          ? 'Elegí un horario en tu zona. Gaston te va a confirmar por correo antes de agendar.'
          : 'Choose a time in your time zone. Gaston will confirm by email before scheduling.'}
      </p>
      <div className="gg-form">
        <label>
          {es ? 'Fecha y hora' : 'Date and time'} · {zone} *
          <input
            type="datetime-local"
            required
            value={time}
            onChange={(e) => {
              const value = e.currentTarget.value;
              select(value);
              const parsed = new Date(value);
              e.currentTarget.setCustomValidity(
                value && parsed.getTime() <= Date.now()
                  ? es
                    ? 'Elegí un horario futuro'
                    : 'Choose a future time'
                  : ''
              );
            }}
          />
        </label>
        <label>
          {es ? 'Duración' : 'Duration'}
          <select name="minutes" defaultValue="30">
            {[15, 30, 45, 60].map((n) => (
              <option key={n} value={n}>
                {n} min
              </option>
            ))}
          </select>
        </label>
      </div>
      {date && Number.isFinite(date.getTime()) && (
        <>
          <input type="hidden" name="startAt" value={date.toISOString()} />
          <p aria-live="polite">
            Buenos Aires ·{' '}
            {date.toLocaleString(es ? 'es-AR' : 'en-US', {
              dateStyle: 'medium',
              timeStyle: 'short',
              timeZone: 'America/Argentina/Buenos_Aires',
            })}
          </p>
        </>
      )}
    </fieldset>
  );
}
