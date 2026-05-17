// Brand lock-up + small reusable pieces

const Logo = ({ size = 36, dark = false, sub = true, compact = false }) => (
  <div className="flex items-center gap-2.5">
    <ShieldCompass size={size} />
    <div className="leading-none">
      <div className={`font-extrabold tracking-tight ${dark ? 'text-white' : 'text-navy-950'}`}
           style={{ fontSize: compact ? 16 : 18, letterSpacing: '-0.01em' }}>
        Career Scope
      </div>
      {sub && (
        <div className={`font-tc font-medium mt-1 ${dark ? 'text-white/70' : 'text-navy-950/60'}`}
             style={{ fontSize: compact ? 10 : 11, letterSpacing: '0.18em' }}>
          職 涯 系 統
        </div>
      )}
    </div>
  </div>
);

// CTA buttons
const PrimaryBtn = ({ children, icon, glow = false, className = '' }) => (
  <button className={`group inline-flex items-center gap-2 px-6 h-12 rounded-xl bg-career text-white font-semibold
    hover:bg-career-500 transition-all ${glow ? 'shadow-glow' : 'shadow-lg shadow-career/30'} ${className}`}>
    {icon}
    <span>{children}</span>
    <span className="opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition">
      <IArrow size={16} />
    </span>
  </button>
);

const GhostBtn = ({ children, icon, dark = true, className = '' }) => (
  <button className={`inline-flex items-center gap-2 px-6 h-12 rounded-xl border-2 font-semibold transition
    ${dark ? 'border-white/80 text-white hover:bg-white hover:text-navy-950' : 'border-navy-950/15 text-navy-950 hover:bg-navy-950 hover:text-white'} ${className}`}>
    {icon}
    <span>{children}</span>
  </button>
);

// Eyebrow pill (frosted, hero)
const Eyebrow = ({ children }) => (
  <div className="inline-flex items-center gap-2 px-4 h-9 rounded-full glass-strong text-white/90 text-[13px] font-medium tracking-wide">
    <ISparkle size={14} className="text-sky2-300" />
    {children}
  </div>
);

// Section label with EN + TC
const SectionLabel = ({ kicker, title, sub, align = 'left', tone = 'light' }) => (
  <div className={`mb-8 ${align === 'center' ? 'text-center' : ''}`}>
    <div className={`flex items-center gap-2 ${align === 'center' ? 'justify-center' : ''}`}>
      <span className={`font-mono text-[11px] tracking-[0.22em] ${tone === 'light' ? 'text-career' : 'text-sky2-300'}`}>{kicker}</span>
    </div>
    <h2 className={`mt-2 font-extrabold tracking-tight ${tone === 'light' ? 'text-navy-950' : 'text-white'}`}
        style={{ fontSize: 36, letterSpacing: '-0.02em' }}>
      {title}
    </h2>
    {sub && <p className={`mt-2 ${tone === 'light' ? 'text-navy-950/60' : 'text-white/70'} text-[15px]`}>{sub}</p>}
  </div>
);

Object.assign(window, { Logo, PrimaryBtn, GhostBtn, Eyebrow, SectionLabel });
