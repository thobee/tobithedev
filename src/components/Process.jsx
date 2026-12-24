import { Bell, Check, Lock, Shirt, ShoppingBag, Watch } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

const steps = [
  ['You tell me the idea', 'Rough is fine. A WhatsApp message is enough to start.', 'Idea'],
  ['I send a scope and a price', 'In writing, so we both know what’s included before any work starts.', 'Price'],
  ['You watch it take shape', 'You get a private link to open on your phone, and a message from me as each part is ready.', 'Build'],
  ['We go live', 'On your own domain, with a walk-through of how to run it.', 'Live'],
];

const goods = [
  { name: 'Linen shirt', price: '₦14,000', Icon: Shirt, color: '#f6c3a5' },
  { name: 'Tote bag', price: '₦6,500', Icon: ShoppingBag, color: '#ffd23f' },
  { name: 'Wrist watch', price: '₦22,000', Icon: Watch, color: '#cdebc5' },
  { name: 'Plain tee', price: '₦8,000', Icon: Shirt, color: '#e6d3f5' },
];

const Shop = () => (
  <div className="shop">
    <strong>New this week</strong>
    <ul>
      {goods.map((item) => (
        <li key={item.name}><span style={{ background: item.color }}><item.Icon strokeWidth={1.5} /></span>{item.name}<b>{item.price}</b></li>
      ))}
    </ul>
  </div>
);

/** One example job, a clothes seller, told through what they have in hand at each step. */
const scenes = [
  <div key="idea" className="chat talk">
    <p>Good evening Tobi. I sell clothes on Instagram and I answer “how much?” all day.</p>
    <p>I want people to see the price, pay, and I just deliver.</p>
    <span className="typing"><i /><i /><i /></span>
    <p className="mine">Got it. A shop page, bank transfer, and an alert on your phone for each order.</p>
    <p>That’s exactly it. How do we start?</p>
  </div>,
  <div key="scope" className="sheet">
    <strong>Your online shop</strong>
    <ul>
      {['Shop page with sizes and prices', 'Pay by bank transfer', 'Alert on your phone for each order', 'Admin to add new clothes'].map((line, i) => (
        <li key={line} style={{ '--i': i }}><Check size={18} strokeWidth={3} />{line}</li>
      ))}
    </ul>
    <p>Price and dates agreed in writing</p>
  </div>,
  <div key="preview" className="preview">
    <div className="handset"><Shop /></div>
    <div className="chat">
      <p className="mine">Your shop page is ready. Open your link.</p>
      <p>I just placed a test order. It works!</p>
    </div>
  </div>,
  <div key="live" className="browser">
    <p className="address"><Lock size={14} strokeWidth={2.5} />yourshop.com</p>
    <Shop />
    <p className="ping"><Bell size={20} /><span><b>New order</b>Linen shirt, size M</span></p>
    <p className="ping"><Check size={20} strokeWidth={3} /><span><b>₦14,000 received</b>Paid by bank transfer</span></p>
  </div>,
];

/** As the visitor scrolls the steps, the stage beside them changes colour and plays the next scene. */
const Process = () => {
  const [step, setStep] = useState(0);
  const list = useRef(null);
  useEffect(() => {
    const items = [...list.current.children];
    // On phones the stage covers the top of the screen, so the active step sits lower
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
      <div className={`play play-${step}`} aria-hidden>
        {scenes.map((scene, i) => (
          <div key={steps[i][0]} className={i === step ? 'scene on' : 'scene'}>
            <span className="play-word">{steps[i][2]}</span>
            {scene}
          </div>
        ))}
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
