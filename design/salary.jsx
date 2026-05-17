// Salary Insights page

const ITrophy = (p) => <Icon {...p}><path d="M7 4h10v4a5 5 0 0 1-10 0z"/><path d="M5 5H3a3 3 0 0 0 3 3M19 5h2a3 3 0 0 1-3 3"/><path d="M9 14h6l-1 6h-4z"/><path d="M8 20h8"/></Icon>;
const ICrosshair = (p) => <Icon {...p}><circle cx="12" cy="12" r="9"/><path d="M12 3v4M12 17v4M3 12h4M17 12h4"/></Icon>;
const IChevronDown = (p) => <Icon {...p}><path d="M6 9l6 6 6-6"/></Icon>;
const IDownload = (p) => <Icon {...p}><path d="M12 3v12"/><path d="M7 10l5 5 5-5"/><path d="M4 21h16"/></Icon>;
const IShare = (p) => <Icon {...p}><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.6 10.5l6.8-4M8.6 13.5l6.8 4"/></Icon>;

// ─── NAVBAR ─────────────────────────────────────────────────
const Navbar = () => {
  const links = [
    { label: '最新情報', href: 'Career Scope Landing.html' },
    { label: '公司檢索', href: 'Career Scope Companies.html' },
    { label: '數據透視', href: '#', active: true },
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

// ─── HERO ───────────────────────────────────────────────────
const Hero = () => (
  <section className="relative hero-bg overflow-hidden" data-screen-label="01 Salary Hero">
    <OrbitRings tone="#67D6FF" />
    <div className="absolute -top-24 -right-20 pointer-events-none"><StarCompass size={560} opacity={0.13} /></div>
    <div className="absolute -left-40 top-20 w-[420px] h-[420px] rounded-full pointer-events-none"
         style={{ background: 'radial-gradient(closest-side, rgba(0,52,175,0.50), transparent 70%)', filter: 'blur(40px)' }} />

    <div className="relative max-w-[1320px] mx-auto px-8 pt-10 pb-16 text-center">
      <Eyebrow><ITrending size={13} className="text-sky2-300" /><span className="font-mono text-[11px] tracking-[0.22em] ml-1">DATA INSIGHTS</span></Eyebrow>
      <h1 className="font-tc font-extrabold mt-6 text-white" style={{ fontSize: 64, lineHeight: 1.05, letterSpacing: '-0.025em' }}>
        薪資 <span className="text-gradient-hero">數據透視</span>
      </h1>
      <p className="font-tc mt-5 mx-auto text-white/75 max-w-[640px]" style={{ fontSize: 17 }}>
        用大數據找到真正願意給高薪的伯樂 — 22 縣市、12 大產業、38 萬筆通報。
      </p>

      {/* update + actions */}
      <div className="mt-7 inline-flex items-center gap-3">
        <span className="inline-flex items-center gap-2 px-3 h-9 rounded-full glass text-white/85 text-[12.5px] font-tc">
          <span className="w-2 h-2 rounded-full bg-emerald-400 anim-blink" />
          資料更新於 2026/05/12 · 即時
        </span>
        <button className="inline-flex items-center gap-1.5 px-4 h-9 rounded-full glass text-white/90 text-[12.5px] font-tc hover:bg-white/15">
          <IDownload size={13}/> 下載 PDF 報告
        </button>
        <button className="inline-flex items-center gap-1.5 px-4 h-9 rounded-full glass text-white/90 text-[12.5px] font-tc hover:bg-white/15">
          <IShare size={13}/> 分享
        </button>
      </div>
    </div>

    <div className="absolute left-0 right-0 bottom-0 h-20 hero-fade pointer-events-none" />
  </section>
);

// ─── KPI CARDS ──────────────────────────────────────────────
const KPI = () => {
  const cards = [
    { en: 'COMPANIES', l: '收錄公司', v: '1,247', sub: '家 · +38 本月新增', color: '#0034AF', icon: <IBuilding size={18}/> },
    { en: 'AVG. SALARY', l: '平均月薪', v: 'NT$68,500', sub: '全產業中位數', color: '#10B981', icon: <ICoin size={18}/> },
    { en: 'INDUSTRIES', l: '涵蓋產業', v: '12', sub: '大類 · 86 細分類', color: '#F59E0B', icon: <IBriefcase size={18}/> },
    { en: 'TOP INDUSTRY', l: '榜首產業', v: '半導體', sub: 'NT$125K 平均月薪', color: '#F97066', icon: <ITrophy size={18}/> },
  ];
  return (
    <section className="relative max-w-[1320px] mx-auto px-8 -mt-16 z-10" data-screen-label="02 KPIs">
      <div className="grid grid-cols-4 gap-5">
        {cards.map(c => (
          <article key={c.l} className="kpi-card p-5">
            <div className="absolute top-0 bottom-0 left-0 w-1.5" style={{ background: `linear-gradient(180deg, ${c.color}, ${c.color}66)` }} />
            <div className="flex items-start justify-between">
              <div className="w-11 h-11 rounded-xl flex items-center justify-center text-white"
                   style={{ background: c.color, boxShadow: `0 10px 24px -10px ${c.color}` }}>
                {c.icon}
              </div>
              <span className="font-mono text-[10px] tracking-[0.22em] mt-1" style={{ color: c.color }}>{c.en}</span>
            </div>
            <div className="mt-4 font-mono font-extrabold text-navy-950 leading-none" style={{ fontSize: 32, letterSpacing: '-0.02em' }}>
              {c.v}
            </div>
            <div className="font-tc text-navy-950 mt-2.5 text-[13.5px] font-semibold">{c.l}</div>
            <div className="font-tc text-navy-950/55 text-[11.5px] mt-1">{c.sub}</div>
          </article>
        ))}
      </div>
    </section>
  );
};

// ─── TAIWAN HEATMAP ─────────────────────────────────────────
// Stylized geographic representation - counties as rounded rectangles in geographic arrangement
const COUNTIES = [
  // Northern
  { id: 'tpe', name: '台北市',    en: 'Taipei',         x: 460, y: 138, w: 76, h: 50, salary: 82000, reviews: 3204, top: '軟體工程師' },
  { id: 'ntc', name: '新北市',    en: 'New Taipei',     x: 420, y: 90,  w: 156, h: 42, salary: 68000, reviews: 2456, top: '行銷企劃' },
  { id: 'kel', name: '基隆',      en: 'Keelung',        x: 530, y: 70,  w: 60, h: 30, salary: 52000, reviews: 412 },
  { id: 'tyc', name: '桃園市',    en: 'Taoyuan',        x: 354, y: 132, w: 92, h: 56, salary: 71000, reviews: 1842, top: '製造工程' },
  { id: 'hsc', name: '新竹市',    en: 'Hsinchu City',   x: 318, y: 198, w: 72, h: 32, salary: 95000, reviews: 1268, top: 'IC 設計' },
  { id: 'hsh', name: '新竹縣',    en: 'Hsinchu County', x: 282, y: 232, w: 92, h: 36, salary: 88000, reviews: 642 },
  { id: 'mli', name: '苗栗',      en: 'Miaoli',         x: 248, y: 272, w: 96, h: 42, salary: 58000, reviews: 384 },
  // Central
  { id: 'tch', name: '台中市',    en: 'Taichung',       x: 218, y: 320, w: 124, h: 60, salary: 61000, reviews: 1892, top: '機械工程' },
  { id: 'cha', name: '彰化',      en: 'Changhua',       x: 196, y: 386, w: 96, h: 36, salary: 50000, reviews: 562 },
  { id: 'nan', name: '南投',      en: 'Nantou',         x: 300, y: 386, w: 78, h: 56, salary: 48000, reviews: 218 },
  { id: 'yun', name: '雲林',      en: 'Yunlin',         x: 196, y: 428, w: 92, h: 40, salary: 46000, reviews: 312 },
  // Southern
  { id: 'cyc', name: '嘉義',      en: 'Chiayi',         x: 196, y: 474, w: 92, h: 40, salary: 47000, reviews: 286 },
  { id: 'tnn', name: '台南市',    en: 'Tainan',         x: 196, y: 520, w: 108, h: 52, salary: 55000, reviews: 968 },
  { id: 'khh', name: '高雄市',    en: 'Kaohsiung',      x: 216, y: 578, w: 124, h: 64, salary: 58000, reviews: 1421, top: '化工製程' },
  { id: 'ptt', name: '屏東',      en: 'Pingtung',       x: 246, y: 648, w: 86, h: 50, salary: 42000, reviews: 312 },
  // East
  { id: 'ila', name: '宜蘭',      en: 'Yilan',          x: 590, y: 200, w: 64, h: 60, salary: 49000, reviews: 184 },
  { id: 'hua', name: '花蓮',      en: 'Hualien',        x: 560, y: 308, w: 60, h: 110, salary: 45000, reviews: 156 },
  { id: 'tat', name: '台東',      en: 'Taitung',        x: 510, y: 472, w: 60, h: 130, salary: 41000, reviews: 88 },
  // Outlying
  { id: 'pen', name: '澎湖',      en: 'Penghu',         x: 86,  y: 478, w: 56, h: 28, salary: 40000, reviews: 42 },
];

const salaryToColor = (s) => {
  // 40k → Deep Navy, 60k → Career Blue, 80k → Sky Blue, 95k+ → bright cyan
  if (s >= 90000) return '#67D6FF';
  if (s >= 75000) return '#2DB4FF';
  if (s >= 60000) return '#0a4cd0';
  if (s >= 50000) return '#0034AF';
  return '#03286B';
};

const TaiwanHeatmap = ({ selectedId = 'tpe', onSelect }) => {
  const selected = COUNTIES.find(c => c.id === selectedId);
  return (
    <section className="relative max-w-[1320px] mx-auto px-8 mt-14" data-screen-label="03 Taiwan Heatmap">
      <article className="clean-card p-8">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-mist text-career flex items-center justify-center"><IMapPin size={18}/></div>
            <div>
              <div className="font-mono text-[11px] tracking-[0.22em] text-career">HEATMAP · 全台職場熱力圖</div>
              <h2 className="font-tc font-extrabold text-navy-950 mt-0.5" style={{ fontSize: 26, letterSpacing: '-0.02em' }}>各縣市 平均月薪</h2>
              <p className="font-tc text-navy-950/55 text-[13.5px] mt-1">覆蓋 22 縣市 · 累積 12,438 篇情報</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {['月薪','年薪','分紅'].map((t, i) => (
              <button key={t} className={`px-3 h-9 rounded-lg text-[12.5px] font-tc font-semibold
                ${i === 0 ? 'bg-career text-white' : 'bg-white border border-cool text-navy-950/65 hover:border-career hover:text-career'}`}>{t}</button>
            ))}
          </div>
        </div>

        <div className="mt-6 grid grid-cols-12 gap-6">
          {/* MAP */}
          <div className="col-span-8 relative dot-grid rounded-2xl border border-cool/60 overflow-hidden" style={{ background: 'linear-gradient(160deg, #F4F8FF 0%, #E6F1FF 100%)' }}>
            <svg viewBox="0 0 700 740" className="w-full h-auto" aria-hidden="true">
              <defs>
                <filter id="county-shadow" x="-20%" y="-20%" width="140%" height="140%">
                  <feDropShadow dx="0" dy="3" stdDeviation="3" floodColor="#03286B" floodOpacity="0.22"/>
                </filter>
                <filter id="glow-selected" x="-50%" y="-50%" width="200%" height="200%">
                  <feGaussianBlur stdDeviation="6" result="g"/>
                  <feMerge><feMergeNode in="g"/><feMergeNode in="SourceGraphic"/></feMerge>
                </filter>
              </defs>

              {/* faint Taiwan island outline (stylized) */}
              <path d="M 360 60
                       C 420 60, 510 70, 580 110
                       C 620 140, 640 200, 630 270
                       C 620 360, 600 440, 560 510
                       C 530 580, 480 650, 410 700
                       C 360 720, 300 720, 250 690
                       C 200 650, 170 580, 160 500
                       C 150 410, 170 320, 200 250
                       C 240 160, 290 90, 360 60 Z"
                    fill="rgba(45,180,255,0.06)" stroke="rgba(0,52,175,0.18)" strokeWidth="1.5" strokeDasharray="6 5"/>

              {/* compass rose */}
              <g transform="translate(610 80)" opacity="0.5">
                <circle r="22" fill="none" stroke="#0034AF" strokeWidth="0.8"/>
                <path d="M0 -22 L3 -3 L22 0 L3 3 L0 22 L-3 3 L-22 0 L-3 -3 Z" fill="#0034AF" opacity="0.6"/>
                <text y="-30" textAnchor="middle" fontSize="10" fontFamily="JetBrains Mono" fontWeight="700" fill="#0034AF">N</text>
              </g>

              {/* counties */}
              {COUNTIES.map(c => {
                const sel = c.id === selectedId;
                const fill = salaryToColor(c.salary);
                return (
                  <g key={c.id} style={{ cursor: 'pointer' }} onClick={() => onSelect && onSelect(c.id)} filter="url(#county-shadow)">
                    <rect x={c.x} y={c.y} width={c.w} height={c.h} rx="8" ry="8"
                          fill={fill}
                          stroke={sel ? '#FFFFFF' : 'rgba(255,255,255,0.4)'}
                          strokeWidth={sel ? '3' : '1'}
                          opacity={sel ? '1' : '0.92'}
                          filter={sel ? 'url(#glow-selected)' : undefined} />
                    <text x={c.x + c.w/2} y={c.y + c.h/2 - 2} textAnchor="middle" dominantBaseline="middle"
                          fontFamily="'Noto Sans TC', sans-serif" fontSize="11" fontWeight="800"
                          fill={c.salary >= 75000 ? '#03286B' : '#FFFFFF'}>
                      {c.name}
                    </text>
                    <text x={c.x + c.w/2} y={c.y + c.h/2 + 12} textAnchor="middle" dominantBaseline="middle"
                          fontFamily="JetBrains Mono" fontSize="10" fontWeight="700"
                          fill={c.salary >= 75000 ? '#0034AF' : 'rgba(255,255,255,0.85)'}>
                      ${Math.round(c.salary/1000)}K
                    </text>
                    {sel && (
                      <>
                        <circle cx={c.x + c.w/2} cy={c.y + c.h + 14} r="6" fill="#FFFFFF" stroke="#0034AF" strokeWidth="2"/>
                        <circle cx={c.x + c.w/2} cy={c.y + c.h + 14} r="6" fill="none" stroke="#2DB4FF" strokeWidth="2" className="ping"/>
                      </>
                    )}
                  </g>
                );
              })}
            </svg>

            {/* Selected city popup card */}
            {selected && (
              <div className="absolute bottom-6 left-6 right-6 max-w-[360px] rounded-2xl bg-white shadow-2xl border border-cool/80 p-4">
                <div className="flex items-start justify-between">
                  <div>
                    <div className="font-mono text-[10.5px] tracking-[0.22em] text-career">SELECTED · 選定縣市</div>
                    <div className="flex items-center gap-2 mt-1">
                      <h3 className="font-tc font-extrabold text-navy-950 text-[20px]">{selected.name}</h3>
                      <span className="font-mono text-[11px] text-navy-950/45">{selected.en}</span>
                    </div>
                  </div>
                  <div className="w-8 h-8 rounded-lg flex items-center justify-center text-white text-[11px] font-mono font-bold"
                       style={{ background: salaryToColor(selected.salary) }}>
                    #{COUNTIES.sort((a,b)=>b.salary-a.salary).findIndex(c => c.id === selected.id) + 1}
                  </div>
                </div>
                <div className="mt-3 grid grid-cols-3 gap-3">
                  <div>
                    <div className="font-tc text-[10.5px] text-navy-950/55">平均月薪</div>
                    <div className="font-mono font-extrabold text-career text-[15px] mt-0.5">NT${(selected.salary/1000)}K</div>
                  </div>
                  <div>
                    <div className="font-tc text-[10.5px] text-navy-950/55">評論數</div>
                    <div className="font-mono font-extrabold text-navy-950 text-[15px] mt-0.5">{selected.reviews.toLocaleString()}</div>
                  </div>
                  <div>
                    <div className="font-tc text-[10.5px] text-navy-950/55">熱門職種</div>
                    <div className="font-tc font-extrabold text-navy-950 text-[13px] mt-0.5">{selected.top || '—'}</div>
                  </div>
                </div>
                <button className="mt-3 w-full h-9 rounded-lg bg-career text-white font-tc font-semibold text-[12.5px] inline-flex items-center justify-center gap-1.5 hover:bg-career-500">
                  查看 {selected.name} 詳細數據 <IArrow size={12}/>
                </button>
              </div>
            )}
          </div>

          {/* SIDE: legend + top 5 + bottom 5 */}
          <div className="col-span-4 flex flex-col gap-5">
            {/* legend */}
            <div className="rounded-2xl border border-cool/60 p-4 bg-white">
              <div className="flex items-center justify-between mb-3">
                <span className="font-tc font-extrabold text-navy-950 text-[13px]">薪資色階</span>
                <span className="font-mono text-[10px] tracking-[0.16em] text-navy-950/40">LEGEND</span>
              </div>
              <div className="h-3 rounded-full" style={{
                background: 'linear-gradient(90deg, #03286B 0%, #0034AF 35%, #0a4cd0 55%, #2DB4FF 80%, #67D6FF 100%)'
              }} />
              <div className="flex justify-between mt-2 text-[10px] font-mono text-navy-950/55">
                <span>$40K</span><span>$60K</span><span>$80K</span><span>$95K+</span>
              </div>
            </div>

            <div className="rounded-2xl border border-cool/60 p-4 bg-white flex-1">
              <div className="flex items-center justify-between mb-3">
                <span className="font-tc font-extrabold text-navy-950 text-[13px]">縣市排行 Top 5</span>
                <span className="font-mono text-[10px] tracking-[0.16em] text-navy-950/40">RANKED</span>
              </div>
              <ol className="space-y-2">
                {[...COUNTIES].sort((a,b)=>b.salary-a.salary).slice(0,5).map((c, i) => (
                  <li key={c.id} onClick={() => onSelect && onSelect(c.id)}
                      className={`flex items-center gap-3 p-2 rounded-lg cursor-pointer
                        ${c.id === selectedId ? 'bg-mist border border-career/30' : 'hover:bg-mist/60'}`}>
                    <span className={`w-6 h-6 rounded-md flex items-center justify-center font-mono font-extrabold text-[11px]
                      ${i===0 ? 'bg-amber-100 text-amber-700' : i===1 ? 'bg-slate-100 text-slate-600' : i===2 ? 'bg-orange-100 text-orange-700' : 'bg-cool/60 text-navy-950/55'}`}>
                      {i+1}
                    </span>
                    <span className="font-tc font-bold text-navy-950 text-[13.5px]">{c.name}</span>
                    <div className="flex-1 mx-1">
                      <div className="bar" style={{ height: 4 }}><span style={{ width: `${(c.salary/100000)*100}%`, background: salaryToColor(c.salary) }}/></div>
                    </div>
                    <span className="font-mono font-extrabold text-navy-950 text-[12.5px]">${Math.round(c.salary/1000)}K</span>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>
      </article>
    </section>
  );
};

// ─── INDUSTRY BAR CHART ─────────────────────────────────────
const INDUSTRIES = [
  { name: '半導體',     en: 'SEMICONDUCTOR', salary: 125000, count: 238, color: '#0034AF', hot: true },
  { name: '軟體 / 網路', en: 'SOFTWARE',      salary: 98000,  count: 412, color: '#0a4cd0' },
  { name: '金融 / 保險', en: 'FINANCE',       salary: 82000,  count: 286, color: '#1565F0' },
  { name: '生技 / 醫療', en: 'BIOTECH',       salary: 75000,  count: 142, color: '#2076FF' },
  { name: '電信',       en: 'TELECOM',       salary: 72000,  count: 76,  color: '#2DB4FF' },
  { name: '電子製造',   en: 'ELECTRONICS',   salary: 68000,  count: 524, color: '#4FC0FF' },
  { name: '零售 / 消費', en: 'RETAIL',        salary: 55000,  count: 318, color: '#7CD2FF' },
  { name: '餐飲 / 觀光', en: 'HOSPITALITY',   salary: 42000,  count: 248, color: '#A7E1FF' },
];

const IndustryRanking = () => {
  const max = Math.max(...INDUSTRIES.map(i => i.salary));
  return (
    <section className="relative max-w-[1320px] mx-auto px-8 mt-10" data-screen-label="04 Industry Ranking">
      <article className="clean-card p-8">
        <div className="flex items-start justify-between flex-wrap gap-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center"><ITrophy size={18}/></div>
            <div>
              <div className="font-mono text-[11px] tracking-[0.22em] text-amber-600">INDUSTRY RANKING · 產業排行</div>
              <h2 className="font-tc font-extrabold text-navy-950 mt-0.5" style={{ fontSize: 26, letterSpacing: '-0.02em' }}>產業薪資排行</h2>
              <p className="font-tc text-navy-950/55 text-[13.5px] mt-1">依平均月薪由高到低 · 含樣本數</p>
            </div>
          </div>
          {/* region filter */}
          <div className="flex items-center gap-2">
            {['全部','北部','中部','南部','東部'].map((t,i) => (
              <button key={t} className={`px-3 h-9 rounded-lg text-[12.5px] font-tc font-semibold
                ${i===0 ? 'bg-navy-950 text-white' : 'bg-white border border-cool text-navy-950/65 hover:border-career hover:text-career'}`}>{t}</button>
            ))}
          </div>
        </div>

        <div className="mt-7 space-y-4">
          {INDUSTRIES.map((ind, i) => (
            <div key={ind.name} className="grid grid-cols-12 gap-3 items-center">
              <div className="col-span-3 flex items-center gap-3">
                <span className={`font-mono font-extrabold text-[14px] w-6 text-right
                  ${i < 3 ? 'text-amber-600' : 'text-navy-950/35'}`}>#{i+1}</span>
                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="font-tc font-extrabold text-navy-950 text-[14.5px]">{ind.name}</span>
                    {ind.hot && <span className="px-1 py-0.5 rounded text-[9px] font-bold tracking-wider text-white bg-gradient-to-r from-rose-500 to-orange-500">HOT</span>}
                  </div>
                  <div className="font-mono text-[9.5px] tracking-[0.16em] text-navy-950/40 mt-0.5">{ind.en}</div>
                </div>
              </div>
              <div className="col-span-7 relative">
                <div className="h-9 rounded-lg bg-mist/40 border border-cool/40 overflow-hidden relative">
                  <div className="h-full rounded-lg flex items-center justify-end pr-3 transition-all"
                       style={{
                         width: `${(ind.salary/max) * 100}%`,
                         background: `linear-gradient(90deg, ${ind.color} 0%, ${ind.color}cc 100%)`,
                         boxShadow: `inset 0 1px 0 rgba(255,255,255,0.25), 0 4px 12px -4px ${ind.color}66`
                       }}>
                    <span className="font-mono font-extrabold text-white text-[13.5px]">
                      NT${ind.salary.toLocaleString()}
                    </span>
                  </div>
                  {/* ghost grid lines */}
                  <div className="absolute inset-0 flex justify-between pointer-events-none">
                    {[25, 50, 75, 100].map(p => (
                      <span key={p} className="w-px h-full bg-navy-950/05" style={{ marginLeft: `${p}%` }} />
                    ))}
                  </div>
                </div>
              </div>
              <div className="col-span-2 text-right">
                <div className="font-mono text-[11.5px] font-bold text-navy-950/65">N = {ind.count.toLocaleString()} <span className="font-tc">家</span></div>
                <div className="font-tc text-[11px] text-emerald-600 mt-0.5 inline-flex items-center justify-end gap-0.5">
                  <ITrending size={10}/>+{Math.round(ind.salary / 25000)}%
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* x-axis */}
        <div className="mt-5 pl-[25%] pr-[16.6%] flex justify-between text-[10.5px] font-mono text-navy-950/45">
          <span>0</span><span>NT$30K</span><span>NT$60K</span><span>NT$90K</span><span>NT$125K</span>
        </div>
      </article>
    </section>
  );
};

// ─── SCATTER PLOT ───────────────────────────────────────────
const SCATTER = [
  { name: '台積電',    x: 138, y: 4.8, r: 36, ind: 'semi',     hl: true },
  { name: '聯發科',    x: 118, y: 4.5, r: 28, ind: 'semi',     hl: true },
  { name: 'Google台灣', x: 152, y: 4.7, r: 22, ind: 'software', hl: true },
  { name: 'LINE',     x: 92,  y: 4.6, r: 26, ind: 'software', hl: true },
  { name: 'Appier',   x: 84,  y: 4.3, r: 14, ind: 'software' },
  { name: '玉山銀行',  x: 68,  y: 4.2, r: 24, ind: 'finance'  },
  { name: '富邦金控',  x: 71,  y: 3.9, r: 22, ind: 'finance'  },
  { name: '中信金',    x: 76,  y: 4.1, r: 18, ind: 'finance'  },
  { name: '日月光',    x: 88,  y: 3.8, r: 16, ind: 'semi'     },
  { name: '統一企業',  x: 55,  y: 3.7, r: 20, ind: 'retail'   },
  { name: '全聯',      x: 48,  y: 3.6, r: 24, ind: 'retail'   },
  { name: '鴻海',      x: 76,  y: 3.5, r: 36, ind: 'mfg'      },
  { name: '長庚醫療',  x: 64,  y: 4.0, r: 18, ind: 'biotech'  },
  { name: '中華電信',  x: 72,  y: 4.1, r: 20, ind: 'telecom'  },
  { name: '宏碁',      x: 65,  y: 3.5, r: 16, ind: 'mfg'      },
  { name: '華碩',      x: 78,  y: 3.7, r: 22, ind: 'mfg'      },
  { name: '裕隆',      x: 52,  y: 3.4, r: 14, ind: 'mfg'      },
  { name: '王品',      x: 38,  y: 3.5, r: 12, ind: 'retail'   },
  { name: '雄獅旅遊',  x: 42,  y: 3.2, r: 10, ind: 'retail'   },
  { name: '振興醫院',  x: 56,  y: 3.9, r: 8,  ind: 'biotech'  },
];

const IND_COLORS = {
  semi:     { name: '半導體',     color: '#0034AF' },
  software: { name: '軟體 / 網路', color: '#10B981' },
  finance:  { name: '金融',       color: '#6366F1' },
  biotech:  { name: '生技醫療',   color: '#06B6D4' },
  telecom:  { name: '電信',       color: '#8B5CF6' },
  mfg:      { name: '製造',       color: '#475569' },
  retail:   { name: '零售 / 消費', color: '#F59E0B' },
};

const Scatter = () => {
  // axes: x 30 → 160 (NT$ K), y 1 → 5
  const W = 920, H = 480;
  const padL = 70, padR = 30, padT = 30, padB = 56;
  const innerW = W - padL - padR, innerH = H - padT - padB;
  const xScale = (v) => padL + ((v - 30) / (160 - 30)) * innerW;
  const yScale = (v) => padT + (1 - (v - 1) / (5 - 1)) * innerH;
  const xTicks = [30, 60, 90, 120, 150];
  const yTicks = [1, 2, 3, 4, 5];

  return (
    <section className="relative max-w-[1320px] mx-auto px-8 mt-10" data-screen-label="05 Scatter">
      <article className="clean-card p-8">
        <div className="flex items-start justify-between flex-wrap gap-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-mist text-career flex items-center justify-center"><ICrosshair size={18}/></div>
            <div>
              <div className="font-mono text-[11px] tracking-[0.22em] text-career">SCATTER · 散佈分析</div>
              <h2 className="font-tc font-extrabold text-navy-950 mt-0.5" style={{ fontSize: 26, letterSpacing: '-0.02em' }}>薪資 × 評分 散佈圖</h2>
              <p className="font-tc text-navy-950/55 text-[13.5px] mt-1">每個點 = 一家公司 · 圓點大小 = 樣本數 · 顏色 = 產業</p>
            </div>
          </div>
          {/* legend */}
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 max-w-[460px] justify-end">
            {Object.entries(IND_COLORS).map(([k, v]) => (
              <span key={k} className="inline-flex items-center gap-1.5 text-[12px] font-tc text-navy-950/75">
                <span className="w-2.5 h-2.5 rounded-full" style={{ background: v.color }} />
                {v.name}
              </span>
            ))}
          </div>
        </div>

        <div className="mt-6 grid grid-cols-12 gap-6">
          <div className="col-span-9">
            <div className="rounded-2xl border border-cool/60 p-3 bg-gradient-to-br from-white to-mist/30">
              <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto">
                <defs>
                  {Object.entries(IND_COLORS).map(([k, v]) => (
                    <radialGradient key={k} id={`g-${k}`} cx="35%" cy="35%" r="65%">
                      <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.6"/>
                      <stop offset="50%" stopColor={v.color} stopOpacity="0.85"/>
                      <stop offset="100%" stopColor={v.color} stopOpacity="0.95"/>
                    </radialGradient>
                  ))}
                </defs>

                {/* Y-axis gridlines */}
                {yTicks.map(t => (
                  <g key={t}>
                    <line x1={padL} x2={W-padR} y1={yScale(t)} y2={yScale(t)}
                          stroke="rgba(3,40,107,0.07)" strokeWidth="1" strokeDasharray={t % 1 === 0 ? '' : '3 3'}/>
                    <text x={padL - 12} y={yScale(t)} textAnchor="end" dominantBaseline="middle"
                          fontFamily="JetBrains Mono" fontSize="11" fontWeight="700" fill="rgba(10,26,58,0.5)">
                      {t.toFixed(1)}★
                    </text>
                  </g>
                ))}
                {/* X-axis ticks */}
                {xTicks.map(t => (
                  <g key={t}>
                    <line x1={xScale(t)} x2={xScale(t)} y1={padT} y2={H-padB}
                          stroke="rgba(3,40,107,0.05)" strokeWidth="1"/>
                    <text x={xScale(t)} y={H-padB+20} textAnchor="middle"
                          fontFamily="JetBrains Mono" fontSize="11" fontWeight="700" fill="rgba(10,26,58,0.5)">
                      NT${t}K
                    </text>
                  </g>
                ))}

                {/* axis labels */}
                <text x={(padL+W-padR)/2} y={H-12} textAnchor="middle" fontFamily="'Noto Sans TC'" fontSize="12" fontWeight="700" fill="rgba(10,26,58,0.55)">
                  平均月薪 →
                </text>
                <text x={20} y={(padT+H-padB)/2} textAnchor="middle" fontFamily="'Noto Sans TC'" fontSize="12" fontWeight="700" fill="rgba(10,26,58,0.55)"
                      transform={`rotate(-90 20 ${(padT+H-padB)/2})`}>
                  ↑ 整體評分
                </text>

                {/* quadrant shading: top-right = ideal */}
                <rect x={xScale(90)} y={padT} width={W - padR - xScale(90)} height={yScale(4) - padT}
                      fill="rgba(16,185,129,0.07)" />
                <text x={W - padR - 14} y={padT + 18} textAnchor="end"
                      fontFamily="'Noto Sans TC'" fontSize="11" fontWeight="800" fill="rgba(16,185,129,0.55)">
                  高薪 + 高評分 · 理想象限
                </text>

                {/* axes */}
                <line x1={padL} x2={W-padR} y1={H-padB} y2={H-padB} stroke="rgba(3,40,107,0.25)" strokeWidth="1.5"/>
                <line x1={padL} x2={padL} y1={padT} y2={H-padB} stroke="rgba(3,40,107,0.25)" strokeWidth="1.5"/>

                {/* dots */}
                {SCATTER.map((d, i) => {
                  const c = IND_COLORS[d.ind];
                  return (
                    <g key={i}>
                      <circle cx={xScale(d.x)} cy={yScale(d.y)} r={d.r}
                              fill={`url(#g-${d.ind})`}
                              stroke={d.hl ? '#FFFFFF' : c.color + '88'}
                              strokeWidth={d.hl ? '2.5' : '1'}
                              opacity={d.hl ? 1 : 0.78} />
                      {d.hl && (
                        <>
                          <text x={xScale(d.x)} y={yScale(d.y) - d.r - 8}
                                textAnchor="middle"
                                fontFamily="'Noto Sans TC'" fontSize="13" fontWeight="800" fill="#03286B">
                            {d.name}
                          </text>
                          <line x1={xScale(d.x)} x2={xScale(d.x)}
                                y1={yScale(d.y) - d.r - 4} y2={yScale(d.y) - d.r}
                                stroke={c.color} strokeWidth="1.2"/>
                        </>
                      )}
                    </g>
                  );
                })}
              </svg>
            </div>
          </div>
          {/* side insights */}
          <div className="col-span-3 space-y-3">
            <div className="rounded-2xl p-4 bg-emerald-50 border border-emerald-200/70">
              <div className="font-mono text-[10.5px] tracking-[0.18em] text-emerald-700">IDEAL · 理想象限</div>
              <div className="font-tc font-extrabold text-navy-950 text-[15px] mt-1.5">高薪 + 高評分</div>
              <p className="font-tc text-navy-950/65 text-[12px] mt-1.5 leading-relaxed">月薪 ≥ NT$90K 且評分 ≥ 4.0★ — 14 家公司符合，其中 4 家為半導體。</p>
              <a href="#" className="mt-2 inline-flex items-center gap-1 text-emerald-700 font-tc font-semibold text-[12px] hover:underline">查看清單 <IArrow size={11}/></a>
            </div>
            <div className="rounded-2xl p-4 bg-amber-50 border border-amber-200/70">
              <div className="font-mono text-[10.5px] tracking-[0.18em] text-amber-700">ATTENTION · 高薪低分</div>
              <div className="font-tc font-extrabold text-navy-950 text-[15px] mt-1.5">薪資漂亮但...</div>
              <p className="font-tc text-navy-950/65 text-[12px] mt-1.5 leading-relaxed">月薪 ≥ NT$80K 但評分 &lt; 4.0★ — 通常意味著工時長或文化壓力大。</p>
            </div>
            <div className="rounded-2xl p-4 bg-rose-50 border border-rose-200/70">
              <div className="font-mono text-[10.5px] tracking-[0.18em] text-rose-700">HIDDEN GEMS · 黑馬</div>
              <div className="font-tc font-extrabold text-navy-950 text-[15px] mt-1.5">小而美公司</div>
              <p className="font-tc text-navy-950/65 text-[12px] mt-1.5 leading-relaxed">評分 ≥ 4.5★ 但樣本 &lt; 50 的小公司 — 可能是下一個明星。</p>
            </div>
          </div>
        </div>
      </article>
    </section>
  );
};

// ─── TOP COMPANIES TABLE ────────────────────────────────────
const TOP_COMPANIES = {
  '半導體': [
    { rank: 1, name: '台積電',   en: 'TSMC',     salary: 125000, samples: 284, rating: 4.8, bg: '#0034AF', initials: 'TSM' },
    { rank: 2, name: '聯發科',   en: 'MediaTek', salary: 118000, samples: 156, rating: 4.5, bg: '#16A34A', initials: 'MTK' },
    { rank: 3, name: '日月光',   en: 'ASE',      salary: 88000,  samples: 98,  rating: 3.8, bg: '#7C3AED', initials: 'ASE' },
    { rank: 4, name: '矽統科技', en: 'SiS',      salary: 75000,  samples: 42,  rating: 3.6, bg: '#0EA5E9', initials: 'SIS' },
    { rank: 5, name: '南亞科技', en: 'Nanya',    salary: 72000,  samples: 38,  rating: 3.4, bg: '#DC2626', initials: 'NNY' },
    { rank: 6, name: '群聯電子', en: 'Phison',   salary: 71000,  samples: 36,  rating: 3.7, bg: '#475569', initials: 'PHI' },
    { rank: 7, name: '世界先進', en: 'VIS',      salary: 68000,  samples: 28,  rating: 3.5, bg: '#0891B2', initials: 'VIS' },
  ],
  '軟體 / 網路': [
    { rank: 1, name: 'Google 台灣', en: 'Google',  salary: 152000, samples: 86, rating: 4.7, bg: '#0EA5E9', initials: 'GG' },
    { rank: 2, name: 'LINE 台灣',   en: 'LINE',    salary: 92000,  samples: 142, rating: 4.6, bg: '#10B981', initials: 'LIN' },
    { rank: 3, name: 'Appier',     en: 'Appier',  salary: 84000,  samples: 56,  rating: 4.3, bg: '#8B5CF6', initials: 'APP' },
    { rank: 4, name: 'Dcard',      en: 'Dcard',   salary: 78000,  samples: 42,  rating: 4.4, bg: '#EC4899', initials: 'DC' },
    { rank: 5, name: 'iCHEF',      en: 'iCHEF',   salary: 65000,  samples: 28,  rating: 4.2, bg: '#F97316', initials: 'IC' },
  ],
};

const TopCompaniesTable = ({ industry = '半導體', onIndustry }) => {
  const rows = TOP_COMPANIES[industry] || TOP_COMPANIES['半導體'];
  return (
    <section className="relative max-w-[1320px] mx-auto px-8 mt-10 mb-16" data-screen-label="06 Top Companies">
      <article className="clean-card p-0 overflow-hidden">
        <div className="p-7 flex items-start justify-between flex-wrap gap-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-mist text-career flex items-center justify-center"><ITrophy size={18}/></div>
            <div>
              <div className="font-mono text-[11px] tracking-[0.22em] text-career">LEADERBOARD · 高薪排行</div>
              <h2 className="font-tc font-extrabold text-navy-950 mt-0.5" style={{ fontSize: 24, letterSpacing: '-0.02em' }}>
                {industry}產業 高薪公司排行
              </h2>
              <p className="font-tc text-navy-950/55 text-[13.5px] mt-1">2026 年 Q1 通報資料 · 經 Career Scope 驗證</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {/* industry dropdown */}
            <div className="relative">
              <select onChange={(e) => onIndustry && onIndustry(e.target.value)}
                      value={industry}
                      className="appearance-none h-10 pl-3 pr-8 rounded-lg bg-white border border-cool text-[13px] font-tc font-semibold text-navy-950 cursor-pointer">
                {Object.keys(TOP_COMPANIES).map(k => <option key={k} value={k}>產業 · {k}</option>)}
              </select>
              <IChevronDown size={13} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-navy-950/55 pointer-events-none"/>
            </div>
            <button className="inline-flex items-center gap-1.5 h-10 px-3.5 rounded-lg bg-career text-white text-[13px] font-tc font-semibold hover:bg-career-500">
              <IDownload size={13}/> 匯出 CSV
            </button>
          </div>
        </div>

        <table className="rank w-full text-[13.5px]">
          <thead>
            <tr className="bg-navy-950 text-white/85 font-tc text-[12px] tracking-wider">
              <th className="text-left font-bold font-mono tracking-[0.18em]">RANK · 排名</th>
              <th className="text-left font-bold">公司名稱</th>
              <th className="text-right font-bold">平均月薪</th>
              <th className="text-right font-bold">樣本數</th>
              <th className="text-right font-bold">整體評分</th>
              <th className="text-right font-bold">分佈</th>
              <th className="text-right font-bold"></th>
            </tr>
          </thead>
          <tbody className="text-navy-950 font-tc">
            {rows.map(r => (
              <tr key={r.name} className="border-t border-cool/60 transition">
                <td>
                  <div className="flex items-center gap-2">
                    <span className={`w-7 h-7 rounded-md flex items-center justify-center font-mono font-extrabold text-[12px]
                      ${r.rank === 1 ? 'bg-amber-100 text-amber-700' : r.rank === 2 ? 'bg-slate-100 text-slate-600' : r.rank === 3 ? 'bg-orange-100 text-orange-700' : 'bg-cool/60 text-navy-950/55'}`}>
                      {r.rank}
                    </span>
                    {r.rank === 1 && <ITrophy size={14} className="text-amber-500"/>}
                  </div>
                </td>
                <td>
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg flex items-center justify-center font-extrabold text-white text-[11.5px]"
                         style={{ background: r.bg }}>{r.initials}</div>
                    <div>
                      <div className="font-extrabold" style={{ color: '#2055E0' }}>{r.name}</div>
                      <div className="font-mono text-[10.5px] text-navy-950/45 mt-0.5 tracking-wide">{r.en}</div>
                    </div>
                  </div>
                </td>
                <td className="text-right font-mono font-extrabold tabular-nums" style={{ fontSize: 16, letterSpacing: '-0.01em' }}>
                  NT${r.salary.toLocaleString()}
                </td>
                <td className="text-right font-mono text-navy-950/65 tabular-nums">N = {r.samples}</td>
                <td className="text-right">
                  <div className="inline-flex items-center gap-1 justify-end">
                    {Array.from({length:5}).map((_,i) => (
                      <IStar key={i} size={11} className={i < Math.round(r.rating) ? 'text-amber-400' : 'text-navy-950/15'}/>
                    ))}
                    <span className="font-mono font-extrabold ml-1">{r.rating}</span>
                  </div>
                </td>
                <td className="text-right">
                  {/* mini sparkline (salary distribution) */}
                  <svg width="90" height="22" viewBox="0 0 90 22" className="inline-block">
                    {[3,5,8,12,16,18,20,18,14,9,5,3].map((h, i) => (
                      <rect key={i} x={i*7.5} y={22-h} width="5" height={h} rx="1"
                            fill={i === 6 ? '#0034AF' : 'rgba(0,52,175,0.30)'}/>
                    ))}
                  </svg>
                </td>
                <td className="text-right">
                  <a href="Career Scope Company Detail.html" className="inline-flex items-center gap-1 px-3 h-8 rounded-lg bg-mist text-career text-[12px] font-tc font-semibold hover:bg-career hover:text-white transition">
                    詳情 <IArrow size={11}/>
                  </a>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="p-5 flex items-center justify-between border-t border-cool/60 bg-mist/30">
          <span className="font-tc text-[12.5px] text-navy-950/55">
            顯示 {rows.length} 筆 / 共 <span className="font-mono font-bold text-navy-950">{INDUSTRIES.find(i => i.name === industry)?.count || 238}</span> 家
          </span>
          <a href="Career Scope Companies.html" className="inline-flex items-center gap-1 text-career text-[13px] font-tc font-semibold hover:underline">
            查看完整 {industry} 產業 →
          </a>
        </div>
      </article>
    </section>
  );
};

Object.assign(window, { Navbar, Hero, KPI, TaiwanHeatmap, IndustryRanking, Scatter, TopCompaniesTable });
