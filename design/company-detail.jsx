// Company Detail page (TSMC example)

// Extra icons
const IPenLine = (p) => <Icon {...p}><path d="M12 20h9"/><path d="M16.5 3.5l4 4L7 21H3v-4z"/></Icon>;
const IShare = (p) => <Icon {...p}><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.6 10.5l6.8-4M8.6 13.5l6.8 4"/></Icon>;
const IChartRadar = (p) => <Icon {...p}><circle cx="12" cy="12" r="9"/><path d="M12 3v18M3 12h18M5.6 5.6l12.8 12.8M18.4 5.6L5.6 18.4"/></Icon>;
const IThumbsUp = (p) => <Icon {...p}><path d="M7 22V11M2 13v7a2 2 0 0 0 2 2h13.5a2 2 0 0 0 2-1.4l2.3-8a2 2 0 0 0-2-2.6H14L15 5a3 3 0 0 0-3-3l-5 9z"/></Icon>;
const IThumbsDown = (p) => <Icon {...p}><path d="M17 2v11M22 11V4a2 2 0 0 0-2-2H6.5a2 2 0 0 0-2 1.4L2.2 11.4A2 2 0 0 0 4.2 14H10L9 19a3 3 0 0 0 3 3l5-9z"/></Icon>;
const IExternal = (p) => <Icon {...p}><path d="M9 5h10v10"/><path d="M19 5L9 15"/><path d="M14 19H5V10"/></Icon>;
const IChevronDown = (p) => <Icon {...p}><path d="M6 9l6 6 6-6"/></Icon>;
const IFactory = (p) => <Icon {...p}><path d="M3 21V10l6 4V10l6 4V7l6 14z"/><path d="M9 21v-5M15 21v-5"/></Icon>;
const ICalendar2 = (p) => <Icon {...p}><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/></Icon>;
const IPin = (p) => <Icon {...p}><path d="M12 22s7-6.5 7-12a7 7 0 0 0-14 0c0 5.5 7 12 7 12z"/><circle cx="12" cy="10" r="2.5"/></Icon>;
const ITag = (p) => <Icon {...p}><path d="M3 12V3h9l9 9-9 9z"/><circle cx="7.5" cy="7.5" r="1.5"/></Icon>;
const IHeart = (p) => <Icon {...p}><path d="M12 21s-7-4.5-9.5-9C.7 8.5 3 4 7 4c2 0 3.5 1 5 3 1.5-2 3-3 5-3 4 0 6.3 4.5 4.5 8-2.5 4.5-9.5 9-9.5 9z"/></Icon>;

// ─── NAVBAR ─────────────────────────────────────────────────
const Navbar = () => {
  const links = [
    { label: '最新情報', href: 'Career Scope Landing.html' },
    { label: '公司檢索', href: 'Career Scope Companies.html', active: true },
    { label: '數據透視', href: '#' },
    { label: '求職策略', href: '#' },
  ];
  return (
    <header className="sticky top-0 z-50 frost-nav border-b border-navy-950/8">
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
            <ILogIn size={15} /><span className="font-tc">登入</span>
          </button>
          <button className="inline-flex items-center gap-1.5 px-5 h-10 rounded-lg bg-career text-white hover:bg-career-500 font-semibold text-[14px] shadow-sm shadow-career/30">
            <span className="font-tc">免費註冊</span>
          </button>
        </div>
      </div>
    </header>
  );
};

// ─── COMPANY HEADER BANNER ──────────────────────────────────
const CompanyHeader = ({ c }) => (
  <section className="relative hero-bg overflow-hidden" data-screen-label="01 Company Header">
    <OrbitRings tone="#67D6FF" />
    <div className="absolute -top-20 -right-20 pointer-events-none"><StarCompass size={520} opacity={0.14} /></div>
    <div className="absolute -left-40 top-20 w-[420px] h-[420px] rounded-full pointer-events-none"
         style={{ background: 'radial-gradient(closest-side, rgba(0,52,175,0.55), transparent 70%)', filter: 'blur(40px)' }} />

    <div className="relative max-w-[1320px] mx-auto px-8 pt-8 pb-12">
      {/* breadcrumb */}
      <div className="flex items-center gap-2 text-white/55 text-[12.5px] font-tc">
        <a href="Career Scope Landing.html" className="hover:text-white">首頁</a>
        <IChevronDown size={12} className="-rotate-90 opacity-50" />
        <a href="Career Scope Companies.html" className="hover:text-white">公司檢索</a>
        <IChevronDown size={12} className="-rotate-90 opacity-50" />
        <a href="#" className="hover:text-white">半導體</a>
        <IChevronDown size={12} className="-rotate-90 opacity-50" />
        <span className="text-white/90">{c.name}</span>
        <span className="ml-auto font-mono text-[11px] tracking-[0.18em] text-white/45">PROFILE ID · TW-2330</span>
      </div>

      {/* main row */}
      <div className="mt-7 flex items-start gap-7">
        <div className="big-logo">{c.initials}</div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2.5 flex-wrap">
            <h1 className="font-tc font-extrabold text-white" style={{ fontSize: 44, lineHeight: 1.1, letterSpacing: '-0.02em' }}>
              {c.name}
            </h1>
            <span className="inline-flex items-center gap-1 px-2.5 h-7 rounded-md bg-emerald-400/15 text-emerald-300 text-[11.5px] font-mono font-bold border border-emerald-300/30">
              <ICheck size={12}/> 已驗證
            </span>
            <span className="inline-flex items-center gap-1 px-2.5 h-7 rounded-md bg-amber-400/15 text-amber-200 text-[11.5px] font-tc font-bold border border-amber-300/30">
              <IStar size={11}/> 編輯精選
            </span>
            <span className="inline-flex items-center gap-1 px-2.5 h-7 rounded-md bg-rose-400/15 text-rose-200 text-[11.5px] font-tc font-bold border border-rose-300/30">
              熱搜 #1
            </span>
          </div>
          <div className="font-mono text-white/65 mt-2 text-[14px] tracking-wide">{c.en}</div>

          {/* meta row */}
          <div className="mt-5 flex items-center flex-wrap gap-2.5">
            <span className="inline-flex items-center gap-1.5 px-3 h-8 rounded-full bg-white text-navy-950 text-[12.5px] font-tc font-semibold shadow-sm">
              <IFactory size={13} className="text-career"/> {c.industry}
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 h-8 rounded-full bg-white text-navy-950 text-[12.5px] font-tc shadow-sm">
              <ICalendar2 size={13} className="text-career"/> 成立 {c.founded}
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 h-8 rounded-full bg-white text-navy-950 text-[12.5px] font-tc shadow-sm">
              <IUsers size={13} className="text-career"/> {c.employees}
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 h-8 rounded-full bg-white text-navy-950 text-[12.5px] font-tc shadow-sm">
              <IPin size={13} className="text-career"/> {c.location}
            </span>
            <a href="#" className="inline-flex items-center gap-1.5 px-3 h-8 rounded-full bg-white text-navy-950 text-[12.5px] font-tc shadow-sm hover:bg-mist">
              <IGlobe size={13} className="text-career"/> {c.website}
              <IExternal size={11} className="text-navy-950/45 -ml-0.5"/>
            </a>
          </div>

          {/* rating */}
          <div className="mt-5 flex items-center gap-5">
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-0.5">
                {Array.from({length:5}).map((_,i) => (
                  <IStar key={i} size={18} className={i < Math.round(c.rating) ? 'text-amber-300' : 'text-white/25'} />
                ))}
              </div>
              <span className="text-white font-extrabold text-[24px] font-mono ml-1">{c.rating}</span>
              <span className="font-tc text-white/65 text-[13.5px]">/ 5.0</span>
            </div>
            <span className="w-px h-7 bg-white/20" />
            <div className="font-tc text-white/75 text-[13.5px]">
              <span className="font-mono font-bold text-white">{c.reviews.toLocaleString()}</span> 則真實評論
            </div>
            <span className="w-px h-7 bg-white/20" />
            <div className="font-tc text-white/75 text-[13.5px] inline-flex items-center gap-1.5">
              <ITrending size={14} className="text-emerald-300"/>
              <span className="font-mono font-bold text-emerald-300">+8.2%</span>
              <span>近期成長</span>
            </div>
            <span className="w-px h-7 bg-white/20" />
            <div className="font-tc text-white/75 text-[13.5px] inline-flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-400 anim-pulse-dot" />
              {c.openings} 個進行中職缺
            </div>
          </div>
        </div>

        {/* right CTAs */}
        <div className="flex flex-col gap-2.5 shrink-0">
          <button className="inline-flex items-center gap-2 px-5 h-11 rounded-xl bg-career text-white font-tc font-semibold text-[14px] hover:bg-career-500 shadow-glow">
            <IPenLine size={15}/> 撰寫評價
          </button>
          <div className="flex items-center gap-2">
            <button className="inline-flex items-center gap-1.5 px-4 h-11 rounded-xl border-2 border-white/70 text-white font-tc font-semibold text-[13.5px] hover:bg-white hover:text-navy-950 flex-1">
              <IShare size={14}/> 分享
            </button>
            <button className="w-11 h-11 rounded-xl border-2 border-white/70 text-white hover:bg-white hover:text-rose-500 flex items-center justify-center" aria-label="favorite">
              <IHeart size={16}/>
            </button>
          </div>
          <a href="#" className="text-center mt-1 text-[12px] font-tc text-white/70 hover:text-white inline-flex items-center justify-center gap-1">
            <IExternal size={11}/> 前往官方網站
          </a>
        </div>
      </div>
    </div>

    {/* fade */}
    <div className="absolute left-0 right-0 bottom-0 h-16 hero-fade pointer-events-none" />
  </section>
);

// ─── TAB NAV (sticky) ────────────────────────────────────────
const TabNav = ({ active, onTab }) => {
  const tabs = [
    { id: 'overview', label: '概覽', en: 'Overview', count: null },
    { id: 'salary', label: '薪資資訊', en: 'Salary', count: 386 },
    { id: 'interview', label: '面試心得', en: 'Interviews', count: 142 },
    { id: 'reviews', label: '職場評價', en: 'Reviews', count: 1284 },
    { id: 'jobs', label: '開放職缺', en: 'Open Roles', count: 124 },
  ];
  return (
    <div className="sticky top-[72px] z-40 bg-white/85 backdrop-blur border-b border-navy-950/8">
      <div className="max-w-[1320px] mx-auto px-8 flex items-center gap-1">
        {tabs.map(t => (
          <button key={t.id} onClick={() => onTab(t.id)}
            className={`relative px-5 h-14 inline-flex items-center gap-2 text-[14.5px] font-semibold font-tc
              ${active === t.id ? 'text-career tab-active' : 'text-navy-950/55 hover:text-navy-950'}`}>
            {t.label}
            {t.count != null && (
              <span className={`px-1.5 py-0.5 rounded text-[10.5px] font-mono ${active === t.id ? 'bg-mist text-career' : 'bg-navy-950/5 text-navy-950/45'}`}>
                {t.count.toLocaleString()}
              </span>
            )}
          </button>
        ))}
        <span className="ml-auto inline-flex items-center gap-2 text-[12px] text-navy-950/55 font-tc">
          <span className="font-mono text-[10.5px] tracking-[0.18em] text-navy-950/40">LAST UPDATED</span>
          5 分鐘前
        </span>
      </div>
    </div>
  );
};

// ─── RADAR CHART ─────────────────────────────────────────────
// Score bands (used by chart + side list):
//   high  ≥ 90  → emerald
//   mid   75-89 → amber
//   low   < 75  → rose
const scoreBand = (v) => v >= 90
  ? { name: 'high', color: '#10B981', light: '#D1FAE5', deep: '#047857', label: '優秀' }
  : v >= 75
  ? { name: 'mid',  color: '#F59E0B', light: '#FEF3C7', deep: '#B45309', label: '良好' }
  : { name: 'low',  color: '#F43F5E', light: '#FFE4E6', deep: '#BE123C', label: '需改善' };

const Radar = ({ data }) => {
  const cx = 220, cy = 220, R = 165;
  const N = data.length;
  const angle = (i) => -Math.PI / 2 + (i * 2 * Math.PI) / N;
  const point = (i, r) => ({
    x: cx + Math.cos(angle(i)) * r,
    y: cy + Math.sin(angle(i)) * r,
  });
  const polygon = (vals) => vals.map((v, i) => {
    const p = point(i, R * (v / 100));
    return `${p.x},${p.y}`;
  }).join(' ');

  return (
    <svg viewBox="0 0 440 440" className="w-full h-auto" aria-hidden="true">
      <defs>
        {/* warm sunset palette — violet → fuchsia → amber, distinct from page blue */}
        <radialGradient id="radar-fill" cx="50%" cy="50%" r="50%">
          <stop offset="0%"  stopColor="#A78BFA" stopOpacity="0.55"/>
          <stop offset="55%" stopColor="#8B5CF6" stopOpacity="0.42"/>
          <stop offset="100%" stopColor="#6D28D9" stopOpacity="0.18"/>
        </radialGradient>
        <linearGradient id="radar-stroke" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#C084FC"/>
          <stop offset="100%" stopColor="#7C3AED"/>
        </linearGradient>
      </defs>

      {/* threshold rings: low / mid / high banding shown subtly */}
      {[
        { pct: 0.75, color: 'rgba(244,63,94,0.35)' },   // low threshold = 75
        { pct: 0.90, color: 'rgba(245,158,11,0.40)' },  // mid threshold = 90
      ].map((t, idx) => {
        const pts = Array.from({length: N}, (_, i) => {
          const p = point(i, R * t.pct);
          return `${p.x},${p.y}`;
        }).join(' ');
        return (
          <polygon key={idx} points={pts} fill="none"
                   stroke={t.color} strokeWidth="1"
                   strokeDasharray="4 4"/>
        );
      })}

      {/* grid rings (hexagonal) */}
      {[0.25, 0.5, 0.75, 1].map((pct, idx) => {
        const pts = Array.from({length: N}, (_, i) => {
          const p = point(i, R * pct);
          return `${p.x},${p.y}`;
        }).join(' ');
        return (
          <polygon key={pct} points={pts} fill="none"
                   stroke="rgba(3,40,107,0.08)"
                   strokeWidth={idx === 3 ? 1.2 : 0.7} />
        );
      })}
      {/* axes */}
      {data.map((_, i) => {
        const p = point(i, R);
        return <line key={i} x1={cx} y1={cy} x2={p.x} y2={p.y}
                     stroke="rgba(3,40,107,0.10)" strokeWidth="0.8" />;
      })}

      {/* data polygon (violet system) */}
      <polygon points={polygon(data.map(d => d.value))}
               fill="url(#radar-fill)" stroke="url(#radar-stroke)" strokeWidth="2.5"
               strokeLinejoin="round" />

      {/* data points colored by score band */}
      {data.map((d, i) => {
        const p = point(i, R * (d.value / 100));
        const band = scoreBand(d.value);
        return (
          <g key={i}>
            <circle cx={p.x} cy={p.y} r="9" fill={band.color} opacity="0.25" />
            <circle cx={p.x} cy={p.y} r="6" fill={band.color} />
            <circle cx={p.x} cy={p.y} r="2.4" fill="#FFFFFF" />
          </g>
        );
      })}

      {/* labels */}
      {data.map((d, i) => {
        const p = point(i, R + 36);
        const band = scoreBand(d.value);
        return (
          <g key={`l-${i}`} transform={`translate(${p.x} ${p.y})`}>
            <text textAnchor="middle" dominantBaseline="middle"
                  fontFamily="'Noto Sans TC', sans-serif" fontSize="14" fontWeight="700" fill="#0A1A3A">
              {d.label}
            </text>
            <text y="19" textAnchor="middle" dominantBaseline="middle"
                  fontFamily="'JetBrains Mono', monospace" fontSize="13" fontWeight="800" fill={band.color}>
              {d.value}
            </text>
          </g>
        );
      })}
    </svg>
  );
};

// ─── DONUT/RING PROGRESS ─────────────────────────────────────
const RingStat = ({ value, color, size = 88, stroke = 8, label }) => {
  const r = (size - stroke) / 2;
  const C = 2 * Math.PI * r;
  const offset = C * (1 - value / 100);
  return (
    <div className="relative inline-flex" style={{ width: size, height: size }}>
      <svg width={size} height={size}>
        <circle cx={size/2} cy={size/2} r={r} fill="none" stroke="rgba(3,40,107,0.08)" strokeWidth={stroke}/>
        <circle cx={size/2} cy={size/2} r={r} fill="none" stroke={color} strokeWidth={stroke}
                strokeLinecap="round" strokeDasharray={C} strokeDashoffset={offset}
                transform={`rotate(-90 ${size/2} ${size/2})`}/>
      </svg>
      <div className="absolute inset-0 flex items-center justify-center font-mono font-extrabold text-navy-950 text-[19px]">
        {value}<span className="text-[12px] text-navy-950/45">%</span>
      </div>
    </div>
  );
};

// ─── DATA ───────────────────────────────────────────────────
const COMPANY = {
  name: '台積電',
  en: 'Taiwan Semiconductor Manufacturing Co., Ltd.',
  initials: 'TSMC',
  industry: '半導體',
  founded: '1987',
  employees: '50,000+ 人',
  location: '新竹科學園區',
  website: 'tsmc.com',
  rating: 4.8,
  reviews: 1284,
  openings: 386,
};

const RADAR_DATA = [
  { label: '薪資福利', en: 'COMP', value: 92 },
  { label: '工作環境', en: 'ENV', value: 88 },
  { label: '成長機會', en: 'GROWTH', value: 95 },
  { label: '工作生活平衡', en: 'WLB', value: 75 },
  { label: '管理品質', en: 'MGMT', value: 85 },
  { label: '公司前景', en: 'OUTLOOK', value: 96 },
];

const REVIEWS = [
  {
    role: '軟體工程師', dept: 'R&D · 高雄廠', date: '2024 年 12 月',
    status: '在職員工', statusColor: 'emerald', tenure: '3.2 年', rating: 4.9,
    headline: '半導體業界天花板，待遇符合預期',
    pros: '分紅 + 股票價值穩定，工程師等級 41 起跳，年薪輕鬆破 200 萬。內部技術資源豐富，半年一輪訓練，每個 site 都有 mentor 制度。HR 反應快、福委會活動多。',
    cons: '輪班與待命壓力大，緊急 fab issue 半夜被 call 是常態。內部競爭激烈，要爭取 promotion 需要主動。',
    metrics: { 薪資: 95, 環境: 88, 成長: 96, WLB: 70 },
    helpful: 248,
  },
  {
    role: '製程整合工程師', dept: 'Operations · 竹科 12 廠', date: '2024 年 11 月',
    status: '在職員工', statusColor: 'emerald', tenure: '1.5 年', rating: 4.5,
    headline: '新人成長最快的地方，但要扛得住強度',
    pros: '訓練體系完整，前 6 個月有 buddy + rotation。可接觸到全球最先進製程，履歷加分強。員工餐廳便宜好吃，宿舍價格友善。',
    cons: '加班是常態，月加班 40-60 小時很普遍。SOP 流程繁瑣，跨部門協作有時很慢。',
    metrics: { 薪資: 88, 環境: 82, 成長: 95, WLB: 60 },
    helpful: 156,
  },
  {
    role: '設備工程師', dept: 'Equipment · 中科', date: '2024 年 10 月',
    status: '前員工', statusColor: 'amber', tenure: '4.8 年（已離職）', rating: 4.2,
    headline: '薪資沒話說，但工作型態需要評估',
    pros: '薪水真的高，分紅實在。學到的東西業界沒對手。離職時履歷被搶著要。同事素質高，討論技術問題很有收穫。',
    cons: '輪班 + on-call 對家庭時間影響大，最後選擇轉去 IC 設計公司。',
    metrics: { 薪資: 96, 環境: 78, 成長: 88, WLB: 45 },
    helpful: 312,
  },
];

const RELATED = [
  { name: '聯發科技', en: 'MediaTek', initials: 'MTK', bg: '#16A34A', rating: 4.5, industry: '半導體' },
  { name: '日月光投控', en: 'ASE Holding', initials: 'ASE', bg: '#7C3AED', rating: 3.8, industry: '半導體' },
  { name: '矽統科技', en: 'SiS', initials: 'SIS', bg: '#0EA5E9', rating: 3.6, industry: '半導體' },
  { name: '聯電', en: 'UMC', initials: 'UMC', bg: '#DC2626', rating: 3.9, industry: '半導體' },
];

// ─── OVERVIEW BODY ───────────────────────────────────────────
const OverviewBody = () => (
  <section className="relative max-w-[1320px] mx-auto px-8 py-10" data-screen-label="02 Overview">
    <div className="grid grid-cols-12 gap-7">
      {/* MAIN */}
      <div className="col-span-8 space-y-7">
        {/* Radar */}
        <div className="clean-card p-7">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-mist text-career flex items-center justify-center">
                <IChartRadar size={18}/>
              </div>
              <div>
                <div className="font-mono text-[10.5px] tracking-[0.22em] text-career">WORKPLACE · 雷達分析</div>
                <h2 className="font-tc font-extrabold text-navy-950 text-[22px] mt-0.5">職場評分雷達</h2>
              </div>
            </div>
            <div className="flex items-center gap-2 text-[11.5px]">
              <button className="px-3 h-8 rounded-lg bg-career text-white font-tc font-semibold inline-flex items-center gap-1">
                台積電 <IChevronDown size={12}/>
              </button>
              <span className="font-tc text-navy-950/45">vs.</span>
              <button className="px-3 h-8 rounded-lg bg-white border border-cool text-navy-950/65 font-tc font-semibold inline-flex items-center gap-1">
                半導體業 平均 <IChevronDown size={12}/>
              </button>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-12 gap-6 items-center">
            <div className="col-span-7">
              <Radar data={RADAR_DATA} />
            </div>
            <div className="col-span-5 space-y-2.5">
              {RADAR_DATA.map(d => {
                const band = scoreBand(d.value);
                return (
                  <div key={d.label}>
                    <div className="flex items-center justify-between mb-1">
                      <div className="flex items-center gap-2">
                        <span className="w-1.5 h-3 rounded-sm" style={{ background: band.color }}/>
                        <span className="font-tc text-[13px] text-navy-950/85 font-semibold">{d.label}</span>
                        <span className="font-mono text-[9.5px] tracking-[0.16em] text-navy-950/35">{d.en}</span>
                      </div>
                      <div className="flex items-baseline gap-1.5">
                        <span className="font-mono font-extrabold text-[16px]" style={{ color: band.color }}>{d.value}</span>
                        <span className="font-tc text-[10px] px-1.5 py-0.5 rounded-full"
                              style={{ background: band.light, color: band.deep }}>{band.label}</span>
                      </div>
                    </div>
                    <div className="bar"><span style={{ width: `${d.value}%`, background: band.color }} /></div>
                    <div className="text-[10px] font-mono text-navy-950/35 mt-1 tracking-wide">
                      行業均值 <span className="text-navy-950/55">{Math.max(60, d.value - 10)}</span> · <span className="text-emerald-600">+{Math.max(2, d.value - 78)}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* footer — score-band legend */}
          <div className="mt-6 pt-5 border-t border-navy-950/8 flex items-center justify-between text-[12px] text-navy-950/55 font-tc">
            <div className="flex items-center gap-4">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-sm" style={{ background: '#10B981' }}/>
                優秀 <span className="font-mono text-navy-950/45">≥ 90</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-sm" style={{ background: '#F59E0B' }}/>
                良好 <span className="font-mono text-navy-950/45">75–89</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-sm" style={{ background: '#F43F5E' }}/>
                需改善 <span className="font-mono text-navy-950/45">&lt; 75</span>
              </span>
            </div>
            <span className="font-mono text-[11px] tracking-[0.18em] text-navy-950/40">SAMPLE · 1,284 篇評論</span>
          </div>
        </div>

        {/* Stat row */}
        <div className="grid grid-cols-3 gap-5">
          <article className="clean-card p-5">
            <div className="flex items-center justify-between">
              <div className="font-mono text-[10.5px] tracking-[0.22em] text-career">AVG. MONTHLY SALARY</div>
              <span className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-600 text-[10.5px] font-bold font-mono inline-flex items-center gap-0.5">
                <ITrending size={10}/>+8.2%
              </span>
            </div>
            <div className="mt-2 font-mono font-extrabold text-career" style={{fontSize: 32, letterSpacing:'-0.02em'}}>NT$125,000</div>
            <div className="font-tc text-navy-950/55 text-[12.5px] mt-1">平均月薪 · 經 1,284 筆通報</div>
            {/* mini histogram */}
            <div className="mt-3 flex items-end gap-1 h-10">
              {[35, 52, 68, 82, 95, 88, 72, 58, 42, 28].map((h,i) => (
                <div key={i} className="flex-1 rounded-t-sm" style={{ height: `${h}%`, background: i===4 ? '#0034AF' : 'rgba(0,52,175,0.18)' }} />
              ))}
            </div>
            <div className="flex justify-between mt-1 text-[10px] font-mono text-navy-950/35">
              <span>60K</span><span>125K</span><span>250K+</span>
            </div>
          </article>

          <article className="clean-card p-5">
            <div className="flex items-center justify-between">
              <div>
                <div className="font-mono text-[10.5px] tracking-[0.22em] text-emerald-600">RECOMMEND RATE</div>
                <div className="mt-2 font-mono font-extrabold text-navy-950" style={{fontSize: 32, letterSpacing:'-0.02em'}}>94<span className="text-[18px] text-navy-950/45">%</span></div>
                <div className="font-tc text-navy-950/55 text-[12.5px] mt-1">員工願意推薦給朋友</div>
              </div>
              <RingStat value={94} color="#10B981" size={88}/>
            </div>
            <div className="mt-4 flex items-center gap-2 text-[11.5px] font-tc">
              <span className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-600 font-bold">業界 Top 3%</span>
              <span className="text-navy-950/45">vs. 業均 71%</span>
            </div>
          </article>

          <article className="clean-card p-5">
            <div className="flex items-center justify-between">
              <div>
                <div className="font-mono text-[10.5px] tracking-[0.22em] text-amber-600">OFFER RATE · 面試</div>
                <div className="mt-2 font-mono font-extrabold text-navy-950" style={{fontSize: 32, letterSpacing:'-0.02em'}}>32<span className="text-[18px] text-navy-950/45">%</span></div>
                <div className="font-tc text-navy-950/55 text-[12.5px] mt-1">面試錄取率 · 競爭激烈</div>
              </div>
              <RingStat value={32} color="#F59E0B" size={88}/>
            </div>
            <div className="mt-4 flex items-center gap-2 text-[11.5px] font-tc">
              <span className="px-2 py-0.5 rounded bg-amber-50 text-amber-700 font-bold">難度 4.1 / 5</span>
              <span className="text-navy-950/45">平均 3 輪面試</span>
            </div>
          </article>
        </div>

        {/* Reviews */}
        <div>
          <div className="flex items-end justify-between mb-5">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-mist text-career flex items-center justify-center">
                <IMessage size={17}/>
              </div>
              <div>
                <div className="font-mono text-[10.5px] tracking-[0.22em] text-career">RECENT REVIEWS · 近期評價</div>
                <h2 className="font-tc font-extrabold text-navy-950 text-[22px] mt-0.5">員工怎麼說</h2>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {['全部 1,284','在職','已離職','實習生'].map((t,i) => (
                <button key={t} className={`px-3 h-8 rounded-lg text-[12px] font-tc font-semibold
                  ${i===0 ? 'bg-navy-950 text-white' : 'bg-white border border-cool text-navy-950/65 hover:border-career hover:text-career'}`}>{t}</button>
              ))}
            </div>
          </div>
          <div className="space-y-4">
            {REVIEWS.map((r, i) => <ReviewCard key={i} r={r} />)}
          </div>
          <button className="mt-5 w-full h-11 rounded-xl border border-cool bg-white text-career font-tc font-semibold text-[14px] hover:bg-mist inline-flex items-center justify-center gap-2">
            查看全部 1,284 則評論 <IArrow size={14}/>
          </button>
        </div>
      </div>

      {/* SIDEBAR */}
      <aside className="col-span-4 space-y-5">
        <QuickFacts />
        <SalaryTeaser />
        <RelatedCompanies />
        <CompareCard />
      </aside>
    </div>
  </section>
);

// ─── REVIEW CARD ─────────────────────────────────────────────
const ReviewCard = ({ r }) => {
  const statusBg = r.statusColor === 'emerald'
    ? { bg: '#ECFDF5', fg: '#047857', dot: '#10B981' }
    : { bg: '#FEF3C7', fg: '#92400E', dot: '#F59E0B' };
  return (
    <article className="glass-card rounded-2xl p-6">
      <div className="flex items-start gap-4">
        <div className="w-11 h-11 rounded-full bg-gradient-to-br from-career to-sky2-400 text-white flex items-center justify-center font-extrabold text-[15px]">
          {r.role.slice(0,1)}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-tc font-extrabold text-navy-950 text-[14px]">匿名 · {r.role}</span>
            <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10.5px] font-tc font-bold"
                  style={{ background: statusBg.bg, color: statusBg.fg }}>
              <span className="w-1.5 h-1.5 rounded-full" style={{ background: statusBg.dot }}/>
              {r.status}
            </span>
            <span className="font-tc text-[11.5px] text-navy-950/50">{r.tenure}</span>
          </div>
          <div className="font-mono text-[10.5px] text-navy-950/45 mt-0.5 tracking-wide">{r.dept} · {r.date}</div>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="flex items-center gap-0.5">
            {Array.from({length:5}).map((_,i) => <IStar key={i} size={12} className={i < Math.round(r.rating) ? 'text-amber-400' : 'text-navy-950/15'}/>)}
          </div>
          <span className="font-mono font-extrabold text-navy-950 text-[13px]">{r.rating}</span>
        </div>
      </div>

      <h4 className="font-tc font-extrabold text-navy-950 mt-4 text-[16px] leading-snug" style={{ color: '#1B57E0' }}>
        「{r.headline}」
      </h4>

      <div className="mt-4 grid grid-cols-4 gap-3">
        {Object.entries(r.metrics).map(([k,v]) => (
          <div key={k}>
            <div className="flex items-baseline justify-between">
              <span className="font-tc text-[10.5px] text-navy-950/60">{k}</span>
              <span className="font-mono text-[11px] font-bold text-navy-950">{v}</span>
            </div>
            <div className="bar mt-1" style={{ height: 4 }}>
              <span style={{ width: `${v}%`, background: v >= 85 ? '#10B981' : v >= 70 ? '#0034AF' : v >= 55 ? '#F59E0B' : '#EF4444' }}/>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-5 grid grid-cols-2 gap-5">
        <div className="rounded-xl p-4" style={{ background: 'rgba(16,185,129,0.06)', border: '1px solid rgba(16,185,129,0.18)' }}>
          <div className="flex items-center gap-1.5 text-emerald-700">
            <IThumbsUp size={14}/>
            <span className="font-tc font-extrabold text-[12.5px] tracking-wide">優點</span>
          </div>
          <p className="font-tc text-navy-950/80 text-[13px] mt-2 leading-relaxed">{r.pros}</p>
        </div>
        <div className="rounded-xl p-4" style={{ background: 'rgba(244,63,94,0.05)', border: '1px solid rgba(244,63,94,0.18)' }}>
          <div className="flex items-center gap-1.5 text-rose-700">
            <IThumbsDown size={14}/>
            <span className="font-tc font-extrabold text-[12.5px] tracking-wide">缺點</span>
          </div>
          <p className="font-tc text-navy-950/80 text-[13px] mt-2 leading-relaxed">{r.cons}</p>
        </div>
      </div>

      <div className="mt-4 pt-4 border-t border-navy-950/8 flex items-center justify-between">
        <div className="flex items-center gap-4 text-[12px] text-navy-950/55 font-tc">
          <button className="inline-flex items-center gap-1 hover:text-career"><IThumbsUp size={13}/> 有幫助 ({r.helpful})</button>
          <button className="inline-flex items-center gap-1 hover:text-career"><IMessage size={13}/> 回覆</button>
          <button className="inline-flex items-center gap-1 hover:text-career"><IShare size={13}/> 分享</button>
        </div>
        <div className="text-[10.5px] font-mono text-navy-950/35 tracking-wide">VERIFIED · 已驗證電子郵件</div>
      </div>
    </article>
  );
};

// ─── SIDEBAR CARDS ───────────────────────────────────────────
const QuickFacts = () => {
  const facts = [
    { l: '產業別', v: '半導體 · 晶圓代工', icon: <IFactory size={14}/>, k: 'industry' },
    { l: '員工人數', v: '50,000+ 人', icon: <IUsers size={14}/>, sub: '全球 · 含海外廠' },
    { l: '成立年份', v: '1987', icon: <ICalendar2 size={14}/>, sub: '39 年歷史' },
    { l: '總部', v: '新竹科學園區', icon: <IPin size={14}/>, sub: '新竹市東區力行六路 8 號' },
    { l: '官方網站', v: 'tsmc.com', icon: <IGlobe size={14}/>, link: true },
    { l: '上市狀態', v: '上市 · TSE: 2330', icon: <ITrending size={14}/>, sub: 'NYSE: TSM' },
  ];
  return (
    <div className="clean-card p-5">
      <div className="flex items-center gap-2 mb-1">
        <div className="w-8 h-8 rounded-lg bg-mist text-career flex items-center justify-center"><IBolt size={14}/></div>
        <h3 className="font-tc font-extrabold text-navy-950 text-[15px]">快速資訊</h3>
        <span className="ml-auto font-mono text-[9.5px] tracking-[0.18em] text-navy-950/40">QUICK FACTS</span>
      </div>
      <div className="mt-3 divide-y divide-navy-950/8">
        {facts.map(f => (
          <div key={f.l} className="py-3 flex items-start gap-3">
            <div className="w-7 h-7 rounded-lg bg-mist text-career flex items-center justify-center shrink-0">{f.icon}</div>
            <div className="flex-1 min-w-0">
              <div className="font-tc text-[11.5px] text-navy-950/55">{f.l}</div>
              <div className={`font-tc font-bold mt-0.5 text-[14px] truncate ${f.link ? 'text-career inline-flex items-center gap-1 hover:underline' : 'text-navy-950'}`}>
                {f.v}
                {f.link && <IExternal size={11}/>}
              </div>
              {f.sub && <div className="font-mono text-[10.5px] text-navy-950/40 mt-0.5 truncate">{f.sub}</div>}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

const SalaryTeaser = () => (
  <div className="rounded-2xl p-5 text-white relative overflow-hidden"
       style={{ background: 'linear-gradient(135deg, #06B6D4 0%, #0EA5E9 60%, #2DB4FF 100%)' }}>
    <div className="absolute -right-8 -top-6 opacity-25"><StarCompass size={150} color="#FFFFFF"/></div>
    <div className="relative">
      <div className="inline-flex items-center gap-1.5 px-2 h-6 rounded-full bg-white/25 backdrop-blur text-[10.5px] font-tc font-bold tracking-wide">
        <ICoin size={11}/> SALARY · 薪資洞察
      </div>
      <div className="mt-3 font-mono font-extrabold text-white" style={{ fontSize: 28, letterSpacing: '-0.02em' }}>
        NT$ 168<span className="text-[16px] opacity-80">萬/年</span>
      </div>
      <div className="font-tc text-white/85 text-[12px] mt-1">中位數總包 · 含分紅</div>
      <div className="mt-3 grid grid-cols-3 gap-2 text-center">
        {[
          { l: 'P25', v: '128萬' },
          { l: '中位', v: '168萬' },
          { l: 'P75', v: '245萬' },
        ].map(s => (
          <div key={s.l} className="rounded-lg bg-white/15 backdrop-blur py-2">
            <div className="font-mono text-[12.5px] font-extrabold">{s.v}</div>
            <div className="font-tc text-[10px] text-white/70 mt-0.5">{s.l}</div>
          </div>
        ))}
      </div>
      <button className="mt-4 w-full h-9 rounded-lg bg-white text-cyan-600 font-tc font-bold text-[12.5px] inline-flex items-center justify-center gap-1.5">
        查看完整薪資分佈 <IArrow size={12}/>
      </button>
    </div>
  </div>
);

const RelatedCompanies = () => (
  <div className="clean-card p-5">
    <div className="flex items-center gap-2 mb-1">
      <div className="w-8 h-8 rounded-lg bg-mist text-career flex items-center justify-center"><IBuilding size={14}/></div>
      <h3 className="font-tc font-extrabold text-navy-950 text-[15px]">相關公司</h3>
      <span className="ml-auto font-mono text-[9.5px] tracking-[0.18em] text-navy-950/40">RELATED · 半導體</span>
    </div>
    <div className="mt-3 space-y-2">
      {RELATED.map(c => (
        <a href="#" key={c.name} className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-mist transition group">
          <div className="w-10 h-10 rounded-lg font-extrabold text-white text-[11px] flex items-center justify-center shrink-0" style={{ background: c.bg }}>{c.initials}</div>
          <div className="flex-1 min-w-0">
            <div className="font-tc font-bold text-navy-950 text-[13.5px] truncate" style={{ color: '#2055E0' }}>{c.name}</div>
            <div className="font-mono text-[10px] text-navy-950/45 mt-0.5">{c.en} · {c.industry}</div>
          </div>
          <div className="text-right shrink-0">
            <div className="flex items-center gap-0.5 justify-end">
              <IStar size={11} className="text-amber-400"/>
              <span className="font-mono font-bold text-navy-950 text-[12px]">{c.rating}</span>
            </div>
            <IArrow size={11} className="text-navy-950/30 group-hover:text-career group-hover:translate-x-0.5 transition mt-0.5 ml-auto"/>
          </div>
        </a>
      ))}
    </div>
    <a href="Career Scope Companies.html" className="mt-3 inline-flex items-center gap-1 text-[12.5px] font-tc font-semibold text-career hover:underline">
      探索更多半導體公司 <IArrow size={12}/>
    </a>
  </div>
);

const CompareCard = () => (
  <div className="rounded-2xl p-5 text-white relative overflow-hidden hero-bg">
    <OrbitRings tone="#67D6FF" />
    <div className="relative">
      <ISparkle size={18} className="text-sky2-300" />
      <div className="font-tc font-extrabold text-[16px] mt-2">想比較幾家公司？</div>
      <p className="font-tc text-white/75 text-[12px] mt-1.5">加入比較清單，並排檢視薪資、評分、面試難度。</p>
      <button className="mt-3 h-9 px-3 rounded-lg bg-white text-navy-950 font-tc font-bold text-[12px] inline-flex items-center gap-1">
        加入比較 <IPlus size={12}/>
      </button>
    </div>
  </div>
);

Object.assign(window, { Navbar, CompanyHeader, TabNav, OverviewBody });
