const heights = [34, 52, 44, 66, 58, 82, 70, 94, 78, 100, 86, 72, 90, 64, 76, 50, 60, 38];

/** The footer's letter i, many times over, growing out of the footer as it scrolls into view. */
const Rising = () => (
  <div className="rising" aria-hidden>
    {heights.map((height, i) => (
      <span key={i} style={{ '--i': i, '--tall': height / 100 }}><i /></span>
    ))}
  </div>
);

export default Rising;
