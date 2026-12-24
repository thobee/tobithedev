import { Basket, Drawer, Hub, Laptop, Phone, Relay, Vault } from '@lucasmarkes/hairline/react';
import { useEffect, useRef, useState } from 'react';
import useMedia from '../lib/useMedia';
import WhatsAppLink from './WhatsAppLink';

const services = [
  {
    name: 'Web app',
    tone: 'orange',
    Figure: Phone,
    title: 'A full web app, from sign-up to payment',
    text: 'For an idea that needs accounts, a database and money moving through it, like OyaCode.',
    includes: ['Design and code from one person', 'Sign-up, login and user accounts', 'Payments and receipts', 'An admin to run it', 'Built for phones first'],
  },
  {
    name: 'Business website',
    tone: 'cream',
    Figure: Laptop,
    title: 'A website that brings people to your WhatsApp',
    text: 'For a business that needs to look right, load fast and make it easy to get in touch.',
    includes: ['Design in your brand colours', 'Wording that says what you sell', 'WhatsApp button and contact form', 'Set up for Google search', 'Phone, tablet and desktop'],
  },
  {
    name: 'Online shop',
    tone: 'yellow',
    Figure: Basket,
    title: 'A shop that takes the order and the money',
    text: 'For anyone selling in DMs. People see the price, pick a size, pay, and you deliver.',
    includes: ['Products, sizes and stock', 'Cart and checkout', 'Bank transfer and card', 'Order alerts on your phone', 'An admin to add new items'],
  },
  {
    name: 'Crypto website',
    tone: 'ink',
    Figure: Hub,
    title: 'A crypto site people can understand',
    text: 'For a token, a community or a service that takes crypto, explained in plain words.',
    includes: ['A landing page for your project', 'Live prices on the page', 'Connect wallet button', 'Crypto payments with a record', 'Fast on a cheap phone'],
  },
  {
    name: 'Payments',
    tone: 'mint',
    Figure: Vault,
    title: 'Payments and wallets that add up',
    text: 'For taking bank transfer, card or crypto, with a record behind every naira.',
    includes: ['Payment company connected', 'Every payment checked first', 'Protection from double credit', 'Refunds that leave a record', 'A full payment history'],
  },
  {
    name: 'Admin dashboard',
    tone: 'tan',
    Figure: Drawer,
    title: 'An admin you can run yourself',
    text: 'For changing products, checking payments and managing users without calling a developer each time.',
    includes: ['Products, prices and content', 'Orders, payments and users', 'Separate access for staff', 'Extra login code for safety', 'A walk-through of how to use it'],
  },
  {
    name: 'Redesign',
    tone: 'peach',
    Figure: Relay,
    title: 'A fresh version of the site you have',
    text: 'For a site that works but looks old, feels slow or no longer matches the business.',
    includes: ['A review of what’s holding it back', 'New look on every page', 'Faster loading', 'Your existing content moved over', 'Old links kept working'],
  },
];

const RADIUS = 86;
const AROUND = 2 * Math.PI * RADIUS;

/** The service's name set in a circle around its drawing. It turns as the page scrolls. */
const Orbit = ({ service }) => {
  const { name } = service;
  const ring = `ring-${name.replace(' ', '-')}`;
  const phrase = `${name} • `;
  const times = Math.max(2, Math.round(AROUND / (phrase.length * 11)));
  return (
    <div className="orbit">
      <svg viewBox="0 0 200 200" aria-hidden>
        <path id={ring} d={`M100 ${100 - RADIUS}a${RADIUS} ${RADIUS} 0 1 1 -0.01 0`} fill="none" />
        <text><textPath href={`#${ring}`} textLength={AROUND}>{phrase.repeat(times)}</textPath></text>
      </svg>
      <service.Figure intensity={0.8} />
    </div>
  );
};

/**
 * Wide screens: the row holds still while scrolling opens one card after another; pointing at a card opens it too.
 * Smaller screens: the cards are all open and slide over each other like a deck.
 */
const Services = () => {
  const [open, setOpen] = useState(0);
  const wide = useMedia('(min-width: 72rem)');
  const track = useRef(null);

  useEffect(() => {
    if (!wide) return undefined;
    let last = -1;
    const follow = () => {
      const row = track.current.firstElementChild;
      const travelled = row.getBoundingClientRect().top - track.current.getBoundingClientRect().top;
      const part = travelled / (track.current.offsetHeight - row.offsetHeight);
      const next = Math.min(services.length - 1, Math.floor(part * services.length));
      if (next !== last) setOpen(next);
      last = next;
    };
    follow();
    window.addEventListener('scroll', follow, { passive: true });
    return () => window.removeEventListener('scroll', follow);
  }, [wide]);

  // Cards also slide under a mouse that is not moving, which must not open them
  const point = (event, i) => {
    if (wide && event.pointerType === 'mouse' && (event.movementX || event.movementY)) setOpen(i);
  };

  return (
    <div className="ribs-track" ref={track} style={{ '--count': services.length }}>
      <div className="ribs">
        {services.map((service, i) => {
          const { name, tone, title, text, includes } = service;
          return (
          <section key={name} className={`rib ${tone}${wide && i === open ? ' open' : ''}`} onPointerMove={(event) => point(event, i)}>
            <h3>
              {wide
                ? <button type="button" aria-expanded={i === open} aria-controls={`service-${i}`} onClick={() => setOpen(i)}><span>{name}</span></button>
                : name}
            </h3>
            <div id={`service-${i}`} className="rib-body" hidden={wide && i !== open}>
              <Orbit service={service} />
              <div className="rib-main">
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
    </div>
  );
};

export default Services;
