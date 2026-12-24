import { MoveHorizontal } from 'lucide-react';
import { useState } from 'react';
import portrait from '../assets/portrait.webp';

const RIBS = 16;
const Picture = (props) => <img src={portrait} alt="" width="711" height="804" {...props} />;

/** Tobi's portrait behind ribbed glass. Drag the handle to slide the glass away. */
const GlassPortrait = () => {
  const [cover, setCover] = useState(46);
  return (
    <div className="glass" style={{ '--cover': cover, '--ribs': RIBS }}>
      <Picture alt="Illustrated portrait of Tobi in a tan cap" fetchPriority="high" />
      <div className="glass-ribs" aria-hidden>
        {Array.from({ length: RIBS }, (_, i) => (
          <span key={i} style={{ '--i': i }}><span><Picture /></span></span>
        ))}
      </div>
      <span className="glass-handle" aria-hidden><MoveHorizontal size={20} /></span>
      <input type="range" min="0" max="100" value={cover} onChange={(e) => setCover(Number(e.target.value))} aria-label="Slide the glass over the portrait" />
    </div>
  );
};

export default GlassPortrait;
