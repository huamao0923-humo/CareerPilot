/** Keep the original orbit, shield and blue halo on separate layers for narrow displays. */
export function OrbitShield() {
  const outline =
    'M1509 133 Q1588 197 1706 217 C1707 420 1668 507 1505 625 C1340 506 1296 415 1300 218 Q1418 196 1509 133Z';
  return (
    <svg aria-hidden="true" className="orbit-shield" viewBox="1075 55 850 650">
      <defs>
        <clipPath id="shieldMask">
          <path d={outline} />
        </clipPath>
        <linearGradient id="ring" x1="0" y1=".9" x2="1" y2=".1">
          <stop stopColor="#529aff" />
          <stop offset=".42" stopColor="#fcfeff" />
          <stop offset=".74" stopColor="#789aff" />
          <stop offset="1" stopColor="#fff" />
        </linearGradient>
        <path id="glint" d="M0 -38 Q1.8 -2 30 0 Q1.8 2 0 38 Q-1.8 2 -30 0 Q-1.8 -2 0 -38" fill="white" />
        <radialGradient id="skyFade">
          <stop offset=".43" stopColor="white" />
          <stop offset="1" stopColor="white" stopOpacity="0" />
        </radialGradient>
        <mask id="skyMask" maskUnits="userSpaceOnUse" x="200" y="0" width="1783" height="793">
          <ellipse cx="1400" cy="396.5" rx="583" ry="396.5" fill="url(#skyFade)" />
        </mask>
      </defs>
      <image className="night-sky" href="/brand/shield.webp" width="1983" height="793" mask="url(#skyMask)" />
      <g fill="none" transform="rotate(-24 1500 382)">
        <ellipse cx="1500" cy="382" rx="417" ry="122" stroke="url(#ring)" strokeWidth="2.4" />
        <ellipse cx="1500" cy="382" rx="380" ry="98" stroke="#3b73e6" opacity=".38" strokeWidth="1.2" />
        <circle cx="1140" cy="321" r="6" fill="white" stroke="#93bdff" />
        <circle cx="1790" cy="319" r="4" fill="white" />
      </g>
      <g className="crystal">
        <image href="/brand/shield.webp" width="1983" height="793" clipPath="url(#shieldMask)" />
        <path d={outline} stroke="white" fill="none" style={{ strokeWidth: 3 }} />
      </g>
      <g className="glints">
        <use href="#glint" transform="translate(1810 176) scale(1.12)" />
        <use href="#glint" transform="translate(1220 584) scale(.78)" />
        <use href="#glint" transform="translate(1505 625) scale(.9)" />
        <use href="#glint" transform="translate(1256 207) scale(.46)" />
        <circle cx="1811" cy="335.5" r="9" fill="#fff" />
      </g>
    </svg>
  );
}
