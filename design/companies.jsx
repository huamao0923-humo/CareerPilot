// Companies (公司檢索) page sections

// Industry → accent color map (breaks up the all-blue monotony)
const INDUSTRY_COLORS = {
  '半導體':    { bg: '#EEF2FF', fg: '#0034AF', solid: '#0034AF' },   // Career Blue
  '軟體':      { bg: '#ECFDF5', fg: '#047857', solid: '#10B981' },   // Emerald
  '科技':      { bg: '#ECFDF5', fg: '#047857', solid: '#10B981' },
  '電信':      { bg: '#FAF5FF', fg: '#7C3AED', solid: '#8B5CF6' },   // Violet
  '金融':      { bg: '#EEF2FF', fg: '#4338CA', solid: '#6366F1' },   // Indigo
  '製造':      { bg: '#F1F5F9', fg: '#334155', solid: '#475569' },   // Slate
  '食品':      { bg: '#FFF1F2', fg: '#BE123C', solid: '#F43F5E' },   // Rose
  '醫療':      { bg: '#ECFEFF', fg: '#0E7490', solid: '#06B6D4' },   // Cyan
  '物流':      { bg: '#FFF7ED', fg: '#C2410C', solid: '#F97316' },   // Orange
  '媒體':      { bg: '#FEF3C7', fg: '#92400E', solid: '#F59E0B' },   // Amber
  '零售':      { bg: '#FDF2F8', fg: '#9D174D', solid: '#EC4899' },   // Pink
  '生技':      { bg: '#F0FDF4', fg: '#15803D', solid: '#22C55E' },   // Green
};
const industryColor = (k) => INDUSTRY_COLORS[k] || { bg: '#E6F1FF', fg: '#0034AF', solid: '#0034AF' };

// Extra icons inline
const IFilter = (p) => <Icon {...p}><path d="M4 5h16M7 12h10M10 19h4"/></Icon>;
const IChevronDown = (p) => <Icon {...p}><path d="M6 9l6 6 6-6"/></Icon>;
const IX = (p) => <Icon {...p}><path d="M6 6l12 12M18 6L6 18"/></Icon>;
const IGrid = (p) => <Icon {...p}><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></Icon>;
const IList = (p) => <Icon {...p}><path d="M8 6h13M8 12h13M8 18h13"/><circle cx="4" cy="6" r="1" fill="currentColor" stroke="none"/><circle cx="4" cy="12" r="1" fill="currentColor" stroke="none"/><circle cx="4" cy="18" r="1" fill="currentColor" stroke="none"/></Icon>;
const IBookmark = (p) => <Icon {...p}><path d="M6 4h12v17l-6-4-6 4z"/></Icon>;

// ─── NAVBAR (matches homepage, with active = 公司檢索) ─────────
const Navbar = () => {
  const links = [
    { label: '最新情報', en: 'Pulse', href: 'Career Scope Landing.html#pulse' },
    { label: '公司檢索', en: 'Companies', href: '#', active: true },
    { label: '數據透視', en: 'Insights', href: '#' },
    { label: '求職策略', en: 'Strategy', href: '#' },
  ];
  return (
    <header className="sticky top-0 z-40 frost-nav border-b border-navy-950/8">
      <div className="max-w-[1320px] mx-auto h-[72px] px-8 flex items-center justify-between">
        <a href="Career Scope Landing.html"><Logo size={34} /></a>
        <nav className="flex items-center gap-1">
          {links.map(l => (
            <a key={l.label} href={l.href} className={`relative px-4 h-10 inline-flex items-center text-[14.5px] font-semibold rounded-lg
              ${l.active ? 'text-career nav-active' : 'text-navy-950/70 hover:text-navy-950'}`}>
              <span className="font-tc">{l.label}</span>
            </a>
          ))}
          <span className="mx-2 h-5 w-px bg-navy-950/10" />
          <a href="#" className="px-3 h-10 inline-flex items-center text-[13px] text-navy-950/50 hover:text-navy-950 font-medium">企業客戶</a>
        </nav>
        <div className="flex items-center gap-2">
          <button className="inline-flex items-center gap-1.5 px-4 h-10 rounded-lg text-navy-950/80 hover:bg-navy-950/5 font-semibold text-[14px]">
            <ILogIn size={15} />
            <span className="font-tc">登入</span>
          </button>
          <button className="inline-flex items-center gap-1.5 px-5 h-10 rounded-lg bg-career text-white hover:bg-career-500 font-semibold text-[14px] shadow-sm shadow-career/30">
            <span className="font-tc">免費註冊</span>
          </button>
        </div>
      </div>
    </header>
  );
};

// ─── PAGE HERO ───────────────────────────────────────────────
const PageHero = ({ activeIndustry, onIndustry }) => {
  const industries = ['全部','科技','金融','製造','醫療','媒體','零售','物流','生技'];
  return (
    <section className="relative hero-bg overflow-hidden" data-screen-label="01 Companies Hero">
      <OrbitRings tone="#67D6FF" />
      <div className="absolute -top-20 -right-20 pointer-events-none"><StarCompass size={520} opacity={0.13} /></div>
      <div className="absolute -left-40 top-32 w-[400px] h-[400px] rounded-full anim-blob"
           style={{ background: 'radial-gradient(closest-side, rgba(0,52,175,0.55), transparent 70%)', filter: 'blur(40px)' }} />
      <div className="absolute right-10 -bottom-20 w-[380px] h-[380px] rounded-full anim-blob-2"
           style={{ background: 'radial-gradient(closest-side, rgba(45,180,255,0.30), transparent 70%)', filter: 'blur(45px)' }} />

      {/* breadcrumb */}
      <div className="relative max-w-[1280px] mx-auto px-8 pt-8 flex items-center gap-2 text-white/55 text-[12.5px] font-tc">
        <a href="Career Scope Landing.html" className="hover:text-white">首頁</a>
        <IChevronDown size={12} className="-rotate-90 opacity-50" />
        <span className="text-white/85">公司檢索</span>
        <span className="ml-auto font-mono text-[11px] tracking-[0.18em] text-white/45">UPDATED · 5 min ago</span>
      </div>

      <div className="relative max-w-[1280px] mx-auto px-8 pt-10 pb-12 text-center">
        <Eyebrow><IBuilding size={13} className="text-sky2-300" /><span className="font-mono text-[11px] tracking-[0.22em] ml-1">DISCOVER & CONNECT</span></Eyebrow>
        <h1 className="font-tc font-extrabold mt-6 text-white" style={{ fontSize: 56, lineHeight: 1.1, letterSpacing: '-0.025em' }}>
          探索全台 <span className="text-gradient-hero">幸福企業</span>
        </h1>
        <p className="font-tc mt-5 mx-auto text-white/75 max-w-[640px]" style={{ fontSize: 17 }}>
          海量職缺與真實評價，助你找到心目中的理想職場。
        </p>

        {/* search */}
        <div className="mt-9 mx-auto max-w-[680px]">
          <div className="flex items-center gap-2 p-1.5 rounded-full bg-white shadow-2xl shadow-navy-950/40">
            <div className="pl-4 text-navy-950/40"><ISearch size={18} /></div>
            <input className="flex-1 h-11 bg-transparent outline-none text-navy-950 placeholder:text-navy-950/40 text-[15px] font-tc"
                   placeholder="搜尋公司名稱、產業…" defaultValue="" />
            <div className="hidden md:flex items-center gap-1.5 px-2 text-[11px] text-navy-950/40 font-mono">
              <span className="px-1.5 py-0.5 rounded border border-navy-950/15">⌘</span>
              <span className="px-1.5 py-0.5 rounded border border-navy-950/15">K</span>
            </div>
            <button className="inline-flex items-center gap-1.5 h-11 px-5 rounded-full bg-career text-white font-semibold text-[14px] hover:bg-career-500">
              <span className="font-tc">搜尋</span>
              <IArrow size={14} />
            </button>
          </div>
        </div>

        {/* industry pills */}
        <div className="mt-7 flex flex-wrap items-center justify-center gap-2.5">
          {industries.map(i => (
            <button key={i} onClick={() => onIndustry(i)}
              className={`pill px-4 h-9 rounded-full text-[13.5px] font-tc font-semibold inline-flex items-center gap-2
              ${i === activeIndustry
                ? 'bg-career text-white shadow-lg shadow-career/40'
                : 'glass text-white/85 hover:bg-white/15'}`}>
              {i === activeIndustry && <ICheck size={12} />}
              {i}
            </button>
          ))}
        </div>

        {/* stat strip */}
        <div className="mt-10 inline-flex items-center gap-8 px-6 py-3 rounded-2xl glass">
          {[
            { n: '5,247', l: '家公司' },
            { n: '23,486', l: '篩選後職缺' },
            { n: '12,438', l: '篇真實評論' },
          ].map((s, i, a) => (
            <React.Fragment key={s.l}>
              <div className="text-left">
                <div className="font-mono font-extrabold text-white tracking-tight text-[20px]">{s.n}</div>
                <div className="font-tc text-white/60 text-[11.5px] tracking-wider mt-0.5">{s.l}</div>
              </div>
              {i < a.length-1 && <div className="w-px h-7 bg-white/15" />}
            </React.Fragment>
          ))}
        </div>
      </div>

      <div className="absolute left-0 right-0 bottom-0 h-24 hero-fade pointer-events-none" />
    </section>
  );
};

// ─── SIDEBAR ─────────────────────────────────────────────────
const FilterSection = ({ title, en, children, count }) => (
  <div className="py-5 border-t border-navy-950/8 first:border-t-0">
    <div className="flex items-center justify-between mb-3">
      <div>
        <h4 className="font-tc font-extrabold text-navy-950 text-[14px]">{title}</h4>
        <div className="font-mono text-[9.5px] tracking-[0.18em] text-navy-950/35 mt-0.5">{en}</div>
      </div>
      {count != null && <span className="text-[11px] text-career font-mono">{count}</span>}
    </div>
    {children}
  </div>
);

const Checkbox = ({ checked, label, count, onClick }) => (
  <button onClick={onClick} className="w-full flex items-center gap-2.5 py-1.5 group">
    <span className={`check ${checked ? 'on' : ''} group-hover:border-career`}>
      {checked && <Icon size={11} stroke={3}><path d="M20 6L9 17l-5-5"/></Icon>}
    </span>
    <span className={`flex-1 text-left text-[13px] font-tc ${checked ? 'text-navy-950 font-semibold' : 'text-navy-950/75'}`}>{label}</span>
    {count != null && <span className="text-[11px] font-mono text-navy-950/40">{count}</span>}
  </button>
);

const Radio = ({ checked, label, count, onClick }) => (
  <button onClick={onClick} className="w-full flex items-center gap-2.5 py-1.5 group">
    <span className={`radio ${checked ? 'on' : ''} group-hover:border-career`} />
    <span className={`flex-1 text-left text-[13px] font-tc ${checked ? 'text-navy-950 font-semibold' : 'text-navy-950/75'}`}>{label}</span>
    {count != null && <span className="text-[11px] font-mono text-navy-950/40">{count}</span>}
  </button>
);

const Sidebar = ({ state, setState }) => {
  const industries = [
    { l: '科技 / 軟體', n: 1284 },
    { l: '半導體', n: 426 },
    { l: '金融 / 保險', n: 612 },
    { l: '製造業', n: 489 },
    { l: '醫療 / 生技', n: 238 },
    { l: '電信 / 媒體', n: 174 },
    { l: '零售 / 電商', n: 351 },
    { l: '物流 / 運輸', n: 142 },
  ];
  const sizes = ['新創 < 100 人', '中型 100–999 人', '大型 1,000+ 人', '跨國 10,000+ 人'];
  const benefits = ['遠端工作', '彈性工時', '不打卡', '年終 ≥ 4 個月', '股票分紅', '生育補助'];

  const toggle = (key, val) => {
    const set = new Set(state[key]);
    if (set.has(val)) set.delete(val); else set.add(val);
    setState({ ...state, [key]: Array.from(set) });
  };

  return (
    <aside className="sticky-sb bg-white rounded-2xl border border-cool/80 p-5 shadow-sm">
      <div className="flex items-center justify-between pb-3 border-b border-navy-950/8">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-mist text-career flex items-center justify-center">
            <IFilter size={15} />
          </div>
          <div>
            <h3 className="font-tc font-extrabold text-navy-950 text-[15px]">篩選條件</h3>
            <div className="font-mono text-[9.5px] tracking-[0.18em] text-navy-950/40 mt-0.5">FILTERS · 4 ACTIVE</div>
          </div>
        </div>
        <button className="text-career text-[12px] font-tc font-semibold hover:underline">清除全部</button>
      </div>

      <FilterSection title="產業別" en="INDUSTRY" count={`${state.industries.length}/${industries.length}`}>
        <div className="space-y-0">
          {industries.map(i => (
            <Checkbox key={i.l} label={i.l} count={i.n.toLocaleString()}
              checked={state.industries.includes(i.l)}
              onClick={() => toggle('industries', i.l)} />
          ))}
        </div>
        <button className="mt-2 text-[12px] text-career font-tc hover:underline">+ 更多產業</button>
      </FilterSection>

      <FilterSection title="公司規模" en="COMPANY SIZE">
        {sizes.map(s => (
          <Radio key={s} label={s} checked={state.size === s} onClick={() => setState({ ...state, size: s })} />
        ))}
      </FilterSection>

      <FilterSection title="最低評分" en="MIN. RATING">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-1">
            {Array.from({length:5}).map((_,i) => (
              <IStar key={i} size={14} className={i < Math.round(state.rating) ? 'text-amber-400' : 'text-navy-950/15'} />
            ))}
          </div>
          <span className="font-mono text-[13px] font-bold text-navy-950">{state.rating.toFixed(1)} ★</span>
        </div>
        <div className="range-track">
          <div className="range-fill" style={{ width: `${((state.rating - 1) / 4) * 100}%` }} />
          <div className="range-thumb" style={{ left: `${((state.rating - 1) / 4) * 100}%` }} />
        </div>
        <div className="flex justify-between mt-2 text-[10.5px] font-mono text-navy-950/40">
          <span>1.0</span><span>3.0</span><span>5.0</span>
        </div>
      </FilterSection>

      <FilterSection title="薪資範圍" en="SALARY (MONTHLY)">
        <div className="flex items-center gap-2">
          <div className="flex-1 px-2.5 py-1.5 rounded-lg border border-cool bg-mist/40">
            <div className="text-[9.5px] text-navy-950/45 font-mono">MIN NT$</div>
            <div className="font-mono font-bold text-navy-950 text-[13px]">45,000</div>
          </div>
          <span className="text-navy-950/30">—</span>
          <div className="flex-1 px-2.5 py-1.5 rounded-lg border border-cool bg-mist/40">
            <div className="text-[9.5px] text-navy-950/45 font-mono">MAX NT$</div>
            <div className="font-mono font-bold text-navy-950 text-[13px]">120,000</div>
          </div>
        </div>
      </FilterSection>

      <FilterSection title="工作福利" en="BENEFITS" count={`${state.benefits.length} 個`}>
        <div className="flex flex-wrap gap-1.5">
          {benefits.map(b => (
            <button key={b} onClick={() => toggle('benefits', b)}
              className={`px-2.5 h-7 rounded-full text-[11.5px] font-tc transition
              ${state.benefits.includes(b)
                ? 'bg-career text-white border border-career'
                : 'bg-white text-navy-950/70 border border-cool hover:border-career hover:text-career'}`}>
              {b}
            </button>
          ))}
        </div>
      </FilterSection>

      <button className="mt-5 w-full h-10 rounded-lg bg-career text-white font-tc font-semibold text-[13.5px] hover:bg-career-500 flex items-center justify-center gap-2">
        套用篩選 <span className="font-mono text-[11px] opacity-80">(247)</span>
      </button>
    </aside>
  );
};

// ─── COMPANY CARD ────────────────────────────────────────────
const CompanyCard = ({ c }) => (
  <article className="card-hover company-card rounded-2xl p-5">
    <div className="flex items-start gap-3">
      <div className="logo-cell" style={{ background: c.logoBg }}>{c.initials}</div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <h3 className="font-tc font-extrabold text-[18px] truncate" style={{ color: '#2055E0' }}>{c.name}</h3>
          {c.hot && <span className="px-1.5 py-0.5 rounded text-[9.5px] font-bold tracking-wider text-white bg-gradient-to-r from-rose-500 to-orange-500">HOT</span>}
        </div>
        <div className="font-mono text-[10.5px] text-navy-950/45 mt-0.5 tracking-wide">{c.en}</div>
        <div className="mt-2 flex items-center gap-2">
          <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-tc font-semibold"
                style={{ background: industryColor(c.industry).bg, color: industryColor(c.industry).fg }}>{c.industry}</span>
          <span className="font-tc text-[11.5px] text-navy-950/55 inline-flex items-center gap-1"><IUsers size={12}/>{c.size}</span>
        </div>
      </div>
      <button className="w-8 h-8 rounded-lg hover:bg-mist text-navy-950/45 hover:text-career flex items-center justify-center shrink-0" aria-label="bookmark">
        <IBookmark size={15} />
      </button>
    </div>

    {/* rating */}
    <div className="mt-4 flex items-center gap-2">
      <div className="flex items-center gap-0.5">
        {Array.from({length:5}).map((_,i) => (
          <IStar key={i} size={13} className={i < Math.round(c.rating) ? 'text-amber-400' : 'text-navy-950/15'} />
        ))}
      </div>
      <span className="font-mono font-bold text-navy-950 text-[13px]">{c.rating}</span>
      <span className="text-navy-950/50 font-tc text-[12px]">({c.reviews.toLocaleString()} 則評論)</span>
      <span className="ml-auto text-emerald-600 font-mono text-[11px] font-bold inline-flex items-center gap-0.5">
        <ITrending size={11}/>{c.trend}
      </span>
    </div>

    <div className="mt-4 h-px bg-navy-950/8" />

    {/* 3 stat bars */}
    <div className="mt-4 space-y-3">
      <Stat label="薪資滿意" en="SALARY" value={c.salary} color="#0034AF" />
      <Stat label="工作生活平衡" en="WORK-LIFE" value={c.wlb} color="#F59E0B" />
      <Stat label="成長機會" en="GROWTH" value={c.growth} color="#10B981" />
    </div>

    {/* footer */}
    <div className="mt-5 pt-4 border-t border-navy-950/8 flex items-center justify-between">
      <div>
        <div className="text-[10px] text-navy-950/45 font-tc tracking-wide">平均月薪</div>
        <div className="font-mono font-extrabold text-navy-950 text-[14.5px]">NT${c.avgSalary.toLocaleString()}</div>
      </div>
      <a href="Career Scope Company Detail.html" className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg font-tc font-semibold text-[12.5px] transition hover:opacity-90"
              style={{ background: industryColor(c.industry).bg, color: industryColor(c.industry).fg }}>
        查看詳情 <IArrow size={13} />
      </a>
    </div>
  </article>
);

const Stat = ({ label, en, value, color }) => (
  <div>
    <div className="flex items-center justify-between mb-1.5">
      <div className="flex items-center gap-2">
        <span className="font-tc text-[12.5px] text-navy-950/75 font-semibold">{label}</span>
        <span className="font-mono text-[9px] tracking-[0.16em] text-navy-950/35">{en}</span>
      </div>
      <span className="font-mono text-[12px] font-bold" style={{ color }}>{value}%</span>
    </div>
    <div className="bar"><span style={{ width: `${value}%`, background: color }} /></div>
  </div>
);

// ─── DATA ────────────────────────────────────────────────────
const COMPANIES = [
  { name: '台積電', en: 'TSMC · Taiwan Semiconductor', initials: 'TSM', logoBg: '#0034AF', industry: '半導體', size: '50,000+ 人', rating: 4.8, reviews: 2184, salary: 92, wlb: 58, growth: 88, avgSalary: 138000, trend: '+8.2%', hot: true },
  { name: '聯發科技', en: 'MediaTek', initials: 'MTK', logoBg: '#16A34A', industry: '半導體', size: '20,000+ 人', rating: 4.5, reviews: 986, salary: 86, wlb: 64, growth: 81, avgSalary: 118000, trend: '+6.1%' },
  { name: '台灣大哥大', en: 'Taiwan Mobile', initials: 'TWM', logoBg: '#7C3AED', industry: '電信', size: '8,000+ 人', rating: 4.1, reviews: 543, salary: 72, wlb: 78, growth: 65, avgSalary: 64000, trend: '+2.4%' },
  { name: '富邦金控', en: 'Fubon Financial', initials: 'FBN', logoBg: '#1D4ED8', industry: '金融', size: '15,000+ 人', rating: 3.9, reviews: 712, salary: 76, wlb: 60, growth: 68, avgSalary: 71000, trend: '+3.1%' },
  { name: '統一企業', en: 'Uni-President', initials: 'UPC', logoBg: '#DC2626', industry: '食品', size: '30,000+ 人', rating: 3.7, reviews: 489, salary: 64, wlb: 71, growth: 58, avgSalary: 55000, trend: '+1.2%' },
  { name: '鴻海精密', en: 'Hon Hai · Foxconn', initials: 'FXC', logoBg: '#0F172A', industry: '製造', size: '800,000+ 人', rating: 3.5, reviews: 1834, salary: 78, wlb: 42, growth: 70, avgSalary: 76000, trend: '+4.8%' },
  { name: 'LINE 台灣', en: 'LINE Taiwan', initials: 'LIN', logoBg: '#10B981', industry: '軟體', size: '1,000+ 人', rating: 4.6, reviews: 412, salary: 88, wlb: 82, growth: 79, avgSalary: 92000, trend: '+7.5%', hot: true },
  { name: '玉山銀行', en: 'E.SUN Bank', initials: 'ESN', logoBg: '#059669', industry: '金融', size: '6,000+ 人', rating: 4.2, reviews: 623, salary: 74, wlb: 76, growth: 72, avgSalary: 68000, trend: '+3.4%' },
  { name: '遠傳電信', en: 'Far EasTone', initials: 'FET', logoBg: '#EA580C', industry: '電信', size: '7,000+ 人', rating: 3.8, reviews: 358, salary: 70, wlb: 74, growth: 62, avgSalary: 62000, trend: '+1.8%' },
];

// ─── RESULTS BAR ─────────────────────────────────────────────
const ResultsBar = ({ view, setView }) => (
  <div className="flex items-center justify-between mb-5">
    <div>
      <h2 className="font-tc font-extrabold text-navy-950 text-[20px]">
        找到 <span className="text-career">247</span> 家公司
      </h2>
      <div className="font-mono text-[11px] tracking-[0.18em] text-navy-950/45 mt-0.5">SHOWING 1–9 · MATCHING YOUR FILTERS</div>
    </div>
    <div className="flex items-center gap-2">
      {/* active filter chips */}
      <div className="hidden lg:flex items-center gap-1.5 mr-2">
        {[
          { l: '科技 / 軟體', bg: '#ECFDF5', fg: '#047857' },
          { l: '半導體',      bg: '#EEF2FF', fg: '#0034AF' },
          { l: '評分 ≥ 3.5★',  bg: '#FEF3C7', fg: '#92400E' },
          { l: '遠端工作',     bg: '#FAF5FF', fg: '#7C3AED' },
        ].map(f => (
          <span key={f.l} className="inline-flex items-center gap-1.5 pl-2.5 pr-1.5 h-7 rounded-full text-[11.5px] font-tc font-semibold"
                style={{ background: f.bg, color: f.fg }}>
            {f.l}
            <button className="w-4 h-4 rounded-full hover:bg-black/10 inline-flex items-center justify-center"><IX size={9}/></button>
          </span>
        ))}
      </div>

      {/* sort */}
      <div className="relative">
        <button className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg bg-white border border-cool text-navy-950/80 text-[13px] font-tc font-semibold hover:border-career">
          <span className="text-navy-950/45 font-mono text-[10.5px] tracking-[0.18em]">SORT</span>
          熱門程度
          <IChevronDown size={13} />
        </button>
      </div>

      {/* view toggle */}
      <div className="inline-flex items-center p-0.5 rounded-lg bg-white border border-cool">
        <button onClick={() => setView('grid')}
          className={`h-8 w-8 rounded-md flex items-center justify-center ${view==='grid' ? 'bg-mist text-career' : 'text-navy-950/40'}`}>
          <IGrid size={14}/>
        </button>
        <button onClick={() => setView('list')}
          className={`h-8 w-8 rounded-md flex items-center justify-center ${view==='list' ? 'bg-mist text-career' : 'text-navy-950/40'}`}>
          <IList size={14}/>
        </button>
      </div>
    </div>
  </div>
);

// ─── PAGINATION ──────────────────────────────────────────────
const Pagination = () => {
  const items = [1, 2, 3, 4, '…', 28];
  return (
    <nav className="mt-10 flex items-center justify-center gap-1.5" aria-label="pagination">
      <button className="w-10 h-10 rounded-lg border border-cool bg-white text-navy-950/60 hover:border-career hover:text-career flex items-center justify-center">
        <IArrow size={14} className="rotate-180"/>
      </button>
      {items.map((p, i) => {
        if (p === '…') return <span key={i} className="w-10 h-10 inline-flex items-center justify-center text-navy-950/35">…</span>;
        const active = p === 2;
        return (
          <button key={i} className={`min-w-[40px] h-10 px-3 rounded-lg font-mono font-semibold text-[13.5px] inline-flex items-center justify-center
            ${active ? 'bg-career text-white shadow-lg shadow-career/40' : 'border border-cool bg-white text-navy-950/65 hover:border-career hover:text-career'}`}>
            {p}
          </button>
        );
      })}
      <button className="w-10 h-10 rounded-lg border border-cool bg-white text-navy-950/60 hover:border-career hover:text-career flex items-center justify-center">
        <IArrow size={14}/>
      </button>
      <span className="ml-4 font-mono text-[11.5px] text-navy-950/45 tracking-[0.18em]">PAGE 2 OF 28 · 9 PER PAGE</span>
    </nav>
  );
};

// ─── MAIN BODY ───────────────────────────────────────────────
const CompaniesBody = ({ activeIndustry }) => {
  const [filters, setFilters] = React.useState({
    industries: ['科技 / 軟體', '半導體'],
    size: '中型 100–999 人',
    rating: 3.5,
    benefits: ['遠端工作', '彈性工時'],
  });
  const [view, setView] = React.useState('grid');

  return (
    <section className="relative max-w-[1320px] mx-auto px-8 -mt-12 pb-16" data-screen-label="02 Companies Grid">
      <div className="grid grid-cols-12 gap-6">
        <div className="col-span-3">
          <Sidebar state={filters} setState={setFilters} />
          {/* mini help card — teal/cyan accent (blue-adjacent) */}
          <div className="mt-5 p-5 rounded-2xl relative overflow-hidden"
               style={{ background: 'linear-gradient(135deg, #06B6D4 0%, #0EA5E9 55%, #2DB4FF 100%)' }}>
            <div className="absolute -right-6 -top-6 opacity-25 text-white"><StarCompass size={140} color="#FFFFFF"/></div>
            <div className="relative text-white">
              <div className="inline-flex items-center gap-1.5 px-2 h-6 rounded-full bg-white/25 backdrop-blur text-[10.5px] font-tc font-bold tracking-wide">
                <ISparkle size={11}/> NEW · BETA
              </div>
              <div className="font-tc font-extrabold text-[16px] mt-2.5 leading-snug">找不到理想公司？</div>
              <p className="font-tc text-white/85 text-[12px] mt-1.5 leading-relaxed">
                建立職涯雷達，自動推送符合你條件的公司。
              </p>
              <button className="mt-3 h-8 px-3 rounded-lg bg-white text-cyan-600 font-tc font-bold text-[11.5px] hover:bg-white/90 inline-flex items-center gap-1">
                建立雷達 <IArrow size={11}/>
              </button>
            </div>
          </div>
        </div>
        <div className="col-span-9">
          <ResultsBar view={view} setView={setView}/>
          <div className="grid grid-cols-3 gap-5">
            {COMPANIES.map(c => <CompanyCard key={c.name} c={c} />)}
          </div>
          <Pagination />
        </div>
      </div>
    </section>
  );
};

Object.assign(window, { Navbar, PageHero, CompaniesBody });
