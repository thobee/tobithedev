import { Check } from 'lucide-react';
import { useState } from 'react';
import WhatsAppLink from './WhatsAppLink';

const groups = [
  ['What’s not working', 'Problems', ['It looks old', 'It’s hard to use on a phone', 'It’s slow', 'People visit but don’t message', 'I can’t update it myself', 'I don’t have a website yet']],
  ['What you want it to do', 'I want', ['Take payments online', 'Take bookings or orders', 'Let customers log in', 'Show up on Google', 'Give me an admin page', 'Explain what we do']],
  ['When you need it', 'When', ['As soon as possible', 'In the next few months', 'I’m only asking for now']],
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
      <div className="checklist-groups">
        {groups.map(([title, label, items]) => (
          <fieldset key={title}>
            <legend>{title}</legend>
            {items.map((item) => (
              <label key={item}>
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
