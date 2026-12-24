import { Drawer, Laptop, Phone, Relay, Vault } from '@lucasmarkes/hairline/react';
import { useRef, useState } from 'react';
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

const Services = () => {
  const [current, setCurrent] = useState(0);
  const tabs = useRef([]);
  const { Figure, name, title, text, includes } = services[current];

  const onKeyDown = (event) => {
    const last = services.length - 1;
    const next = { ArrowRight: current === last ? 0 : current + 1, ArrowLeft: current === 0 ? last : current - 1, Home: 0, End: last }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    setCurrent(next);
    tabs.current[next].focus();
  };

  return (
    <>
      <div className="tabs" role="tablist" aria-label="Services" onKeyDown={onKeyDown}>
        {services.map((service, i) => (
          <button
            key={service.name}
            ref={(el) => { tabs.current[i] = el; }}
            type="button"
            role="tab"
            id={`service-${i}`}
            aria-controls="service-panel"
            aria-selected={i === current}
            tabIndex={i === current ? 0 : -1}
            onClick={() => setCurrent(i)}
          >
            {service.name}
          </button>
        ))}
      </div>
      <div className="offer" role="tabpanel" id="service-panel" aria-labelledby={`service-${current}`}>
        <div className="offer-main">
          <div className="offer-figure"><Figure key={name} intensity={0.7} /></div>
          <h3>{title}</h3>
          <p>{text}</p>
          <WhatsAppLink message={`Hi Tobi, I'd like a price for: ${name}.`}>Ask for a price</WhatsAppLink>
        </div>
        <div className="offer-list">
          <h4>What you get</h4>
          <ul>{includes.map((item) => <li key={item}>{item}</li>)}</ul>
        </div>
      </div>
    </>
  );
};

export default Services;
