import { Check } from 'lucide-react';
import { useState } from 'react';
import revealOnView from '../lib/revealOnView';
import WhatsAppLink from './WhatsAppLink';

const groups = [
  ['What’s not working', 'Problems', ['It looks old', 'It’s slow', 'It’s hard to use on a phone', 'People visit but don’t message', 'I can’t update it', 'I don’t have one yet']],
  ['What you want on it', 'I want', ['Payments', 'Bookings or orders', 'Customer logins', 'An admin page', 'To show up on Google']],
  ['When you need it', 'When', ['As soon as possible', 'In a few months', 'Just asking']],
];

/** Visitors tick what applies and watch the WhatsApp message write itself. */
const Checklist = () => {
  const [ticked, setTicked] = useState([]);
  const toggle = (item, only) => setTicked((all) => {
    if (all.includes(item)) return all.filter((i) => i !== item);
    return [...all.filter((i) => !only.includes(i)), item];
  });
  const lines = groups
    .map(([, label, items]) => [label, items.filter((i) => ticked.includes(i))])
    .filter(([, items]) => items.length > 0)
    .map(([label, items]) => `${label}: ${items.join(', ')}.`);
  const message = lines.length
    ? `Hi Tobi, about my website.\n${lines.join('\n')}\nCan you help?`
    : 'Hi Tobi, can you take a look at my website?';

  return (
    <div className="checklist">
      <div className="checklist-top">
        <h2>What’s wrong with your website?</h2>
        <p>Tap what fits. Your WhatsApp message writes itself, so you don’t have to explain it twice.</p>
      </div>
      <div className="checklist-groups" ref={revealOnView}>
        {groups.map(([title, label, items]) => (
          <fieldset key={title}>
            <legend>{title}</legend>
            {items.map((item, i) => (
              <label key={item} style={{ '--i': i }}>
                <input type="checkbox" checked={ticked.includes(item)} onChange={() => toggle(item, label === 'When' ? items : [])} />
                <span><Check size={18} strokeWidth={3} aria-hidden />{item}</span>
              </label>
            ))}
          </fieldset>
        ))}
      </div>
      <div className="checklist-send">
        <p className="bubble" role="status">{message}</p>
        <WhatsAppLink className="button button-light" message={message}>Send this to me on WhatsApp</WhatsAppLink>
      </div>
    </div>
  );
};

export default Checklist;
