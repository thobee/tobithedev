import { Check } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

const steps = [
  ['You tell me the idea', 'Rough is fine. A WhatsApp message is enough to start.'],
  ['I send a scope and a price', 'In writing, so we both know what’s included before any work starts.'],
  ['You watch it take shape', 'You get a private link to open on your phone, and a message from me as each part is ready.'],
  ['We go live', 'On your own domain, with a walk-through of how to run it.'],
];

/** What the client has in hand at each step, in front of a product that gets clearer. */
const scenes = [
  <div key="idea" className="chat">
    <p>Good evening Tobi. I want people to buy a number and get their code on the site.</p>
    <p>They should pay by transfer.</p>
    <p className="mine">Got it. Do they need an account, or can they just buy?</p>
  </div>,
  <div key="scope" className="sheet">
    <strong>Scope</strong>
    <ul>
      {['Sign-up and wallet', 'Pay by bank transfer', 'Buy a number, see the code', 'Admin for orders and refunds'].map((line) => (
        <li key={line}><Check size={18} strokeWidth={3} />{line}</li>
      ))}
    </ul>
    <p>Price and dates agreed in writing</p>
  </div>,
  <div key="preview" className="preview">
    <img src="/projects/oyacode-phone.webp" alt="" width="780" height="1688" loading="lazy" />
    <div className="chat">
      <p className="mine">The wallet is ready. Open your link.</p>
      <p>Just paid in and it showed. Nice!</p>
    </div>
  </div>,
  <p key="live" className="live">Live on your domain</p>,
];

/** As the visitor scrolls the steps, the picture beside them comes into focus. */
const Process = () => {
  const [step, setStep] = useState(0);
  const list = useRef(null);
  useEffect(() => {
    const items = [...list.current.children];
    // On phones the picture covers the top of the screen, so the active step sits lower
    const line = window.matchMedia('(max-width: 52rem)').matches ? 70 : 55;
    const watcher = new IntersectionObserver(
      (entries) => entries.forEach((entry) => entry.isIntersecting && setStep(items.indexOf(entry.target))),
      { rootMargin: `-${line}% 0px -${100 - line}% 0px` },
    );
    items.forEach((item) => watcher.observe(item));
    return () => watcher.disconnect();
  }, []);

  return (
    <div className="process">
      <div className="focus" style={{ '--left': 3 - step }} aria-hidden>
        <img className="focus-shot" src="/projects/oyacode-home.webp" alt="" width="1600" height="1000" loading="lazy" />
        {scenes.map((scene, i) => <div key={steps[i][0]} className={i === step ? 'scene on' : 'scene'}>{scene}</div>)}
      </div>
      <ol ref={list}>
        {steps.map(([title, text], i) => (
          <li key={title} className={i === step ? 'on' : undefined}><h3>{title}</h3><p>{text}</p></li>
        ))}
      </ol>
    </div>
  );
};

export default Process;
