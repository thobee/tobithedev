import revealOnView from '../lib/revealOnView';

/** A pencil sketch of a real screen that gives way to the finished thing once it is in view. */
const SketchToScreen = () => (
  <div className="sketch-phone" ref={revealOnView}>
    <img src="/projects/oyacode-phone.webp" alt="OyaCode wallet on a phone, first as a sketch, then finished" width="780" height="1688" loading="lazy" />
    <svg viewBox="0 0 390 700" preserveAspectRatio="xMidYMin slice" aria-hidden>
      <rect width="390" height="700" fill="#fffdf8" stroke="none" />
      <path d="M17 17l43-4 2 30-44 3zM71 21l92 1M71 38l60-1M281 11h90q14 18-1 39l-90-1q-13-20 1-38zM1 60l388-2M2 89l387 1M50 74l288-1" />
      <path d="M17 119h98M17 143l178-2" />
      <path d="M38 181l314-1q21 2 22 24l-1 326q-2 21-23 23l-311-1q-22-2-22-24l1-324q2-21 20-23z" />
      <path d="M45 211h18v14H45zM73 217l88 1M46 254l158-2M46 279l157 1" />
      <path d="M47 306l134-1v46l-135-1zM72 328h83M46 364l156-1v46l-157-1zM73 386l100 1M46 430l299-1-1 95-298-1zM62 454l232-1M62 491l122 1M193 476l33-1v33l-33-1z" />
      <path d="M17 578l111-1v98l-111 1zM140 577l110 1v98l-111-1zM262 578l111-1v98l-111 1z" />
      <path d="M30 600h62M30 649h64M153 600h55M153 649h12M275 600h75M275 649h46" />
    </svg>
  </div>
);

export default SketchToScreen;
