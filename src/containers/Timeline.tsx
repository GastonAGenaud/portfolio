'use client';
import { useExperienceSection } from '@/lib/content/experience';

import { useState } from 'react';
import { useTranslation } from 'react-i18next';

export default function Timeline() {
  const { experiences } = useExperienceSection();
  const es = useTranslation().i18n.language === 'es';
  const [current, setCurrent] = useState(0);
  const [reverse, setReverse] = useState(false);
  const periods = experiences.map((job, id) => ({ ...job, id }));
  const job = periods[current];
  return (
    <div className="career">
      <div>
        <button
          className="career-order"
          type="button"
          onClick={() => setReverse((v) => !v)}
        >
          {reverse
            ? es
              ? 'Desde el inicio ↑'
              : 'Oldest first ↑'
            : es
            ? 'Más reciente ↓'
            : 'Newest first ↓'}
        </button>
        <ol>
          {(reverse ? periods.slice().reverse() : periods).map((p) => (
            <li key={p.id}>
              <button
                type="button"
                aria-controls="career-detail"
                aria-pressed={current === p.id}
                onClick={() => setCurrent(p.id)}
              >
                <span>{String(p.started)}</span>
                {p.company}
              </button>
            </li>
          ))}
        </ol>
      </div>
      <article id="career-detail" aria-live="polite">
        <div key={current} className="career-body">
          <p className="gg-kicker">
            {String(job.started)} — {String(job.upto)}
          </p>
          <h3>
            {job.role} ·{' '}
            {job.companyUrl ? (
              <a href={job.companyUrl}>{job.company} ↗</a>
            ) : (
              job.company
            )}
          </h3>
          <ul>
            {job.tasks.map((task) => (
              <li key={task}>{task}</li>
            ))}
          </ul>
        </div>
      </article>
    </div>
  );
}
