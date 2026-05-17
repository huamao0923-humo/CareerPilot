// Lucide-style stroke icons rendered inline (avoid external deps)
const Icon = ({ d, size = 18, stroke = 2, className = '', children, viewBox = '0 0 24 24' }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox={viewBox}
       fill="none" stroke="currentColor" strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round"
       className={className} aria-hidden="true">
    {children || <path d={d} />}
  </svg>
);

const ISparkle = (p) => <Icon {...p}><path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="M19 17l.7 1.8L21.5 19.5l-1.8.7L19 22l-.7-1.8L16.5 19.5l1.8-.7z"/></Icon>;
const ITrending = (p) => <Icon {...p}><path d="M3 17l6-6 4 4 7-7"/><path d="M14 8h6v6"/></Icon>;
const INews = (p) => <Icon {...p}><rect x="3" y="4" width="14" height="16" rx="2"/><path d="M17 8h4v10a2 2 0 0 1-2 2H7"/><path d="M7 8h6M7 12h6M7 16h4"/></Icon>;
const IBuilding = (p) => <Icon {...p}><rect x="4" y="3" width="16" height="18" rx="1.5"/><path d="M8 7h2M14 7h2M8 11h2M14 11h2M8 15h2M14 15h2"/><path d="M10 21v-3h4v3"/></Icon>;
const ISearch = (p) => <Icon {...p}><circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/></Icon>;
const IArrow = (p) => <Icon {...p}><path d="M5 12h14"/><path d="M13 6l6 6-6 6"/></Icon>;
const IFlame = (p) => <Icon {...p}><path d="M12 22c4 0 7-3 7-7 0-3-2-5-2-8 0 0-3 1-4 4-1-2-3-3-3-3s-3 2-3 6c0 0-2 1-2 4 0 4 3 4 7 4z"/></Icon>;
const IBolt = (p) => <Icon {...p}><path d="M13 2L4 14h7l-1 8 9-12h-7z"/></Icon>;
const IShield = (p) => <Icon {...p}><path d="M12 2l8 3v6c0 5-3.5 9-8 11-4.5-2-8-6-8-11V5z"/></Icon>;
const IUsers = (p) => <Icon {...p}><circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.5-3 3.2-5 6.5-5s6 2 6.5 5"/><circle cx="17" cy="9" r="2.8"/><path d="M15.5 20c.2-2.4 1.8-4.2 4.5-4.5"/></Icon>;
const ICompass = (p) => <Icon {...p}><circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-1.8 5.2-5.2 1.8 1.8-5.2z"/></Icon>;
const ILogIn = (p) => <Icon {...p}><path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"/><path d="M10 17l5-5-5-5"/><path d="M15 12H3"/></Icon>;
const ICheck = (p) => <Icon {...p}><path d="M20 6L9 17l-5-5"/></Icon>;
const IGlobe = (p) => <Icon {...p}><circle cx="12" cy="12" r="9"/><path d="M3 12h18"/><path d="M12 3c3 3.5 3 14 0 18"/><path d="M12 3c-3 3.5-3 14 0 18"/></Icon>;
const IMessage = (p) => <Icon {...p}><path d="M21 12a8 8 0 0 1-12.5 6.6L3 20l1.4-5.5A8 8 0 1 1 21 12z"/></Icon>;
const IMapPin = (p) => <Icon {...p}><path d="M12 22s7-6.5 7-12a7 7 0 0 0-14 0c0 5.5 7 12 7 12z"/><circle cx="12" cy="10" r="2.5"/></Icon>;
const ICoin = (p) => <Icon {...p}><circle cx="12" cy="12" r="9"/><path d="M12 7v10"/><path d="M9.5 9.5h4a1.8 1.8 0 0 1 0 3.5h-3a1.8 1.8 0 0 0 0 3.5h4"/></Icon>;
const IClock = (p) => <Icon {...p}><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></Icon>;
const IRocket = (p) => <Icon {...p}><path d="M14 14l-4-4-6 8 8-2 2 2 8-6-4-4z"/><path d="M14 6l4 4"/></Icon>;
const IBriefcase = (p) => <Icon {...p}><rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2"/><path d="M3 13h18"/></Icon>;
const IStar = (p) => <Icon {...p}><path d="M12 3l2.6 5.6 6.4.7-4.8 4.3 1.4 6.4L12 17l-5.6 3 1.4-6.4L3 9.3l6.4-.7z"/></Icon>;
const IAlertCircle = (p) => <Icon {...p}><circle cx="12" cy="12" r="9"/><path d="M12 7v6"/><circle cx="12" cy="16" r=".8" fill="currentColor"/></Icon>;
const IPlus = (p) => <Icon {...p}><path d="M12 5v14"/><path d="M5 12h14"/></Icon>;
const ICalendar = (p) => <Icon {...p}><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/></Icon>;
const ITarget = (p) => <Icon {...p}><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5" fill="currentColor"/></Icon>;
const IBookmark = (p) => <Icon {...p}><path d="M6 4h12v17l-6-4-6 4z"/></Icon>;

// Custom shield-with-compass logo (the brand mark)
const ShieldCompass = ({ size = 36, gradient = true }) => {
  const id = React.useId();
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <defs>
        <linearGradient id={`shield-${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#03286B" />
          <stop offset="55%" stopColor="#0034AF" />
          <stop offset="100%" stopColor="#2DB4FF" />
        </linearGradient>
        <linearGradient id={`star-${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="100%" stopColor="#67D6FF" />
        </linearGradient>
      </defs>
      <path d="M32 4 L56 12 V30 C56 44 46 54 32 60 C18 54 8 44 8 30 V12 Z"
            fill={gradient ? `url(#shield-${id})` : '#03286B'} />
      <path d="M32 4 L56 12 V30 C56 44 46 54 32 60 C18 54 8 44 8 30 V12 Z"
            fill="none" stroke="rgba(255,255,255,0.18)" strokeWidth="0.8" />
      {/* Star compass */}
      <path d="M32 14 L34.6 30 L48 32 L34.6 34 L32 50 L29.4 34 L16 32 L29.4 30 Z"
            fill={`url(#star-${id})`} opacity="0.96"/>
      <circle cx="32" cy="32" r="2.2" fill="#FFFFFF" />
    </svg>
  );
};

// 4-point star (compass radial) — large decorative
const StarCompass = ({ size = 600, opacity = 0.18, color = '#67D6FF' }) => (
  <svg width={size} height={size} viewBox="0 0 200 200" aria-hidden="true" style={{ opacity }}>
    <defs>
      <radialGradient id="sc-fade" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor={color} stopOpacity="0.9" />
        <stop offset="60%" stopColor={color} stopOpacity="0.05" />
        <stop offset="100%" stopColor={color} stopOpacity="0" />
      </radialGradient>
    </defs>
    <circle cx="100" cy="100" r="100" fill="url(#sc-fade)" />
    <path d="M100 10 L106 92 L190 100 L106 108 L100 190 L94 108 L10 100 L94 92 Z"
          fill="none" stroke={color} strokeWidth="0.6" opacity="0.7" />
    <path d="M100 30 L104 96 L170 100 L104 104 L100 170 L96 104 L30 100 L96 96 Z"
          fill={color} opacity="0.35" />
    <circle cx="100" cy="100" r="3" fill={color} />
  </svg>
);

// Orbit rings group — uses concentric ellipses tilted
const OrbitRings = ({ tone = '#67D6FF' }) => (
  <svg viewBox="0 0 1200 700" preserveAspectRatio="none" className="absolute inset-0 w-full h-full" aria-hidden="true">
    <defs>
      <linearGradient id="orbit-line" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stopColor={tone} stopOpacity="0" />
        <stop offset="40%" stopColor={tone} stopOpacity="0.35" />
        <stop offset="60%" stopColor={tone} stopOpacity="0.35" />
        <stop offset="100%" stopColor={tone} stopOpacity="0" />
      </linearGradient>
    </defs>
    <g transform="translate(600 380) rotate(-15)">
      <ellipse cx="0" cy="0" rx="540" ry="180" fill="none" stroke="url(#orbit-line)" strokeWidth="1" />
      <ellipse cx="0" cy="0" rx="420" ry="140" fill="none" stroke="url(#orbit-line)" strokeWidth="1" opacity="0.8" />
      <ellipse cx="0" cy="0" rx="300" ry="100" fill="none" stroke="url(#orbit-line)" strokeWidth="1" opacity="0.6" />
      {/* glowing dots on rings */}
      <g>
        <circle cx="540" cy="0" r="4" fill={tone}>
          <animate attributeName="opacity" values="1;0.4;1" dur="3s" repeatCount="indefinite" />
        </circle>
        <circle cx="-420" cy="0" r="3" fill={tone} opacity="0.85" />
        <circle cx="0" cy="-100" r="3.5" fill={tone}>
          <animate attributeName="opacity" values="0.4;1;0.4" dur="4s" repeatCount="indefinite" />
        </circle>
        <circle cx="-300" cy="40" r="2.5" fill={tone} opacity="0.7" />
        <circle cx="280" cy="60" r="3" fill="#FFFFFF" opacity="0.9">
          <animate attributeName="opacity" values="0.9;0.3;0.9" dur="2.4s" repeatCount="indefinite" />
        </circle>
      </g>
    </g>
  </svg>
);

Object.assign(window, {
  Icon, ISparkle, ITrending, INews, IBuilding, ISearch, IArrow, IFlame, IBolt, IShield,
  IUsers, ICompass, ILogIn, ICheck, IGlobe, IMessage, IMapPin, ICoin, IClock, IRocket,
  IBriefcase, IStar, IAlertCircle, IPlus, ICalendar, ITarget, IBookmark,
  ShieldCompass, StarCompass, OrbitRings,
});
