// Latest News page

const IFlame = (p) => <Icon {...p}><path d="M12 22c4 0 7-3 7-7 0-3-2-5-2-8 0 0-3 1-4 4-1-2-3-3-3-3s-3 2-3 6c0 0-2 1-2 4 0 4 3 4 7 4z"/></Icon>;
const IClock = (p) => <Icon {...p}><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></Icon>;
const IBookmark = (p) => <Icon {...p}><path d="M6 4h12v17l-6-4-6 4z"/></Icon>;
const IMessage = (p) => <Icon {...p}><path d="M21 12a8 8 0 0 1-12.5 6.6L3 20l1.4-5.5A8 8 0 1 1 21 12z"/></Icon>;
const IHeart = (p) => <Icon {...p}><path d="M12 21s-7-4.5-9.5-9C.7 8.5 3 4 7 4c2 0 3.5 1 5 3 1.5-2 3-3 5-3 4 0 6.3 4.5 4.5 8-2.5 4.5-9.5 9-9.5 9z"/></Icon>;
const IShare = (p) => <Icon {...p}><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.6 10.5l6.8-4M8.6 13.5l6.8 4"/></Icon>;
const IChevronUp = (p) => <Icon {...p}><path d="M6 15l6-6 6 6"/></Icon>;
const IChevronDown = (p) => <Icon {...p}><path d="M6 9l6 6 6-6"/></Icon>;
const IMinus = (p) => <Icon {...p}><path d="M5 12h14"/></Icon>;

// ─── NAVBAR ─────────────────────────────────────────────────
const Navbar = () => {
  const links = [
    { label: '最新情報', href: '#', active: true },
    { label: '公司檢索', href: 'Career Scope Companies.html' },
    { label: '數據透視', href: 'Career Scope Salary Insights.html' },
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

// ─── TICKER ─────────────────────────────────────────────────
const TICKER_ITEMS = [
  { type: '面試', co: '台積電', role: '軟體工程師',   loc: '台北市', sal: 145000 },
  { type: '職場', co: 'Google 台灣', role: '產品經理', loc: '台北市', sal: 180000 },
  { type: '面試', co: 'LINE',     role: '前端工程師',  loc: '台北市', sal: 98000 },
  { type: '面試', co: '聯發科',   role: '硬體工程師',  loc: '新竹',   sal: 125000 },
  { type: '職場', co: '富邦金控', role: '理財專員',    loc: '台北市', sal: 65000 },
  { type: '面試', co: 'Appier',   role: '資料科學家',  loc: '台北市', sal: 105000 },
  { type: '職場', co: '玉山銀行', role: 'MA 儲備幹部', loc: '台北市', sal: 55000 },
  { type: '面試', co: 'Dcard',    role: '工程師',     loc: '台北市', sal: 92000 },
  { type: '職場', co: '鴻海',     role: '電子工程師',  loc: '土城',   sal: 58000 },
  { type: '面試', co: '日月光',   role: '製程整合',    loc: '高雄',   sal: 88000 },
];

const Ticker = () => {
  const items = [...TICKER_ITEMS, ...TICKER_ITEMS]; // duplicate for seamless loop
  return (
    <div className="bg-navy-950 text-white border-b border-white/10 overflow-hidden" data-screen-label="01 Ticker">
      <div className="max-w-[1320px] mx-auto px-8 h-12 flex items-center gap-5">
        {/* LIVE pill */}
        <div className="shrink-0 inline-flex items-center gap-2 px-2.5 h-7 rounded-md bg-rose-500/15 border border-rose-400/30 text-rose-200">
          <span className="w-1.5 h-1.5 rounded-full bg-rose-400 anim-blink"/>
          <span className="font-mono font-extrabold text-[10.5px] tracking-[0.22em]">LIVE</span>
        </div>
        <div className="shrink-0 font-mono text-[10.5px] tracking-[0.22em] text-white/55">JOB INTEL · 即時通報</div>

        {/* track */}
        <div className="flex-1 min-w-0 ticker-mask">
          <div className="ticker-track flex items-center gap-6 whitespace-nowrap">
            {items.map((it, i) => (
              <span key={i} className="inline-flex items-center gap-2.5 text-[13px] font-tc">
                <IFlame size={12} className="text-amber-300"/>
                <span className={`px-1.5 py-0.5 rounded text-[9.5px] font-bold tracking-wider
                  ${it.type === '面試' ? 'bg-violet-500/20 text-violet-200 border border-violet-400/30' : 'bg-emerald-500/20 text-emerald-200 border border-emerald-400/30'}`}>
                  {it.type}
                </span>
                <span className="font-bold text-white">{it.co}</span>
                <span className="text-white/65">·</span>
                <span className="text-white/80">{it.role}</span>
                <span className="text-white/55 inline-flex items-center gap-0.5"><IMapPin size={10}/>{it.loc}</span>
                <span className="font-mono font-extrabold text-sky2-300">NT${it.sal.toLocaleString()}</span>
                <span className="text-white/30 mx-2">|</span>
              </span>
            ))}
          </div>
        </div>

        <div className="shrink-0 font-mono text-[10.5px] tracking-[0.18em] text-white/45">
          UPDATED · <span className="text-emerald-300 font-bold">3 秒前</span>
        </div>
      </div>
    </div>
  );
};

// ─── HERO ───────────────────────────────────────────────────
const Hero = () => (
  <section className="relative hero-bg overflow-hidden" data-screen-label="02 Hero">
    <OrbitRings tone="#67D6FF" />
    <div className="absolute -top-24 -right-20 pointer-events-none"><StarCompass size={520} opacity={0.13} /></div>
    <div className="absolute -left-40 top-20 w-[420px] h-[420px] rounded-full pointer-events-none"
         style={{ background: 'radial-gradient(closest-side, rgba(0,52,175,0.45), transparent 70%)', filter: 'blur(40px)' }} />

    <div className="relative max-w-[1320px] mx-auto px-8 pt-12 pb-20 text-center">
      <Eyebrow><INews size={13} className="text-sky2-300" /><span className="font-mono text-[11px] tracking-[0.22em] ml-1">LATEST NEWS</span></Eyebrow>
      <h1 className="font-tc font-extrabold mt-6 text-white" style={{ fontSize: 64, lineHeight: 1.05, letterSpacing: '-0.025em' }}>
        最新 <span className="text-gradient-hero">職場情報</span>
      </h1>
      <p className="font-tc mt-5 mx-auto text-white/75 max-w-[640px]" style={{ fontSize: 17 }}>
        第一手面試心得 × 職場現況揭露 — 過去 7 天新增 <span className="text-sky2-300 font-bold">342</span> 篇匿名通報。
      </p>

      {/* meta strip */}
      <div className="mt-7 inline-flex items-center gap-5 px-5 py-2.5 rounded-2xl glass text-white/85">
        <span className="inline-flex items-center gap-2 text-[12.5px] font-tc"><span className="w-1.5 h-1.5 rounded-full bg-emerald-400 anim-blink"/>即時更新</span>
        <span className="w-px h-4 bg-white/20"/>
        <span className="inline-flex items-center gap-1.5 text-[12.5px] font-tc"><IUsers size={12}/>本週貢獻者 <span className="font-mono font-bold text-white">486</span></span>
        <span className="w-px h-4 bg-white/20"/>
        <span className="inline-flex items-center gap-1.5 text-[12.5px] font-tc"><ISparkle size={12} className="text-sky2-300"/>AI 篩選 · 移除廣告與灌水</span>
      </div>
    </div>

    <div className="absolute left-0 right-0 bottom-0 h-20 hero-fade pointer-events-none" />
  </section>
);

// ─── FILTER TAB BAR ─────────────────────────────────────────
const FilterTabs = ({ active, onTab }) => {
  const tabs = [
    { id: 'all',       label: '全部',     en: 'ALL',           count: 342, color: '#0034AF', bg: 'bg-career', tint: 'bg-mist' },
    { id: 'interview', label: '面試心得', en: 'INTERVIEWS',    count: 178, color: '#8B5CF6', tint: 'bg-violet-50' },
    { id: 'workplace', label: '職場現況', en: 'WORKPLACE',     count: 164, color: '#10B981', tint: 'bg-emerald-50' },
    { id: 'salary',    label: '薪資通報', en: 'SALARY',        count: 96,  color: '#F59E0B', tint: 'bg-amber-50' },
    { id: 'offer',     label: 'Offer 比較', en: 'OFFERS',     count: 42,  color: '#06B6D4', tint: 'bg-cyan-50' },
  ];
  return (
    <section className="max-w-[1320px] mx-auto px-8 -mt-10 relative z-10" data-screen-label="03 Filter Tabs">
      <div className="clean-card p-3 flex items-center gap-2 flex-wrap">
        {tabs.map(t => {
          const on = active === t.id;
          return (
            <button key={t.id} onClick={() => onTab(t.id)}
              className={`relative inline-flex items-center gap-2 h-11 px-4 rounded-xl font-tc font-bold text-[14px] transition
                ${on ? 'text-white' : 'text-navy-950/70 hover:bg-mist/60'}`}
              style={on ? { background: t.color, boxShadow: `0 12px 26px -10px ${t.color}88` } : undefined}>
              <span>{t.label}</span>
              <span className={`px-1.5 py-0.5 rounded font-mono text-[10.5px] font-bold
                ${on ? 'bg-white/20 text-white' : 'bg-navy-950/5 text-navy-950/55'}`}>
                {t.count}
              </span>
              <span className={`font-mono text-[9px] tracking-[0.18em] ${on ? 'text-white/65' : 'text-navy-950/35'}`}>
                {t.en}
              </span>
            </button>
          );
        })}
        <div className="ml-auto flex items-center gap-3 pr-2">
          {/* sort */}
          <div className="inline-flex items-center gap-2 text-[12.5px] font-tc text-navy-950/55">
            <span className="font-mono text-[10px] tracking-[0.18em] text-navy-950/40">SORT</span>
            <button className="inline-flex items-center gap-1 px-2.5 h-8 rounded-lg bg-mist text-career font-semibold">
              最新發布 <IArrow size={11} className="rotate-90"/>
            </button>
          </div>
          <div className="font-mono text-[12px] text-navy-950/55 font-bold">
            顯示 <span className="text-navy-950">12</span> / <span className="text-navy-950">342</span>
          </div>
        </div>
      </div>
    </section>
  );
};

// ─── POSTS ──────────────────────────────────────────────────
const POSTS = [
  { type: '面試', co: '台積電', role: '軟體工程師', loc: '新竹市', salary: 125000, bonus: '年終 3 個月 · 分紅 NT$800,000', date: '2026/05/12', excerpt: '面試共 3 關：第一關線上 LeetCode 中等難度 90 分鐘、第二關技術主管深聊系統設計、第三關 HR 對齊薪資與時程。整體偏算法與基礎扎實度。', logoBg: '#0034AF', logo: 'TSM', tenure: '新人 · 0-1 年', views: 4286, likes: 218 },
  { type: '面試', co: '聯發科', role: '硬體工程師', loc: '新竹科學園區', salary: 118000, bonus: '年終 4-6 個月 · 季績效獎金', date: '2026/05/10', excerpt: '一面英文自介 + Verilog 白板題，二面 RTL coding review + clock domain crossing 概念題，三面主管聊文化與 OKR。', logoBg: '#16A34A', logo: 'MTK', tenure: '中階 · 3-5 年', views: 3142, likes: 156 },
  { type: '職場', co: 'Google 台灣', role: '產品經理', loc: '台北市信義區', salary: 180000, bonus: '股票 RSU + 90% 健保', date: '2026/05/09', excerpt: '入職 18 個月觀察：跨國協作早晨會議多，但工作節奏可控。OKR 文化真的存在，主管會擋住雜事讓你 focus 在影響力大的專案。', logoBg: '#0EA5E9', logo: 'GG', tenure: '資深 · 5-8 年', views: 8421, likes: 412, hot: true },
  { type: '面試', co: 'LINE 台灣', role: '前端工程師', loc: '台北市內湖', salary: 98000, bonus: '年終 1.5 個月 + 績效獎金', date: '2026/05/08', excerpt: '四關：線上 codility（中等）、live coding React + TS、系統設計（前端架構與效能優化）、主管文化對齊。整體偏實作與架構思考。', logoBg: '#10B981', logo: 'LIN', tenure: '中階 · 3-5 年', views: 2856, likes: 142 },
  { type: '職場', co: '富邦銀行', role: '理財專員', loc: '台北市', salary: 65000, bonus: '業績獎金級距 1-6 萬', date: '2026/05/07', excerpt: '底薪不高但業績獎金大。客戶開發壓力強，季度沒達標會被約談。同事氛圍親切，主管會帶你跑客戶。新人首半年很關鍵。', logoBg: '#1D4ED8', logo: 'FBN', tenure: '新人 · 0-1 年', views: 1542, likes: 86 },
  { type: '職場', co: '鴻海精密', role: '電子工程師', loc: '新北市土城', salary: 58000, bonus: '年終 2.5 個月', date: '2026/05/06', excerpt: '製程改善、設備優化、客戶 audit 接待輪流。加班 hour 通常 40-50 小時/月。早出晚歸但加班費實在，月加會多 1.5 萬左右。', logoBg: '#0F172A', logo: 'FXC', tenure: '中階 · 3-5 年', views: 2148, likes: 98 },
  { type: '面試', co: '台灣大哥大', role: 'UX 設計師', loc: '台北市松山', salary: 72000, bonus: '年終 1.5 + 績效', date: '2026/05/05', excerpt: '兩輪：portfolio walkthrough 60 分鐘（被問非常深，包括資料分析與 metric 設定）、case study 設計題 + 主管文化面談。整體偏資深職務取向。', logoBg: '#7C3AED', logo: 'TWM', tenure: '中階 · 3-5 年', views: 1284, likes: 74 },
  { type: '面試', co: '玉山銀行', role: 'MA 儲備幹部', loc: '台北市信義', salary: 55000, bonus: '保證年薪 14 個月', date: '2026/05/04', excerpt: 'MA 招募流程：履歷 → 線上測驗（性向 + 邏輯）→ 群組面試 → 主管 + HR 終面。group case 模擬企金客戶評估，主管很注重團隊互動。', logoBg: '#059669', logo: 'ESN', tenure: '新人 · 0-1 年', views: 1925, likes: 102 },
  { type: '職場', co: '遠傳電信', role: '行銷企劃', loc: '台北市', salary: 52000, bonus: '年終 1-2 個月', date: '2026/05/03', excerpt: '部門氣氛輕鬆但專案推進慢。創意提案被多層主管刪改是常態。福利不錯（手機資費折扣 + 員工旅遊），缺點是薪資調整速度慢。', logoBg: '#EA580C', logo: 'FET', tenure: '中階 · 3-5 年', views: 962, likes: 48 },
  { type: '職場', co: 'momo 購物', role: '後端工程師', loc: '台北市內湖', salary: 88000, bonus: '年終 2 個月 + 績效獎金', date: '2026/05/02', excerpt: '電商系統穩定壓力大，雙 11 前兩個月加班強。tech stack Java + Spring + Kubernetes，會逼著你成長很快。會持續招人但流動率也不低。', logoBg: '#EC4899', logo: 'MMO', tenure: '中階 · 3-5 年', views: 2284, likes: 124 },
  { type: '面試', co: '緯創資通', role: '韌體工程師', loc: '新北市汐止', salary: 62000, bonus: '年終 2-3 個月', date: '2026/05/01', excerpt: '三關：線上技術筆試（C 語言 + RTOS 概念）、現場 white board coding、主管面談。整體技術深度不深但廣度要夠，會問 ARM 與 Linux kernel 相關。', logoBg: '#475569', logo: 'WIS', tenure: '新人 · 0-1 年', views: 856, likes: 42 },
  { type: '職場', co: '宏碁', role: '工業設計師', loc: '新北市汐止', salary: 58000, bonus: '年終 1.5 個月', date: '2026/04/30', excerpt: 'PC/NB 產品設計，會跟全球團隊合作。設計流程相對成熟，但決策層多，提案要過好幾關。整體偏 corporate 文化，福利穩定。', logoBg: '#22C55E', logo: 'ACR', tenure: '中階 · 3-5 年', views: 712, likes: 38 },
];

const typeStyle = (t) => t === '面試'
  ? { bg: 'bg-violet-100', fg: 'text-violet-700', dot: '#8B5CF6', light: 'rgba(139,92,246,0.10)' }
  : { bg: 'bg-emerald-100', fg: 'text-emerald-700', dot: '#10B981', light: 'rgba(16,185,129,0.10)' };

const PostCard = ({ p }) => {
  const ts = typeStyle(p.type);
  return (
    <article className="post-card p-5 flex flex-col">
      {/* header row */}
      <div className="flex items-start justify-between gap-3">
        <span className={`inline-flex items-center gap-1 px-2.5 h-6 rounded-md font-tc font-bold text-[11px] ${ts.bg} ${ts.fg}`}>
          <span className="w-1.5 h-1.5 rounded-full" style={{ background: ts.dot }}/>
          {p.type}心得
        </span>
        <div className="flex items-center gap-1">
          {p.hot && <span className="px-1.5 py-0.5 rounded text-[9.5px] font-bold tracking-wider text-white bg-gradient-to-r from-rose-500 to-orange-500">HOT</span>}
          <button className="w-7 h-7 rounded-md text-navy-950/35 hover:text-career hover:bg-mist flex items-center justify-center" aria-label="bookmark">
            <IBookmark size={13}/>
          </button>
        </div>
      </div>

      {/* company + role */}
      <div className="mt-4 flex items-center gap-3">
        <div className="w-11 h-11 rounded-xl flex items-center justify-center font-extrabold text-white text-[11px]"
             style={{ background: p.logoBg }}>
          {p.logo}
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="font-tc font-extrabold text-[16.5px] leading-snug truncate" style={{ color: '#2055E0' }}>
            {p.co} <span className="text-navy-950/35">·</span> <span className="text-navy-950">{p.role}</span>
          </h3>
          <div className="font-mono text-[10.5px] text-navy-950/45 mt-0.5 tracking-wide">{p.tenure}</div>
        </div>
      </div>

      {/* meta row */}
      <div className="mt-4 flex items-center gap-3 text-[12.5px] font-tc">
        <span className="inline-flex items-center gap-1 text-navy-950/70">
          <IMapPin size={12} className="text-career"/>{p.loc}
        </span>
        <span className="w-px h-3.5 bg-navy-950/15" />
        <span className="inline-flex items-center gap-1">
          <ICoin size={12} className="text-career"/>
          <span className="font-mono font-extrabold text-navy-950">NT${p.salary.toLocaleString()}</span>
          <span className="text-navy-950/45">/月</span>
        </span>
      </div>

      {/* bonus chip */}
      <div className="mt-2.5">
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11.5px] font-tc font-semibold"
              style={{ background: ts.light, color: '#0A1A3A' }}>
          <ISparkle size={11} style={{ color: ts.dot }}/>{p.bonus}
        </span>
      </div>

      {/* excerpt */}
      <p className="mt-4 font-tc text-navy-950/70 text-[13.5px] leading-relaxed line-clamp-3"
         style={{ display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
        「{p.excerpt}」
      </p>

      {/* footer */}
      <div className="mt-5 pt-4 border-t border-navy-950/8 flex items-center justify-between">
        <div className="flex items-center gap-3 text-[11.5px] text-navy-950/50 font-tc">
          <span className="inline-flex items-center gap-1"><IClock size={11}/>{p.date}</span>
          <span className="inline-flex items-center gap-1"><IUsers size={11}/>{p.views.toLocaleString()}</span>
          <span className="inline-flex items-center gap-1"><IHeart size={11}/>{p.likes}</span>
        </div>
        <a href="#" className="inline-flex items-center gap-1 text-career text-[13px] font-tc font-bold hover:underline">
          閱讀更多 <IArrow size={12}/>
        </a>
      </div>
    </article>
  );
};

const PostGrid = ({ activeTab }) => {
  // Optionally filter; for hi-fi we show all 12 to demonstrate the grid
  const filtered = activeTab === 'all' || !activeTab
    ? POSTS
    : POSTS.filter(p => (activeTab === 'interview' ? p.type === '面試' : activeTab === 'workplace' ? p.type === '職場' : true));
  return (
    <div className="grid grid-cols-3 gap-5">
      {filtered.map((p, i) => <PostCard key={i} p={p} />)}
    </div>
  );
};

const LoadMore = () => (
  <div className="mt-10 flex flex-col items-center gap-3">
    <button className="inline-flex items-center gap-2 h-12 px-6 rounded-xl border-2 border-career text-career font-tc font-extrabold text-[14.5px] bg-white hover:bg-career hover:text-white transition">
      載入更多 <span className="font-mono text-[12px] opacity-70">(330 篇)</span>
      <IChevronDown size={15}/>
    </button>
    <span className="font-mono text-[11px] tracking-[0.18em] text-navy-950/40">SHOWING 12 / 342</span>
  </div>
);

// ─── SIDEBAR ────────────────────────────────────────────────
const TrendingTags = () => {
  const tags = [
    { t: '台積電', n: 432, size: 'xl' },
    { t: '遠端工作', n: 318, size: 'lg' },
    { t: '分紅', n: 286, size: 'lg' },
    { t: '無經驗可', n: 174, size: 'md' },
    { t: '軟體工程師', n: 246, size: 'lg' },
    { t: '外派機會', n: 142, size: 'md' },
    { t: '不加班', n: 198, size: 'md' },
    { t: '面試筆試', n: 156, size: 'md' },
    { t: '年薪百萬', n: 224, size: 'lg' },
    { t: '新鮮人', n: 138, size: 'sm' },
    { t: 'AI', n: 96, size: 'sm' },
    { t: 'WFH', n: 82, size: 'sm' },
  ];
  const sizeClass = {
    xl: 'text-[18px] font-extrabold text-career',
    lg: 'text-[15px] font-bold text-career',
    md: 'text-[13px] font-semibold text-navy-950/85',
    sm: 'text-[11.5px] font-medium text-navy-950/60',
  };
  return (
    <div className="clean-card p-5">
      <div className="flex items-center gap-2">
        <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-orange-500 to-rose-500 text-white flex items-center justify-center shadow-lg shadow-orange-500/30">
          <IFlame size={15}/>
        </div>
        <div>
          <h3 className="font-tc font-extrabold text-navy-950 text-[15px]">熱門標籤</h3>
          <span className="font-mono text-[9.5px] tracking-[0.18em] text-navy-950/40">TRENDING TAGS · 本週</span>
        </div>
      </div>
      <div className="mt-4 flex flex-wrap gap-x-3 gap-y-2.5 items-baseline">
        {tags.map(tag => (
          <a href="#" key={tag.t} className={`inline-flex items-baseline gap-1 font-tc hover:underline ${sizeClass[tag.size]}`}>
            #{tag.t}
            <span className="font-mono text-[10px] font-normal text-navy-950/40">{tag.n}</span>
          </a>
        ))}
      </div>
    </div>
  );
};

const TopWeekly = () => {
  const items = [
    { rank: 1, name: '台積電',     delta: 28, dir: 'up',   logo: 'TSM', bg: '#0034AF' },
    { rank: 2, name: '聯發科',     delta: 19, dir: 'up',   logo: 'MTK', bg: '#16A34A' },
    { rank: 3, name: 'LINE 台灣',   delta: 15, dir: 'flat', logo: 'LIN', bg: '#10B981' },
    { rank: 4, name: 'Google 台灣', delta: 12, dir: 'up',   logo: 'GG',  bg: '#0EA5E9' },
    { rank: 5, name: '富邦金控',   delta: 9,  dir: 'down', logo: 'FBN', bg: '#1D4ED8' },
  ];
  const dirIcon = (d) => d === 'up'
    ? <IChevronUp size={11} className="text-emerald-500"/>
    : d === 'down' ? <IChevronDown size={11} className="text-rose-500"/>
    : <IMinus size={11} className="text-amber-500"/>;
  return (
    <div className="clean-card p-5">
      <div className="flex items-center gap-2">
        <div className="w-9 h-9 rounded-lg bg-mist text-career flex items-center justify-center"><ITrending size={15}/></div>
        <div>
          <h3 className="font-tc font-extrabold text-navy-950 text-[15px]">本週熱搜公司</h3>
          <span className="font-mono text-[9.5px] tracking-[0.18em] text-navy-950/40">TOP WEEKLY · 7 天</span>
        </div>
      </div>
      <ol className="mt-4 space-y-1.5">
        {items.map(it => (
          <li key={it.rank}>
            <a href="Career Scope Company Detail.html" className="flex items-center gap-3 p-2 rounded-lg hover:bg-mist/60 transition group">
              <span className={`w-7 h-7 rounded-md font-mono font-extrabold text-[12px] flex items-center justify-center
                ${it.rank === 1 ? 'bg-amber-100 text-amber-700' : it.rank === 2 ? 'bg-slate-100 text-slate-600' : it.rank === 3 ? 'bg-orange-100 text-orange-700' : 'bg-cool/60 text-navy-950/55'}`}>
                {it.rank}
              </span>
              <div className="w-8 h-8 rounded-lg text-white text-[10px] font-extrabold flex items-center justify-center" style={{ background: it.bg }}>{it.logo}</div>
              <div className="flex-1 min-w-0">
                <div className="font-tc font-bold text-navy-950 text-[13.5px] truncate" style={{ color: '#2055E0' }}>{it.name}</div>
                <div className="font-mono text-[10px] text-navy-950/45 mt-0.5 inline-flex items-center gap-0.5">
                  {dirIcon(it.dir)}
                  <span className={it.dir === 'up' ? 'text-emerald-600' : it.dir === 'down' ? 'text-rose-500' : 'text-amber-600'}>
                    +{it.delta} 則
                  </span>
                </div>
              </div>
              <IArrow size={11} className="text-navy-950/30 group-hover:text-career group-hover:translate-x-0.5 transition"/>
            </a>
          </li>
        ))}
      </ol>
    </div>
  );
};

const ShareYourStory = () => (
  <div className="rounded-2xl p-6 text-white relative overflow-hidden hero-bg">
    <OrbitRings tone="#67D6FF" />
    <div className="absolute -right-8 -top-6 opacity-25"><StarCompass size={160}/></div>
    <div className="relative">
      <div className="inline-flex items-center gap-1.5 px-2 h-6 rounded-full bg-white/20 backdrop-blur text-[10.5px] font-tc font-bold tracking-wide">
        <ISparkle size={11} className="text-sky2-300"/> 加入 Career Scope 社群
      </div>
      <h3 className="font-tc font-extrabold text-[20px] mt-3 leading-snug">分享你的<br/>職場故事</h3>
      <p className="font-tc text-white/75 text-[12.5px] mt-2 leading-relaxed">幫助更多人做出更好的選擇 — 你的一篇心得，可能改變某個人的職涯。</p>
      <button className="mt-4 h-10 w-full rounded-xl bg-white text-navy-950 font-tc font-extrabold text-[13.5px] inline-flex items-center justify-center gap-1.5 hover:bg-sky2-100">
        立即分享 <IArrow size={13}/>
      </button>
      <div className="mt-3 flex items-center justify-between text-[11px] font-tc text-white/65">
        <span className="inline-flex items-center gap-1"><ICheck size={11} className="text-emerald-300"/>匿名保護</span>
        <span className="inline-flex items-center gap-1"><ISparkle size={11} className="text-sky2-300"/>累積貢獻值</span>
      </div>
    </div>
  </div>
);

const EditorPicks = () => (
  <div className="clean-card p-5">
    <div className="flex items-center gap-2">
      <div className="w-9 h-9 rounded-lg bg-amber-100 text-amber-700 flex items-center justify-center"><IStar size={15}/></div>
      <div>
        <h3 className="font-tc font-extrabold text-navy-950 text-[15px]">編輯精選</h3>
        <span className="font-mono text-[9.5px] tracking-[0.18em] text-navy-950/40">EDITOR'S PICKS · 必讀</span>
      </div>
    </div>
    <ul className="mt-4 space-y-3">
      {[
        { t: '2026 半導體業薪資全揭密：分紅怎麼算？', d: '完整解析台積電、聯發科、日月光分紅機制' },
        { t: '外商 PM 面試的 5 個必考題型', d: 'Google、Meta、Amazon 三家面試官的真心話' },
        { t: '從新人到 P4：軟體工程師職涯地圖', d: '5 位資深工程師談跳槽時機與薪資 leverage' },
      ].map((it, i) => (
        <li key={i}>
          <a href="#" className="block group">
            <div className="flex items-baseline gap-2">
              <span className="font-mono text-[10.5px] font-extrabold text-career w-4">{String(i+1).padStart(2,'0')}</span>
              <div className="flex-1 min-w-0">
                <div className="font-tc font-bold text-navy-950 text-[13.5px] leading-snug group-hover:text-career line-clamp-2">{it.t}</div>
                <div className="font-tc text-[11.5px] text-navy-950/50 mt-0.5">{it.d}</div>
              </div>
            </div>
          </a>
        </li>
      ))}
    </ul>
  </div>
);

const NewsletterCard = () => (
  <div className="rounded-2xl p-5 bg-white border border-cool/80">
    <div className="flex items-center gap-2 mb-2">
      <div className="w-9 h-9 rounded-lg bg-mist text-career flex items-center justify-center"><INews size={15}/></div>
      <div>
        <h3 className="font-tc font-extrabold text-navy-950 text-[14.5px]">每週情報摘要</h3>
        <span className="font-mono text-[9.5px] tracking-[0.18em] text-navy-950/40">WEEKLY NEWSLETTER</span>
      </div>
    </div>
    <p className="font-tc text-navy-950/65 text-[12.5px] mt-1.5 leading-relaxed">每週一早晨，10 則精選職場情報寄到你的信箱。</p>
    <div className="mt-3 flex items-center gap-1.5 p-1 rounded-xl bg-mist/60 border border-cool">
      <input className="flex-1 h-9 bg-transparent outline-none text-[12.5px] font-tc text-navy-950 placeholder:text-navy-950/40 px-2" placeholder="name@example.com" />
      <button className="h-9 px-3 rounded-lg bg-career text-white font-tc font-bold text-[12px]">訂閱</button>
    </div>
    <div className="mt-2 font-mono text-[10px] text-navy-950/40 inline-flex items-center gap-1">
      <ICheck size={10}/> 6.8 萬位 Career Scope 讀者已訂閱
    </div>
  </div>
);

// ─── MAIN BODY ──────────────────────────────────────────────
const NewsBody = ({ activeTab }) => (
  <section className="max-w-[1320px] mx-auto px-8 mt-8 mb-16" data-screen-label="04 News Body">
    <div className="grid grid-cols-10 gap-7">
      <div className="col-span-7">
        <PostGrid activeTab={activeTab}/>
        <LoadMore />
      </div>
      <aside className="col-span-3 space-y-5">
        <TrendingTags />
        <TopWeekly />
        <ShareYourStory />
        <EditorPicks />
        <NewsletterCard />
      </aside>
    </div>
  </section>
);

Object.assign(window, { Navbar, Ticker, Hero, FilterTabs, NewsBody });
