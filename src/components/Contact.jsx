import { useState } from 'react';
import revealOnView from '../lib/revealOnView';
import { EMAIL, PHONE } from '../site';
import WhatsAppLink from './WhatsAppLink';

const keys = {
  service: import.meta.env.VITE_EMAILJS_SERVICE_ID,
  template: import.meta.env.VITE_EMAILJS_TEMPLATE_ID,
  publicKey: import.meta.env.VITE_EMAILJS_PUBLIC_KEY,
};
const needs = ['Web app', 'Business website', 'Online shop', 'Crypto website', 'Payments', 'Admin dashboard', 'Redesign', 'Not sure yet'];
const empty = { name: '', email: '', need: '', message: '' };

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
        { user_name: form.name, user_email: form.email, message: form.need ? `Needs: ${form.need}\n\n${form.message}` : form.message },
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
      <div className="wrap">
      <div className="contact-grid">
        <div>
          <h2 className="risers" ref={revealOnView}>
            {['Your vision,', 'my build. Let’s', 'bring it to life'].map((line, i) => (
              <span key={line} style={{ '--i': i }}><span>{line}</span>{' '}</span>
            ))}
          </h2>
          <p className="lead">Looking for something different? Tell me your idea, even a rough one. I usually reply within a couple of hours.</p>
          <WhatsAppLink className="button">Message me on WhatsApp</WhatsAppLink>
          <dl>
            <dt>Email</dt>
            <dd><a href={`mailto:${EMAIL}`}>{EMAIL}</a></dd>
            <dt>Phone</dt>
            <dd><a href={`tel:${PHONE.replaceAll(' ', '')}`}>{PHONE}</a></dd>
          </dl>
        </div>

        <form onSubmit={send}>
          <fieldset>
            <legend>What do you need?</legend>
            {needs.map((need) => (
              <label key={need}>
                <input type="radio" name="need" value={need} checked={form.need === need} onChange={set} />
                <span>{need}</span>
              </label>
            ))}
          </fieldset>
          <div className="pair">
            <label>Your name
              <input name="name" value={form.name} onChange={set} required autoComplete="name" />
            </label>
            <label>Your email
              <input name="email" type="email" value={form.email} onChange={set} required autoComplete="email" />
            </label>
          </div>
          <label>Tell me about it
            <textarea name="message" rows={4} placeholder="What it’s for, who will use it, and when you need it" value={form.message} onChange={set} required />
          </label>
          <button className="button" disabled={state === 'sending'}>
            {state === 'sending' ? 'Sending…' : 'Send by email'}
          </button>
          <p role="status">
            {state === 'sent' && 'Your message is on its way. I’ll reply by email.'}
            {state === 'failed' && `That didn’t send. Please use WhatsApp or email ${EMAIL}.`}
          </p>
        </form>
      </div>
      </div>
    </section>
  );
};

export default Contact;
