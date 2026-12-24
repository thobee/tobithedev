import { useState } from 'react';
import { EMAIL, PHONE } from '../site';
import WhatsAppLink from './WhatsAppLink';

const keys = {
  service: import.meta.env.VITE_EMAILJS_SERVICE_ID,
  template: import.meta.env.VITE_EMAILJS_TEMPLATE_ID,
  publicKey: import.meta.env.VITE_EMAILJS_PUBLIC_KEY,
};
const empty = { name: '', email: '', message: '' };

const Contact = () => {
  const [form, setForm] = useState(empty);
  const [state, setState] = useState('idle');
  const set = (event) => setForm({ ...form, [event.target.name]: event.target.value });

  const send = async (event) => {
    event.preventDefault();
    setState('sending');
    try {
      if (!keys.service || !keys.template || !keys.publicKey) throw new Error('EmailJS keys are missing');
      const { default: emailjs } = await import('@emailjs/browser');
      await emailjs.send(
        keys.service,
        keys.template,
        { user_name: form.name, user_email: form.email, message: form.message },
        { publicKey: keys.publicKey },
      );
      setForm(empty);
      setState('sent');
    } catch (error) {
      console.error('Contact form:', error);
      setState('failed');
    }
  };

  return (
    <section id="contact" className="contact">
      <div className="wrap contact-grid">
        <div>
          <h2>Tell me what you want to build</h2>
          <p className="lead">A rough idea is enough. I usually reply within a couple of hours.</p>
          <WhatsAppLink className="button button-light">Message me on WhatsApp</WhatsAppLink>
          <dl>
            <dt>Email</dt>
            <dd><a href={`mailto:${EMAIL}`}>{EMAIL}</a></dd>
            <dt>Phone</dt>
            <dd><a href={`tel:${PHONE.replaceAll(' ', '')}`}>{PHONE}</a></dd>
          </dl>
        </div>

        <form onSubmit={send}>
          <label>Your name
            <input name="name" value={form.name} onChange={set} required autoComplete="name" />
          </label>
          <label>Your email
            <input name="email" type="email" value={form.email} onChange={set} required autoComplete="email" />
          </label>
          <label>What do you need?
            <textarea name="message" rows={5} value={form.message} onChange={set} required />
          </label>
          <button className="button button-light" disabled={state === 'sending'}>
            {state === 'sending' ? 'Sending…' : 'Send by email'}
          </button>
          <p role="status">
            {state === 'sent' && 'Your message is on its way. I’ll reply by email.'}
            {state === 'failed' && `That didn’t send. Please use WhatsApp or email ${EMAIL}.`}
          </p>
        </form>
      </div>
    </section>
  );
};

export default Contact;
