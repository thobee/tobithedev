import portrait from '../assets/portrait.webp';

const RIBS = 7;

/** Tobi's portrait with ribbed glass over the left side. Each rib shows a shifted, blurred slice of it. */
const GlassPortrait = () => (
  <div className="glass">
    <img src={portrait} alt="Illustrated portrait of Tobi in a tan cap" width="711" height="804" fetchPriority="high" />
    <div className="glass-ribs" aria-hidden>
      {Array.from({ length: RIBS }, (_, i) => (
        <span key={i} style={{ '--i': i, '--depth': RIBS - i }}><img src={portrait} alt="" width="711" height="804" /></span>
      ))}
    </div>
  </div>
);

export default GlassPortrait;
