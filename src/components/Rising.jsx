const COUNT = 36;
/** Tallest in the middle, with every other one a little shorter. */
const heights = Array.from({ length: COUNT }, (_, i) => Math.round(35 + 65 * Math.sin((Math.PI * (i + 0.5)) / COUNT) - (i % 2) * 14 - (i % 3) * 5));

/** The footer's letter i, many times over, growing out of the footer as it scrolls into view. */
const Rising = () => (
  <div className="rising" aria-hidden>
    {heights.map((height, i) => (
      <span key={i} style={{ '--i': i, '--tall': height / 100 }}><i /></span>
    ))}
  </div>
);

export default Rising;
