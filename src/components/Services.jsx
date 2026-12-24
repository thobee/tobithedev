import { Drawer, Laptop, Phone, Relay, Vault } from '@lucasmarkes/hairline/react';
import { useState } from 'react';
import WhatsAppLink from './WhatsAppLink';

const services = [
  {
    name: 'Web app',
    Figure: Phone,
    title: 'A full web app, from sign-up to payment',
    text: 'For an idea that needs accounts, a database and money moving through it. OyaCode and HealthSeeker are this kind of build.',
    includes: ['Design and code from one person', 'Sign-up, login and user accounts', 'Payments and receipts', 'An admin to run it', 'Built for phones first'],
  },
  {
    name: 'Business website',
    Figure: Laptop,
    title: 'A website that brings people to your WhatsApp',
    text: 'For a business that needs to look right, load fast and make it easy to get in touch.',
    includes: ['Design in your brand colours', 'Wording that says what you sell', 'WhatsApp button and contact form', 'Set up for Google and link previews', 'Phone, tablet and desktop'],
  },
  {
    name: 'Redesign',
    Figure: Relay,
    title: 'A fresh version of the site you have',
    text: 'For a site that works but looks old, feels slow or no longer matches the business.',
    includes: ['A review of what’s holding it back', 'New look on every page', 'Faster loading', 'Your existing content moved over', 'Old links kept working'],
  },
  {
    name: 'Payments',
    Figure: Vault,
    title: 'Payments and wallets that add up',
    text: 'For taking bank transfer, card or crypto, with a record behind every naira.',
    includes: ['Payment company connected', 'Every payment checked before it counts', 'Protection from double credit', 'Refunds that leave a record', 'Payment history for you and your customers'],
  },
  {
    name: 'Admin dashboard',
    Figure: Drawer,
    title: 'An admin you can run yourself',
    text: 'For changing products, checking payments and managing users without calling a developer each time.',
    includes: ['Products, prices and content', 'Orders, payments and users', 'Different access for each staff member', 'Extra login code for safety', 'A walk-through of how to use it'],
  },
];

/** On wide screens a strip opens as soon as the mouse is on it. Elsewhere, and by keyboard, it opens on press. */
const Services = () => {
  const [open, setOpen] = useState(0);
  const point = (event, i) => {
    if (event.pointerType === 'mouse' && window.matchMedia('(min-width: 64.01rem)').matches) setOpen(i);
  };
  return (
    <div className="ribs">
      {services.map((service, i) => {
        const { name, Figure, title, text, includes } = service;
        return (
        <section key={name} className={i === open ? 'rib open' : 'rib'} style={{ '--i': i }} onPointerEnter={(event) => point(event, i)}>
          <h3>
            <button type="button" aria-expanded={i === open} aria-controls={`service-${i}`} onClick={() => setOpen(i)}>{name}</button>
          </h3>
          <div id={`service-${i}`} className="rib-body" hidden={i !== open}>
            <div className="rib-main">
              <div className="rib-figure"><Figure intensity={0.8} /></div>
              <h4>{title}</h4>
              <p>{text}</p>
              <WhatsAppLink message={`Hi Tobi, I'd like a price for: ${name}.`}>Ask for a price</WhatsAppLink>
            </div>
            <ul aria-label="What you get">{includes.map((item) => <li key={item}>{item}</li>)}</ul>
          </div>
        </section>
        );
      })}
    </div>
  );
};

export default Services;
