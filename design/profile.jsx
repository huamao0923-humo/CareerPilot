// User profile page

// Extra icons
const IPenLine = (p) => <Icon {...p}><path d="M12 20h9"/><path d="M16.5 3.5l4 4L7 21H3v-4z"/></Icon>;
const ITrash = (p) => <Icon {...p}><path d="M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><path d="M5 6l1 14a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2l1-14"/><path d="M10 11v6M14 11v6"/></Icon>;
const ICalendar = (p) => <Icon {...p}><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/></Icon>;
const IBell = (p) => <Icon {...p}><path d="M18 16v-5a6 6 0 0 0-12 0v5l-2 3h16z"/><path d="M9 19a3 3 0 0 0 6 0"/></Icon>;
const IChevronDown = (p) => <Icon {...p}><path d="M6 9l6 6 6-6"/></Icon>;
const ILock = (p) => <Icon {...p}><rect x="4" y="10" width="16" height="11" rx="2"/><path d="M7 10V7a5 5 0 0 1 10 0v3"/></Icon>;
const ILogout = (p) => <Icon {...p}><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="M14 17l5-5-5-5"/><path d="M19 12H9"/></Icon>;
const ISettings = (p) => <Icon {...p}><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 0 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 0 1-4 0v-.1a1.7 1.7 0 0 0-1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 0 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 0 1 0-4h.1a1.7 1.7 0 0 0 1.5-1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 0 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3 1.7 1.7 0 0 0 1-1.5V3a2 2 0 0 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 0 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8 1.7 1.7 0 0 0 1.5 1H21a2 2 0 0 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></Icon>;
const IShield = (p) => <Icon {...p}><path d="M12 2l8 3v6c0 5-3.5 9-8 11-4.5-2-8-6-8-11V5z"/></Icon>;
const ICoin = (p) => <Icon {...p}><circle cx="12" cy="12" r="9"/><path d="M12 7v10"/><path d="M9.5 9.5h4a1.8 1.8 0 0 1 0 3.5h-3a1.8 1.8 0 0 0 0 3.5h4"/></Icon>;
const IThumbsUp = (p) => <Icon {...p}><path d="M7 22V11M2 13v7a2 2 0 0 0 2 2h13.5a2 2 0 0 0 2-1.4l2.3-8a2 2 0 0 0-2-2.6H14L15 5a3 3 0 0 0-3-3l-5 9z"/></Icon>;
const IMessage = (p) => <Icon {...p}><path d="M21 12a8 8 0 0 1-12.5 6.6L3 20l1.4-5.5A8 8 0 1 1 21 12z"/></Icon>;
const IDownload = (p) => <Icon {...p}><path d="M12 3v12"/><path d="M7 10l5 5 5-5"/><path d="M4 21h16"/></Icon>;
const IExternal = (p) => <Icon {...p}><path d="M9 5h10v10"/><path d="M19 5L9 15"/><path d="M14 19H5V10"/></Icon>;
const IClock = (p) => <Icon {...p}><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></Icon>;
const IThumbsDown = (p) => <Icon {...p}><path d="M17 2v11M22 11V4a2 2 0 0 0-2-2H6.5a2 2 0 0 0-2 1.4L2.2 11.4A2 2 0 0 0 4.2 14H10L9 19a3 3 0 0 0 3 3l5-9z"/></Icon>;
const IBriefcase = (p) => <Icon {...p}><rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2"/><path d="M3 13h18"/></Icon>;

// ─── NAVBAR (logged-in state) ───────────────────────────────
const Navbar = () => {
  const links = [
    { label: '最新情報', href: 'Career Scope Latest News.html' },
    { label: '公司檢索', href: 'Career Scope Companies.html' },
    { label: '數據透視', href: 'Career Scope Salary Insights.html' },
    { label: '求職策略', href: 'Career Scope Strategy Room.html' },
  ];
  return (
    <header className="sticky top-0 z-50 frost-nav border-b border-navy-950/8">
      <div className="max-w-[1320px] mx-auto h-[72px] px-8 flex items-center justify-between">
        <a href="Career Scope Landing.html"><Logo size={34} /></a>
        <nav className="flex items-center gap-1">
          {links.map(l => (
            <a key={l.label} href={l.href} className="relative px-4 h-10 inline-flex items-center text-[14.5px] font-semibold rounded-lg text-navy-950/70 hover:text-navy-950">
              <span className="font-tc">{l.label}</span>
            </a>
          ))}
          <span className="mx-2 h-5 w-px bg-navy-950/10" />
          <a href="#" className="px-3 h-10 inline-flex items-center text-[13px] text-navy-950/50 hover:text-navy-950 font-medium">企業客戶</a>
        </nav>
        <div className="flex items-center gap-2">
          {/* notif */}
          <button className="relative w-10 h-10 rounded-lg hover:bg-mist text-navy-950/65 flex items-center justify-center" aria-label="notifications">
            <IBell size={17}/>
            <span className="absolute top-1.5 right-2 w-2 h-2 rounded-full bg-rose-500 ring-2 ring-white"/>
          </button>
          {/* T-Coins */}
          <div className="hidden md:flex items-center gap-1.5 px-2.5 h-10 rounded-lg bg-amber-50 border border-amber-200 text-amber-700">
            <ICoin size={13}/>
            <span className="font-mono font-extrabold text-[13px]">248</span>
            <span className="font-tc text-[11px]">T-Coins</span>
          </div>
          {/* user menu */}
          <button className="flex items-center gap-2 pl-1 pr-3 h-10 rounded-full hover:bg-mist transition">
            <span className="w-8 h-8 rounded-full bg-gradient-to-br from-career to-sky2-400 text-white font-extrabold text-[13px] flex items-center justify-center">
              W
            </span>
            <span className="font-tc font-bold text-navy-950 text-[13px]">王小明</span>
            <IChevronDown size={13} className="text-navy-950/55"/>
          </button>
        </div>
      </div>
    </header>
  );
};

// ─── PROFILE HEADER CARD ────────────────────────────────────
const ProfileHeader = () => (
  <section className="relative max-w-[1320px] mx-auto px-8 pt-10" data-screen-label="01 Profile Header">
    {/* breadcrumb / state pill */}
    <div className="mb-4 flex items-center gap-3">
      <span className="state-pill">MY PROFILE · 個人檔案</span>
      <span className="font-mono text-[11px] tracking-[0.18em] text-navy-950/35">SINCE 2024 · 752 days · 248 T-Coins</span>
    </div>

    <article className="clean-card p-8">
      <div className="flex items-start justify-between flex-wrap gap-6">
        {/* left */}
        <div className="flex items-center gap-5">
          {/* avatar */}
          <div className="relative">
            <div className="w-[88px] h-[88px] rounded-full bg-gradient-to-br from-career to-sky2-400 text-white flex items-center justify-center font-extrabold shadow-glow"
                 style={{ fontSize: 38, letterSpacing: '-0.01em' }}>
              W
            </div>
            <span className="absolute bottom-1 right-1 w-5 h-5 rounded-full bg-emerald-500 ring-4 ring-white" title="online"/>
          </div>

          <div>
            <div className="flex items-center gap-3">
              <h1 className="font-tc font-extrabold text-navy-950" style={{ fontSize: 28, letterSpacing: '-0.02em' }}>
                王小明
              </h1>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 text-[11px] font-tc font-bold border border-emerald-200">
                <ICheck size={11}/> 已驗證
              </span>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-50 text-amber-700 text-[11px] font-tc font-bold border border-amber-200">
                <ISparkle size={11}/> 等級 LV.4 · 達人
              </span>
            </div>
            <div className="mt-1.5 font-tc text-career text-[15px] font-semibold inline-flex items-center gap-1.5">
              <IBriefcase size={14}/>軟體工程師 <span className="text-navy-950/35">·</span>
              <a href="Career Scope Company Detail.html" className="hover:underline">台積電</a>
            </div>
            <div className="mt-2.5 flex items-center flex-wrap gap-4 text-[12.5px] font-tc text-navy-950/55">
              <span className="inline-flex items-center gap-1.5"><ICalendar size={12}/>2024 年 3 月加入 · 滿 752 天</span>
              <span className="inline-flex items-center gap-1.5"><IMapPin size={12}/>新竹科學園區</span>
              <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-amber-50 text-amber-700 font-bold">
                <ICoin size={12}/> T-Coins <span className="font-mono">248</span>
              </span>
            </div>
          </div>
        </div>

        {/* right: completeness + actions */}
        <div className="flex-1 min-w-[320px] max-w-[480px]">
          <div className="flex items-center justify-between mb-2">
            <span className="font-tc text-[12.5px] font-bold text-navy-950 inline-flex items-center gap-1.5">
              <ITarget size={13} className="text-career"/>個人檔案完整度
            </span>
            <span className="font-mono font-extrabold text-career text-[15px]">78%</span>
          </div>
          <div className="bar" style={{ height: 10 }}>
            <span style={{ width: '78%', background: 'linear-gradient(90deg, #0034AF, #2DB4FF)' }}/>
          </div>
          <div className="mt-2 font-tc text-[11.5px] text-navy-950/55">
            完成「填寫薪資資訊」可獲得 <span className="text-amber-600 font-bold">+30 T-Coins</span> · 解鎖更多進階數據
          </div>

          <div className="mt-4 flex items-center gap-2">
            <button className="inline-flex items-center gap-1.5 h-10 px-4 rounded-xl bg-career text-white text-[13px] font-tc font-bold hover:bg-career-500">
              <IPenLine size={13}/>編輯個人檔案
            </button>
            <button className="inline-flex items-center gap-1.5 h-10 px-3.5 rounded-xl border border-cool bg-white text-navy-950/70 text-[13px] font-tc font-semibold hover:border-career hover:text-career">
              <IDownload size={13}/>匯出我的資料
            </button>
            <button className="w-10 h-10 rounded-xl border border-cool bg-white text-navy-950/55 hover:border-career hover:text-career inline-flex items-center justify-center" aria-label="share">
              <IExternal size={14}/>
            </button>
          </div>
        </div>
      </div>
    </article>
  </section>
);

// ─── STATS ROW ──────────────────────────────────────────────
const CareerStats = () => {
  const items = [
    { en: 'POSTS · 發布情報', l: '發布情報',     v: '7',   sub: '篇 · 過去 12 個月', color: '#0034AF', tone: 'rgba(0,52,175,0.10)', icon: <IPenLine size={18}/> },
    { en: 'COMPANIES · 評論公司', l: '評論公司', v: '5',   sub: '家 · 含 1 家半導體', color: '#2DB4FF', tone: 'rgba(45,180,255,0.12)', icon: <IBuilding size={18}/> },
    { en: 'T-COINS · 累積貢獻值', l: '累積貢獻值', v: '248', sub: '點 · 排名 Top 12%', color: '#F59E0B', tone: 'rgba(245,158,11,0.10)', icon: <ICoin size={18}/> },
    { en: 'HELPFUL · 被收藏', l: '被收藏次數', v: '1,284', sub: '次 · 你的內容很受歡迎', color: '#10B981', tone: 'rgba(16,185,129,0.10)', icon: <IThumbsUp size={18}/> },
  ];
  return (
    <section className="relative max-w-[1320px] mx-auto px-8 mt-6" data-screen-label="02 Stats">
      <div className="grid grid-cols-4 gap-5">
        {items.map(s => (
          <article key={s.l} className="stat-card p-5">
            <div className="absolute top-0 bottom-0 left-0 w-1.5" style={{ background: `linear-gradient(180deg, ${s.color}, ${s.color}66)` }}/>
            <div className="flex items-start justify-between">
              <div className="w-11 h-11 rounded-xl flex items-center justify-center text-white"
                   style={{ background: s.color, boxShadow: `0 10px 24px -10px ${s.color}` }}>
                {s.icon}
              </div>
              <span className="font-mono text-[10px] tracking-[0.20em]" style={{ color: s.color }}>{s.en}</span>
            </div>
            <div className="mt-4 font-mono font-extrabold text-navy-950 leading-none" style={{ fontSize: 36, letterSpacing: '-0.02em' }}>
              {s.v}
            </div>
            <div className="font-tc text-navy-950/55 text-[12.5px] mt-2">{s.sub}</div>
          </article>
        ))}
      </div>
    </section>
  );
};

// ─── TAB NAVIGATION ─────────────────────────────────────────
const TabBar = ({ active, onTab, badge }) => {
  const tabs = [
    { id: 'reviews', label: '我的評價', en: 'REVIEWS',  count: 5 },
    { id: 'salary',  label: '我的薪資', en: 'SALARY',   count: 3 },
    { id: 'saved',   label: '收藏清單', en: 'SAVED',    count: 24 },
    { id: 'settings', label: '帳號設定', en: 'SETTINGS' },
  ];
  return (
    <div className="mt-8 max-w-[1320px] mx-auto px-8">
      <div className="border-b border-navy-950/10 flex items-end justify-between">
        <div className="flex items-end gap-1">
          {tabs.map(t => {
            const on = active === t.id;
            return (
              <button key={t.id} onClick={() => onTab(t.id)}
                className={`relative inline-flex items-end gap-2 px-4 h-12 font-tc font-bold text-[14px]
                  ${on ? 'text-career tab-active' : 'text-navy-950/55 hover:text-navy-950'}`}>
                {t.label}
                {t.count != null && (
                  <span className={`px-1.5 py-0.5 mb-2 rounded font-mono text-[10.5px]
                    ${on ? 'bg-mist text-career' : 'bg-navy-950/5 text-navy-950/45'}`}>{t.count}</span>
                )}
                <span className={`font-mono text-[9px] tracking-[0.18em] mb-3 ${on ? 'text-career/70' : 'text-navy-950/35'}`}>{t.en}</span>
              </button>
            );
          })}
        </div>
        {badge && (
          <span className="state-pill mb-2">{badge}</span>
        )}
      </div>
    </div>
  );
};

// ─── 我的評價 TAB ───────────────────────────────────────────
const REVIEWS = [
  {
    co: '聯發科技', en: 'MediaTek', logo: 'MTK', bg: '#16A34A',
    role: '硬體工程師', date: '2024 / 11 / 28', type: '職場現況', rating: 4.0,
    headline: '整體而言是個不錯的工作環境，薪資有競爭力',
    pros: '工程師等級扎實 · 訓練資源多 · 主管會願意培養新人。',
    cons: '部門間溝通較傳統 · 晚上偶爾需要 oncall。',
    metrics: { 薪資: 86, 環境: 78, 成長: 84, WLB: 68 },
    helpful: 84, replies: 12,
    visibility: 'public',
  },
  {
    co: '台積電', en: 'TSMC', logo: 'TSM', bg: '#0034AF',
    role: '軟體工程師', date: '2024 / 09 / 15', type: '面試心得', rating: 4.8,
    headline: '三關面試流程完整 — 算法深、薪資漂亮',
    pros: '面試題目偏 LeetCode 中等 · 系統設計題目實際 · HR 很 transparent。',
    cons: '面試到 offer 等了 5 週 · 心臟要強。',
    metrics: { 薪資: 92, 環境: 85, 成長: 95, WLB: 60 },
    helpful: 412, replies: 56, featured: true,
    visibility: 'public',
  },
  {
    co: 'LINE 台灣', en: 'LINE Taiwan', logo: 'LIN', bg: '#10B981',
    role: '前端工程師', date: '2024 / 06 / 02', type: '職場現況', rating: 4.5,
    headline: '前端技術 stack 新、跨國協作多',
    pros: 'React + TypeScript · 跟日韓團隊 daily standup · 文化開放。',
    cons: '英文與日文壓力存在 · 部門間目標對齊偶爾耗時。',
    metrics: { 薪資: 82, 環境: 88, 成長: 86, WLB: 78 },
    helpful: 156, replies: 18,
    visibility: 'public',
  },
];

const typeStyle = (t) => t === '面試心得'
  ? { bg: 'bg-violet-100', fg: 'text-violet-700', dot: '#8B5CF6' }
  : { bg: 'bg-emerald-100', fg: 'text-emerald-700', dot: '#10B981' };

const ReviewItem = ({ r }) => {
  const ts = typeStyle(r.type);
  return (
    <article className="review-card p-6">
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl flex items-center justify-center text-white font-extrabold text-[12px]"
               style={{ background: r.bg }}>
            {r.logo}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <a href="Career Scope Company Detail.html" className="font-tc font-extrabold text-[17px] hover:underline" style={{ color: '#2055E0' }}>{r.co}</a>
              <span className="font-tc text-navy-950/40">·</span>
              <span className="font-tc text-navy-950 text-[14px]">{r.role}</span>
              {r.featured && (
                <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[9.5px] font-bold tracking-wider text-white bg-gradient-to-r from-rose-500 to-orange-500">
                  <IStar size={9}/>FEATURED
                </span>
              )}
            </div>
            <div className="font-mono text-[10.5px] text-navy-950/45 mt-0.5 tracking-wide">
              {r.en} · 發布於 {r.date}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <span className={`inline-flex items-center gap-1 px-2 h-6 rounded-md font-tc font-bold text-[11px] ${ts.bg} ${ts.fg}`}>
            <span className="w-1.5 h-1.5 rounded-full" style={{ background: ts.dot }}/>{r.type}
          </span>
          <button className="w-8 h-8 rounded-lg hover:bg-career/10 text-navy-950/45 hover:text-career inline-flex items-center justify-center" aria-label="edit">
            <IPenLine size={14}/>
          </button>
          <button className="w-8 h-8 rounded-lg hover:bg-rose-50 text-navy-950/45 hover:text-rose-600 inline-flex items-center justify-center" aria-label="delete">
            <ITrash size={14}/>
          </button>
        </div>
      </div>

      {/* star rating */}
      <div className="mt-4 flex items-center gap-2">
        <div className="flex items-center gap-0.5">
          {Array.from({length:5}).map((_,i) => (
            <IStar key={i} size={14} className={i < Math.round(r.rating) ? 'text-amber-400' : 'text-navy-950/15'} fill={i < Math.round(r.rating) ? 'currentColor' : 'none'}/>
          ))}
        </div>
        <span className="font-mono font-extrabold text-navy-950 text-[13.5px]">{r.rating}</span>
        <span className="text-navy-950/45 font-tc text-[12px]">/ 5.0</span>
      </div>

      {/* headline */}
      <h3 className="font-tc font-extrabold mt-3 text-[16px]" style={{ color: '#1B57E0' }}>
        「{r.headline}」
      </h3>

      {/* metrics */}
      <div className="mt-4 grid grid-cols-4 gap-3">
        {Object.entries(r.metrics).map(([k,v]) => (
          <div key={k}>
            <div className="flex items-baseline justify-between mb-1">
              <span className="font-tc text-[11px] text-navy-950/60">{k}</span>
              <span className="font-mono text-[11px] font-bold text-navy-950">{v}</span>
            </div>
            <div className="bar" style={{ height: 4 }}>
              <span style={{ width: `${v}%`, background: v >= 85 ? '#10B981' : v >= 70 ? '#0034AF' : v >= 55 ? '#F59E0B' : '#EF4444' }}/>
            </div>
          </div>
        ))}
      </div>

      {/* pros/cons compact */}
      <div className="mt-4 grid grid-cols-2 gap-3">
        <div className="flex items-start gap-2 p-3 rounded-lg" style={{ background: 'rgba(16,185,129,0.06)', border: '1px solid rgba(16,185,129,0.16)' }}>
          <IThumbsUp size={13} className="text-emerald-600 mt-0.5 shrink-0"/>
          <span className="font-tc text-[12.5px] text-navy-950/80 leading-snug">{r.pros}</span>
        </div>
        <div className="flex items-start gap-2 p-3 rounded-lg" style={{ background: 'rgba(244,63,94,0.05)', border: '1px solid rgba(244,63,94,0.16)' }}>
          <IThumbsDown size={13} className="text-rose-600 mt-0.5 shrink-0"/>
          <span className="font-tc text-[12.5px] text-navy-950/80 leading-snug">{r.cons}</span>
        </div>
      </div>

      {/* footer */}
      <div className="mt-5 pt-4 border-t border-navy-950/8 flex items-center justify-between">
        <div className="flex items-center gap-4 text-[12px] text-navy-950/55 font-tc">
          <span className="inline-flex items-center gap-1"><IThumbsUp size={12}/>{r.helpful} 有幫助</span>
          <span className="inline-flex items-center gap-1"><IMessage size={12}/>{r.replies} 則回覆</span>
          <span className="inline-flex items-center gap-1 text-emerald-600 font-bold"><ICheck size={12}/>{r.visibility === 'public' ? '公開' : '私人'}</span>
        </div>
        <a href="#" className="text-career text-[12.5px] font-tc font-bold inline-flex items-center gap-1 hover:underline">
          檢視完整評價 <IArrow size={12}/>
        </a>
      </div>
    </article>
  );
};

const ReviewsTab = () => (
  <section className="relative max-w-[1320px] mx-auto px-8 mt-6" data-screen-label="03 Reviews Tab">
    <div className="flex items-center justify-between mb-5">
      <div>
        <h2 className="font-tc font-extrabold text-navy-950" style={{ fontSize: 22, letterSpacing: '-0.01em' }}>我發布的評價</h2>
        <p className="font-tc text-navy-950/55 text-[13px] mt-1">共 3 則公開 · 被收藏 1,284 次 · 累積 248 T-Coins</p>
      </div>
      <div className="flex items-center gap-2">
        <select className="h-9 px-3 pr-8 rounded-lg bg-white border border-cool text-[12.5px] font-tc font-semibold text-navy-950/70 appearance-none cursor-pointer"
                style={{ backgroundImage: "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='12' height='8' viewBox='0 0 12 8'><path fill='%23475569' d='M0 0h12L6 8z'/></svg>\")", backgroundRepeat: 'no-repeat', backgroundPosition: 'right 10px center' }}>
          <option>排序 · 最新</option>
          <option>排序 · 最熱門</option>
          <option>排序 · 評分高 → 低</option>
        </select>
        <button className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg bg-career text-white text-[13px] font-tc font-bold hover:bg-career-500">
          <IPenLine size={13}/>撰寫新評價
        </button>
      </div>
    </div>
    <div className="space-y-4">
      {REVIEWS.map((r, i) => <ReviewItem key={i} r={r} />)}
    </div>
  </section>
);

// ─── 帳號設定 TAB ───────────────────────────────────────────
const Toggle = ({ on, onChange }) => (
  <button onClick={() => onChange(!on)} className={`toggle ${on ? 'on' : ''}`} aria-pressed={on}/>
);

const PersonalInfoCard = () => (
  <article className="clean-card p-7">
    <div className="flex items-center gap-3">
      <div className="w-10 h-10 rounded-lg bg-mist text-career flex items-center justify-center"><IUsers size={16}/></div>
      <div>
        <h3 className="font-tc font-extrabold text-navy-950 text-[16px]">個人資訊</h3>
        <div className="font-mono text-[10px] tracking-[0.22em] text-navy-950/40 mt-0.5">PERSONAL INFO</div>
      </div>
      <span className="ml-auto inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 text-[10.5px] font-tc font-bold">
        <ICheck size={11}/> 已同步
      </span>
    </div>
    <div className="mt-6 grid grid-cols-2 gap-5">
      <div>
        <label className="font-tc font-bold text-navy-950 text-[12px] inline-block mb-1.5">暱稱（公開顯示）</label>
        <input className="field" defaultValue="王小明"/>
      </div>
      <div>
        <label className="font-tc font-bold text-navy-950 text-[12px] inline-block mb-1.5">職稱</label>
        <input className="field" defaultValue="軟體工程師"/>
      </div>
      <div>
        <label className="font-tc font-bold text-navy-950 text-[12px] inline-block mb-1.5">Email 信箱</label>
        <div className="flex items-center gap-2">
          <input className="field" defaultValue="alex.chen@gmail.com" readOnly/>
          <button className="h-11 px-3 rounded-lg border border-cool bg-white text-navy-950/65 text-[12.5px] font-tc font-semibold hover:border-career hover:text-career whitespace-nowrap">
            變更
          </button>
        </div>
      </div>
      <div>
        <label className="font-tc font-bold text-navy-950 text-[12px] inline-block mb-1.5">所在地</label>
        <select className="field appearance-none" defaultValue="新竹市">
          <option>台北市</option><option>新北市</option><option>新竹市</option><option>台中市</option><option>高雄市</option>
        </select>
      </div>
      <div className="col-span-2">
        <label className="font-tc font-bold text-navy-950 text-[12px] inline-block mb-1.5">自我介紹（公開顯示）</label>
        <textarea className="field py-2.5" style={{ height: 80 }}
                  defaultValue="台積電軟體工程師，專注於 SRE 與系統設計。樂於分享面試與職場經驗，希望幫助其他工程師做出更好的決策。"/>
      </div>
    </div>
    <div className="mt-5 pt-5 border-t border-navy-950/8 flex items-center justify-between">
      <span className="font-tc text-[11.5px] text-navy-950/55">最後更新 · 2024 / 11 / 28 22:14</span>
      <div className="flex items-center gap-2">
        <button className="h-10 px-4 rounded-lg border border-cool text-navy-950/65 text-[13px] font-tc font-semibold hover:border-career hover:text-career">取消</button>
        <button className="h-10 px-5 rounded-lg bg-career text-white text-[13px] font-tc font-bold hover:bg-career-500 inline-flex items-center gap-1.5">
          <ICheck size={13}/>儲存變更
        </button>
      </div>
    </div>
  </article>
);

const SecurityCard = () => (
  <article className="clean-card p-7">
    <div className="flex items-center gap-3">
      <div className="w-10 h-10 rounded-lg bg-mist text-career flex items-center justify-center"><IShield size={16}/></div>
      <div>
        <h3 className="font-tc font-extrabold text-navy-950 text-[16px]">帳號安全</h3>
        <div className="font-mono text-[10px] tracking-[0.22em] text-navy-950/40 mt-0.5">SECURITY · 上次登入 5 分鐘前</div>
      </div>
      <span className="ml-auto inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-50 text-amber-700 text-[10.5px] font-tc font-bold">
        <IAlertCircle size={11}/> 建議啟用 2FA
      </span>
    </div>
    <div className="mt-6 space-y-5">
      <div className="grid grid-cols-3 gap-4">
        <div>
          <label className="font-tc font-bold text-navy-950 text-[12px] inline-block mb-1.5">現有密碼</label>
          <input className="field" type="password" defaultValue="••••••••••••"/>
        </div>
        <div>
          <label className="font-tc font-bold text-navy-950 text-[12px] inline-block mb-1.5">新密碼</label>
          <input className="field" type="password" placeholder="至少 8 個字元"/>
        </div>
        <div>
          <label className="font-tc font-bold text-navy-950 text-[12px] inline-block mb-1.5">確認新密碼</label>
          <input className="field" type="password" placeholder="再次輸入新密碼"/>
        </div>
      </div>

      {/* 2FA + sessions */}
      <div className="grid grid-cols-2 gap-4 pt-4 border-t border-navy-950/8">
        <div className="flex items-center justify-between p-4 rounded-xl bg-mist/40 border border-cool/80">
          <div className="flex items-start gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-white text-career flex items-center justify-center"><ILock size={14}/></div>
            <div>
              <div className="font-tc font-bold text-navy-950 text-[13.5px]">兩步驟驗證 (2FA)</div>
              <div className="font-tc text-navy-950/55 text-[11.5px] mt-0.5">啟用後可獲得 <span className="text-amber-600 font-bold">+10 T-Coins</span></div>
            </div>
          </div>
          <Toggle on={false} onChange={() => {}}/>
        </div>
        <div className="flex items-center justify-between p-4 rounded-xl bg-mist/40 border border-cool/80">
          <div className="flex items-start gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-white text-career flex items-center justify-center"><ILogout size={14}/></div>
            <div>
              <div className="font-tc font-bold text-navy-950 text-[13.5px]">其他裝置 · 2 個</div>
              <div className="font-tc text-navy-950/55 text-[11.5px] mt-0.5">iPhone 15 · MacBook Pro 2024</div>
            </div>
          </div>
          <button className="text-rose-600 text-[12.5px] font-tc font-bold hover:underline">全部登出</button>
        </div>
      </div>
    </div>
    <div className="mt-6 pt-5 border-t border-navy-950/8 flex items-center justify-end gap-2">
      <button className="h-10 px-4 rounded-lg border border-cool text-navy-950/65 text-[13px] font-tc font-semibold hover:border-career hover:text-career">取消</button>
      <button className="h-10 px-5 rounded-lg bg-career text-white text-[13px] font-tc font-bold hover:bg-career-500 inline-flex items-center gap-1.5">
        <IShield size={13}/>更新密碼
      </button>
    </div>
  </article>
);

const NotifCard = () => {
  const [s, setS] = React.useState({ newReview: true, salary: true, advice: false, news: false, weekly: true, marketing: false });
  const set = (k, v) => setS(prev => ({ ...prev, [k]: v }));
  const items = [
    { k: 'newReview', l: '新評論通知',     d: '當你的評價收到新留言或讚時通知你。',          icon: <IMessage size={14}/> },
    { k: 'salary',    l: '薪資更新提醒',   d: '你追蹤的公司有薪資變動時，每日彙整通知。',     icon: <ICoin size={14}/> },
    { k: 'advice',    l: '職涯建議',       d: 'AI 教練每週分析你的活動 · 給出個人化建議。',  icon: <ITarget size={14}/> },
    { k: 'news',      l: '突發新聞推播',   d: '裁員、併購、IPO 等重大職場事件即時推送。',     icon: <IBell size={14}/> },
    { k: 'weekly',    l: '每週情報摘要',   d: '週一早上 8 點 · 10 則精選職場情報。',           icon: <ICalendar size={14}/> },
    { k: 'marketing', l: '行銷活動',       d: '產品更新、社群活動、抽獎等通知。',              icon: <ISparkle size={14}/> },
  ];
  return (
    <article className="clean-card p-7">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-lg bg-mist text-career flex items-center justify-center"><IBell size={16}/></div>
        <div>
          <h3 className="font-tc font-extrabold text-navy-950 text-[16px]">通知偏好</h3>
          <div className="font-mono text-[10px] tracking-[0.22em] text-navy-950/40 mt-0.5">NOTIFICATION PREFERENCES</div>
        </div>
        <div className="ml-auto flex items-center gap-2 text-[11.5px] font-tc text-navy-950/55">
          <span>頻道</span>
          <div className="inline-flex items-center p-0.5 rounded-md bg-mist border border-cool">
            {['App', 'Email', 'SMS'].map((c, i) => (
              <button key={c} className={`h-6 px-2 rounded text-[10.5px] font-tc font-bold
                ${i < 2 ? 'bg-white text-career shadow' : 'text-navy-950/45'}`}>{c}</button>
            ))}
          </div>
        </div>
      </div>
      <div className="mt-5 divide-y divide-navy-950/8">
        {items.map(it => (
          <div key={it.k} className="py-3.5 flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-mist text-career flex items-center justify-center shrink-0">{it.icon}</div>
            <div className="flex-1 min-w-0">
              <div className="font-tc font-bold text-navy-950 text-[13.5px]">{it.l}</div>
              <div className="font-tc text-navy-950/55 text-[11.5px] mt-0.5">{it.d}</div>
            </div>
            <Toggle on={s[it.k]} onChange={(v) => set(it.k, v)}/>
          </div>
        ))}
      </div>
    </article>
  );
};

const DangerCard = () => (
  <article className="rounded-2xl border border-rose-200 bg-rose-50/40 p-7">
    <div className="flex items-center gap-3">
      <div className="w-10 h-10 rounded-lg bg-rose-100 text-rose-600 flex items-center justify-center"><IAlertCircle size={16}/></div>
      <div>
        <h3 className="font-tc font-extrabold text-rose-700 text-[16px]">危險區域</h3>
        <div className="font-mono text-[10px] tracking-[0.22em] text-rose-500 mt-0.5">DANGER ZONE</div>
      </div>
    </div>

    <div className="mt-5 space-y-3">
      <div className="flex items-center justify-between p-4 rounded-xl bg-white border border-rose-200">
        <div>
          <div className="font-tc font-bold text-navy-950 text-[13.5px]">暫停帳號</div>
          <div className="font-tc text-navy-950/55 text-[11.5px] mt-0.5">暫時停用，保留所有資料 30 天後可恢復。</div>
        </div>
        <button className="h-9 px-4 rounded-lg border border-rose-300 bg-white text-rose-600 text-[12.5px] font-tc font-bold hover:bg-rose-50">
          暫停帳號
        </button>
      </div>
      <div className="flex items-center justify-between p-4 rounded-xl bg-white border border-rose-200">
        <div>
          <div className="font-tc font-bold text-navy-950 text-[13.5px]">永久刪除帳號</div>
          <div className="font-tc text-rose-600 text-[11.5px] mt-0.5 font-semibold">
            <IAlertCircle size={11} className="inline -mt-0.5 mr-1"/>此操作無法復原 · 你的 248 T-Coins 與 3 則公開評價將永久消失。
          </div>
        </div>
        <button className="h-9 px-4 rounded-lg bg-rose-600 text-white text-[12.5px] font-tc font-bold hover:bg-rose-700">
          <ITrash size={11} className="inline -mt-0.5 mr-1"/>刪除帳號
        </button>
      </div>
    </div>
  </article>
);

const SettingsTab = () => (
  <section className="relative max-w-[1320px] mx-auto px-8 mt-6 pb-12" data-screen-label="04 Settings Tab">
    <div className="flex items-center justify-between mb-5">
      <div>
        <h2 className="font-tc font-extrabold text-navy-950" style={{ fontSize: 22, letterSpacing: '-0.01em' }}>帳號設定</h2>
        <p className="font-tc text-navy-950/55 text-[13px] mt-1">管理個人資料、安全、通知與隱私偏好。</p>
      </div>
      <span className="state-pill">TAB STATE · 02 SETTINGS</span>
    </div>
    <div className="space-y-5">
      <PersonalInfoCard />
      <SecurityCard />
      <NotifCard />
      <DangerCard />
    </div>
  </section>
);

// ─── PAGE WRAPPER ───────────────────────────────────────────
// We display both tab states stacked, with their own TabBar to show selection,
// since the brief asks to show both 我的評價 and 帳號設定.
const Body = () => (
  <main>
    <ProfileHeader />
    <CareerStats />

    {/* TAB STATE 01 */}
    <TabBar active="reviews" onTab={() => {}} badge="TAB STATE · 01 REVIEWS" />
    <ReviewsTab />

    {/* TAB STATE 02 */}
    <div className="mt-12 border-t border-navy-950/8 pt-2"/>
    <TabBar active="settings" onTab={() => {}} />
    <SettingsTab />
  </main>
);

Object.assign(window, { Navbar, Body });
