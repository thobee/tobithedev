import { MoveHorizontal } from 'lucide-react';
import { useState } from 'react';
import portrait from '../assets/portrait.webp';

const RIBS = 10;
const Picture = (props) => <img src={portrait} alt="" width="711" height="804" {...props} />;

/** Tobi's portrait behind ribbed glass. The glass follows the mouse; on a phone or keyboard it slides. */
const GlassPortrait = () => {
  const [cover, setCover] = useState(42);
  const follow = (event) => {
    if (event.pointerType !== 'mouse') return;
    const box = event.currentTarget.getBoundingClientRect();
    setCover(Math.round(((event.clientX - box.left) / box.width) * 100));
  };
  return (
    <div className="glass" style={{ '--cover': cover, '--ribs': RIBS }}>
      <Picture alt="Illustrated portrait of Tobi in a tan cap" fetchPriority="high" />
      <div className="glass-ribs" aria-hidden>
        {Array.from({ length: RIBS }, (_, i) => (
          <span key={i} style={{ '--i': i }}><span><Picture /></span></span>
        ))}
      </div>
      <span className="glass-handle" aria-hidden><MoveHorizontal size={18} /></span>
      <input type="range" min="0" max="100" value={cover} onPointerMove={follow} onChange={(e) => setCover(Number(e.target.value))} aria-label="Slide the glass over the portrait" />
    </div>
  );
};

export default GlassPortrait;
