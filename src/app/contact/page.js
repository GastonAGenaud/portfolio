'use client';
import { author } from '@/lib/content/portfolio';

import Interview from '@/containers/Interview';
import { record } from '@/containers/Metrics';
import SectionPage from '@/containers/SectionPage';

import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';

export default function Contact() {
  const { i18n } = useTranslation(),
    es = i18n.language === 'es';
  const [state, setState] = useState('idle');
  const [subject, setSubject] = useState('Job offer');
  const interview = subject === 'Interview';
  const [requested, setRequested] = useState(false);
  useEffect(() => {
    if (location.hash === '#interview') setSubject('Interview');
    if (location.hash === '#photography') setSubject('Photography');
  }, []);
  async function submit(e) {
    e.preventDefault();
    if (state === 'sending') return;
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form));
    setState('sending');
    try {
      const response = await fetch('/api/contactForm', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (!response.ok) throw new Error();
      setRequested(interview);
      form.reset();
      setSubject('Job offer');
      setState('sent');
      record('contact_sent');
    } catch {
      setState('error');
    }
  }
  return (
    <SectionPage path="/contact">
      <p>
        {es
          ? 'Contame qué necesitás o escribime a '
          : 'Tell me about your project or email '}
        <a className="underline" href={'mailto:' + author.email}>
          {author.email}
        </a>
        .
      </p>
      <form className="gg-form" onSubmit={submit}>
        <label>
          {es ? 'Nombre' : 'Full name'} *
          <input name="name" autoComplete="name" required maxLength={120} />
        </label>
        <label>
          Email *
          <input
            name="email"
            type="email"
            autoComplete="email"
            required
            maxLength={254}
          />
        </label>
        <label>
          {es ? 'Empresa (opcional)' : 'Company (optional)'}
          <input name="company" autoComplete="organization" maxLength={160} />
        </label>
        <label>
          {es ? 'Asunto' : 'Subject'}
          <select
            name="subject"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
          >
            <option value="Interview">{es ? 'Entrevista' : 'Interview'}</option>
            <option value="Job offer">
              {es ? 'Propuesta laboral' : 'Job offer'}
            </option>
            <option value="Project">{es ? 'Proyecto' : 'Project'}</option>
            <option value="Photography">
              {es ? 'Fotografía' : 'Photography'}
            </option>
            <option value="Other">{es ? 'Otro' : 'Other'}</option>
          </select>
        </label>
        {interview && <Interview es={es} />}
        <label className="col-span-full">
          {es ? 'Mensaje' : 'Message'} *
          <textarea name="message" rows={5} maxLength={4000} required />
        </label>
        <button
          type="submit"
          disabled={state === 'sending'}
          className="gg-primary"
        >
          {state === 'sending'
            ? es
              ? 'Enviando…'
              : 'Sending…'
            : interview
            ? es
              ? 'Pedir entrevista'
              : 'Request interview'
            : es
            ? 'Enviar mensaje'
            : "Let's Talk"}
        </button>
        <p role="status" className="col-span-full text-dark-1">
          {state === 'error'
            ? es
              ? 'No pude enviar el mensaje. Volvé a intentar o escribime por email.'
              : 'There was an error sending the message. Try again or email me.'
            : state === 'sent'
            ? requested
              ? es
                ? 'Pedido enviado. Esperá la confirmación por correo.'
                : 'Request sent. Please wait for email confirmation.'
              : es
              ? '¡Gracias! Recibí tu mensaje.'
              : 'Success! Thank you!'
            : ''}
        </p>
      </form>
    </SectionPage>
  );
}
