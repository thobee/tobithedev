import { Check } from 'lucide-react';
import { useState } from 'react';
import WhatsAppLink from './WhatsAppLink';

const problems = [
  'It looks old',
  'It’s hard to use',
  'It gets visits but no messages',
  'It breaks on phones',
  'It’s slow',
  'I can’t update it myself',
  'It doesn’t show what we do now',
  'I don’t have a website yet',
];

/** Visitors tick what applies, and the WhatsApp message writes itself. */
const Checklist = () => {
  const [ticked, setTicked] = useState([]);
  const toggle = (item) => setTicked((all) => (all.includes(item) ? all.filter((i) => i !== item) : [...all, item]));
  const message = ticked.length
    ? `Hi Tobi, about my website:\n${problems.filter((p) => ticked.includes(p)).map((p) => `- ${p}`).join('\n')}\nCan you help?`
    : 'Hi Tobi, can you take a look at my website?';

  return (
    <div className="checklist">
      <div>
        <h2>What’s wrong with your website?</h2>
        <p>Tick what sounds familiar. It goes straight into your WhatsApp message, so you don’t have to explain it twice.</p>
      </div>
      <fieldset>
        <legend className="sr-only">Problems with your website</legend>
        {problems.map((item) => (
          <label key={item}>
            <input type="checkbox" checked={ticked.includes(item)} onChange={() => toggle(item)} />
            <span className="tick" aria-hidden><Check size={18} strokeWidth={3} /></span>
            {item}
          </label>
        ))}
      </fieldset>
      <div className="checklist-send">
        <p role="status">{ticked.length ? `${ticked.length} ticked` : 'Nothing ticked yet'}</p>
        <WhatsAppLink className="button button-light" message={message}>{ticked.length ? 'Send these to me' : 'Ask me to take a look'}</WhatsAppLink>
      </div>
    </div>
  );
};

export default Checklist;
