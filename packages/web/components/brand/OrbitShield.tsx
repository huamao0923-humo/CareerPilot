/** Keep the original orbit, shield and blue halo on separate layers for narrow displays. */
export function OrbitShield() {
  const outline =
    'M1509 133 Q1588 197 1706 217 C1707 420 1668 507 1505 625 C1340 506 1296 415 1300 218 Q1418 196 1509 133Z';
  return (
    <svg aria-hidden="true" className="orbit-shield" viewBox="1075 55 850 650">
      <defs>
        <radialGradient id="iceShine">
          <stop stopColor="white" stopOpacity=".85" />
          <stop offset=".45" stopColor="#9aeaff" stopOpacity=".38" />
          <stop offset="1" stopColor="white" stopOpacity="0" />
        </radialGradient>
        <clipPath id="shieldMask">
          <path d={outline} />
        </clipPath>
        {/* 遮罩沿著星芒向下收尖，讓中央縮窄時保留盾牌的外緣與反光。 */}
        <mask id="starInset" maskUnits="userSpaceOnUse" x="1350" y="130" width="315" height="500">
          <path
            d="M1508 145 Q1540 218 1640 235 V322 L1560 350 L1506 608 L1455 350 L1376 322 V235 Q1470 218 1508 145Z"
            fill="white"
            style={{ filter: 'blur(9px)' }}
          />
        </mask>
        {/* 只在星芒的橫軸延伸左右翼，向上下漸隱銜接細長的直軸。 */}
        <linearGradient id="wingFade" x1="0" y1="0" x2="0" y2="1">
          <stop stopColor="white" stopOpacity="0" />
          <stop offset=".31" stopColor="white" />
          <stop offset=".69" stopColor="white" />
          <stop offset="1" stopColor="white" stopOpacity="0" />
        </linearGradient>
        <mask id="wingInset" maskUnits="userSpaceOnUse" x="1360" y="231" width="300" height="68">
          <rect x="1360" y="231" width="300" height="68" fill="url(#wingFade)" />
        </mask>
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
        <ellipse className="orbit-trail" cx="1500" cy="382" rx="417" ry="122" pathLength="1000"
          stroke="white" strokeWidth="4" strokeLinecap="round" strokeDasharray="1 8 2 6 4 5 7 4 24 939" />
        <ellipse className="orbit-trail inner" cx="1500" cy="382" rx="380" ry="98" pathLength="1000"
          stroke="white" strokeWidth="6" strokeLinecap="round" strokeDasharray="0.1 999.9" />
        <circle cx="1140" cy="321" r="6" fill="white" stroke="#93bdff" />
        <circle cx="1790" cy="319" r="4" fill="white" />
      </g>
      <g className="crystal">
        <g clipPath="url(#shieldMask)">
          <image id="shieldFace" href="/brand/shield.webp" width="1983" height="793" />
          <g mask="url(#starInset)">
            <use href="#shieldFace" transform="translate(1508 0) scale(.85 1) translate(-1508 0)" />
            <g mask="url(#wingInset)">
              <use href="#shieldFace" transform="translate(1508 265) scale(1.02 .82) translate(-1508 -265)" />
            </g>
          </g>
          <ellipse className="ice-shine" cx="1480" cy="310" rx="180" ry="235" fill="url(#iceShine)" />
        </g>
        <path d={outline} stroke="white" fill="none" style={{ strokeWidth: 3 }} />
      </g>
      <g className="glints">
        {/* 外層固定位置和大小，旋轉只套在每顆星自身。 */}
        <g transform="translate(1810 176) scale(1.12)"><use href="#glint" /></g>
        <g transform="translate(1220 584) scale(.78)"><use href="#glint" /></g>
        <g transform="translate(1505 625) scale(.9)"><use href="#glint" /></g>
        <g transform="translate(1256 207) scale(.46)"><use href="#glint" /></g>
        <circle cx="1811" cy="335.5" r="9" fill="#fff" />
      </g>
    </svg>
  );
}
