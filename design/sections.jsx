// All landing page sections

// ─── NAVBAR ────────────────────────────────────────────────────
const Navbar = () => {
  const links = [
    { label: '最新情報', en: 'Pulse', href: 'Career Scope Latest News.html' },
    { label: '公司檢索', en: 'Companies', href: 'Career Scope Companies.html' },
    { label: '數據透視', en: 'Insights', href: 'Career Scope Salary Insights.html' },
    { label: '求職策略', en: 'Strategy', href: 'Career Scope Strategy Room.html' },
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
          <a href="#" className="px-3 h-10 inline-flex items-center text-[13px] text-navy-950/50 hover:text-navy-950 font-medium">
            企業客戶
          </a>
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

// ─── HERO ──────────────────────────────────────────────────────
const Hero = ({ headline }) => (
  <section className="relative hero-bg noise overflow-hidden" data-screen-label="01 Hero">
    {/* orbit rings */}
    <OrbitRings tone="#67D6FF" />
    {/* star compass on right side */}
    <div className="absolute -right-32 top-1/2 -translate-y-1/2 pointer-events-none">
      <StarCompass size={760} opacity={0.13} />
    </div>
    {/* blue blob glows */}
    <div className="absolute -left-40 top-40 w-[520px] h-[520px] rounded-full anim-blob"
         style={{ background: 'radial-gradient(closest-side, rgba(0,52,175,0.55), transparent 70%)', filter: 'blur(40px)' }} />
    <div className="absolute right-10 -top-20 w-[460px] h-[460px] rounded-full anim-blob-2"
         style={{ background: 'radial-gradient(closest-side, rgba(45,180,255,0.35), transparent 70%)', filter: 'blur(50px)' }} />

    <div className="relative max-w-[1280px] mx-auto px-8 pt-20 pb-32 text-center">
      <Eyebrow>
        <span className="font-tc">Career Scope · AI 職涯副駕駛</span>
        <span className="ml-2 px-1.5 py-0.5 rounded text-[10px] font-bold tracking-wider bg-sky2-400/20 text-sky2-300">BETA</span>
      </Eyebrow>

      <h1 className="font-extrabold mt-7 text-white" style={{ fontSize: 84, lineHeight: 1.04, letterSpacing: '-0.035em' }}>
        <span className="font-tc">探索 </span>
        <span className="text-gradient-hero font-tc">{headline.gradient}</span>
        <br />
        <span className="font-tc">成就 </span>
        <span className="text-gradient-hero font-tc">更好的你</span>
      </h1>

      <p className="font-tc mt-7 mx-auto text-white/75 max-w-[720px]" style={{ fontSize: 20, lineHeight: 1.55 }}>
        Career Scope 用真實數據導航你的職涯：<span className="text-sky2-300">薪資結構</span>、
        <span className="text-sky2-300">面試考題</span>、<span className="text-sky2-300">職場評價</span>，一站掌握。
      </p>
      <p className="mt-3 text-white/45 tracking-wide" style={{ fontSize: 14 }}>
        Discover Your Direction · Achieve Greater You.
      </p>

      {/* CTAs */}
      <div className="mt-10 flex items-center justify-center gap-4">
        <PrimaryBtn icon={<ITrending size={18} />} glow>
          <span className="font-tc">探索薪資數據</span>
        </PrimaryBtn>
        <GhostBtn icon={<INews size={18} />} dark>
          <span className="font-tc">最新情報</span>
        </GhostBtn>
      </div>

      {/* Search bar */}
      <div className="mt-8 mx-auto max-w-[640px]">
        <div className="flex items-center gap-2 p-1.5 rounded-full bg-white shadow-2xl shadow-navy-950/40">
          <div className="pl-4 text-navy-950/40"><ISearch size={18} /></div>
          <input className="flex-1 h-11 bg-transparent outline-none text-navy-950 placeholder:text-navy-950/40 text-[15px] font-tc"
                 placeholder="搜尋公司名稱、職位、產業…" defaultValue="台積電" />
          <div className="hidden md:flex items-center gap-1.5 px-2 text-[11px] text-navy-950/40 font-mono">
            <span className="px-1.5 py-0.5 rounded border border-navy-950/15">⌘</span>
            <span className="px-1.5 py-0.5 rounded border border-navy-950/15">K</span>
          </div>
          <button className="inline-flex items-center gap-1.5 h-11 px-5 rounded-full bg-career text-white font-semibold text-[14px] hover:bg-career-500">
            <span className="font-tc">搜尋</span>
            <IArrow size={14} />
          </button>
        </div>
        {/* suggested */}
        <div className="mt-3 flex items-center justify-center gap-2 text-white/55 text-[12.5px]">
          <span className="font-tc">熱門：</span>
          {['聯發科','鴻海','華碩','Google Taiwan','宏達電'].map(t => (
            <a key={t} href="#" className="px-2.5 py-1 rounded-full glass text-white/80 hover:bg-white/15 font-tc">{t}</a>
          ))}
        </div>
      </div>

      {/* stats row */}
      <div className="mt-14 flex items-center justify-center gap-10">
        {[
          { n: '5,200+', l: '家公司' },
          { n: '12,438', l: '篇真實評論' },
          { n: '12', l: '大產業類別' },
          { n: '38萬', l: '筆薪資數據' },
        ].map((s, i, a) => (
          <React.Fragment key={s.l}>
            <div className="text-center">
              <div className="stat-num font-extrabold tracking-tight" style={{ fontSize: 36, letterSpacing: '-0.02em' }}>{s.n}</div>
              <div className="font-tc text-white/55 mt-1 text-[12.5px] tracking-wider">{s.l}</div>
            </div>
            {i < a.length - 1 && <div className="divider-v" />}
          </React.Fragment>
        ))}
      </div>
    </div>

    {/* bottom fade */}
    <div className="absolute bottom-0 left-0 right-0 h-40 pointer-events-none"
         style={{ background: 'linear-gradient(180deg, transparent, #F4F7FC)' }} />
  </section>
);

// ─── PERSONA CARDS (overlap onto fade) ────────────────────────
const PersonaCards = () => {
  const cards = [
    {
      tone: '#2DB4FF', tint: 'rgba(45,180,255,0.10)',
      icon: <IRocket size={22} />,
      title: '我是求職新手', en: 'New to the market',
      desc: '畢業生 / 第一份工作？查看新人薪情、面試準備、公司文化評價。',
      cta: '查看最新情報',
    },
    {
      tone: '#10B981', tint: 'rgba(16,185,129,0.10)',
      icon: <ITrending size={22} />, hot: true,
      title: '我想轉職加薪', en: 'Levelling up',
      desc: '3-7 年工作者必看。同職位薪資分佈、目標公司面試題庫、跳槽時機分析。',
      cta: '探索薪資數據',
    },
    {
      tone: '#F97066', tint: 'rgba(249,112,102,0.10)',
      icon: <IUsers size={22} />,
      title: '我是資深職人', en: 'Senior contributor',
      desc: '分享你的職場心得、面試經驗、薪資情報，解鎖更多進階數據與報告。',
      cta: '發布職場情報',
    },
  ];
  return (
    <section className="relative -mt-24 z-10" data-screen-label="02 Persona Cards">
      <div className="max-w-[1280px] mx-auto px-8 grid grid-cols-3 gap-6">
        {cards.map((c) => (
          <article key={c.title} className="card-hover relative bg-white rounded-2xl shadow-lift overflow-hidden border border-navy-950/5">
            <div className="top-bar" style={{ background: `linear-gradient(90deg, ${c.tone}, ${c.tone}99)` }} />
            {c.hot && (
              <span className="absolute right-4 top-5 px-2 py-1 rounded-md text-[10px] font-extrabold tracking-wider text-white bg-gradient-to-r from-rose-500 to-orange-500">
                HOT
              </span>
            )}
            <div className="p-7">
              <div className="w-12 h-12 rounded-xl flex items-center justify-center text-white"
                   style={{ background: c.tone, boxShadow: `0 10px 24px -8px ${c.tone}` }}>
                {c.icon}
              </div>
              <div className="mt-5">
                <div className="font-mono text-[11px] tracking-[0.18em]" style={{ color: c.tone }}>{c.en.toUpperCase()}</div>
                <h3 className="font-tc font-extrabold text-navy-950 mt-1.5" style={{ fontSize: 22 }}>{c.title}</h3>
                <p className="font-tc mt-3 text-navy-950/60 text-[14.5px] leading-relaxed">{c.desc}</p>
              </div>
              <a href="#" className="mt-6 inline-flex items-center gap-1.5 font-tc font-semibold text-[14.5px]"
                 style={{ color: c.tone }}>
                {c.cta}
                <IArrow size={15} />
              </a>
            </div>
            {/* mini stat strip */}
            <div className="px-7 pb-6 pt-4 border-t border-navy-950/5 flex items-center justify-between text-[12px] text-navy-950/50 font-tc">
              <div className="flex items-center gap-1.5"><ICheck size={13} className="text-emerald-500" /> 已驗證真實資料</div>
              <div className="flex items-center gap-1.5"><IUsers size={13} /> 12.4k 已使用</div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
};

// ─── QUICK START STRIP ────────────────────────────────────────
const QuickStart = () => {
  const items = [
    { icon: <INews size={22} />, title: '最新情報', desc: '今日 24 則企業動態 · 裁員、加薪、招聘潮', tag: 'Pulse' },
    { icon: <IBuilding size={22} />, title: '公司檢索', desc: '5,200+ 家公司的真實評價與薪資資料', tag: 'Companies' },
    { icon: <ITrending size={22} />, title: '數據透視', desc: '產業薪資中位數、職等對照、年成長率', tag: 'Insights' },
  ];
  return (
    <section className="mt-24" data-screen-label="03 Quick Start">
      <div className="max-w-[1280px] mx-auto px-8">
        <div className="flex items-end justify-between mb-6">
          <SectionLabel kicker="QUICK START · 想快速開始？" title="三條路徑，立刻上手" />
          <a href="#" className="text-career font-semibold text-[14px] inline-flex items-center gap-1 mb-2 font-tc">查看全部入口 <IArrow size={14} /></a>
        </div>
        <div className="grid grid-cols-3 gap-5">
          {items.map((it) => (
            <a href="#" key={it.title} className="card-hover group flex items-center gap-5 p-5 bg-white rounded-2xl border border-navy-950/8 shadow-sm">
              <div className="w-14 h-14 rounded-xl flex items-center justify-center bg-mist text-career group-hover:bg-career group-hover:text-white transition">
                {it.icon}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <h4 className="font-tc font-bold text-navy-950 text-[17px]">{it.title}</h4>
                  <span className="font-mono text-[10px] tracking-[0.18em] text-navy-950/40">{it.tag.toUpperCase()}</span>
                </div>
                <p className="font-tc text-navy-950/55 mt-1 text-[13.5px]">{it.desc}</p>
              </div>
              <IArrow size={18} className="text-navy-950/30 group-hover:text-career group-hover:translate-x-1 transition" />
            </a>
          ))}
        </div>
      </div>
    </section>
  );
};

// ─── COMPANY SPOTLIGHT (bonus realistic data) ─────────────────
const CompanySpotlight = () => {
  const companies = [
    { name: '台積電', en: 'TSMC', industry: '半導體', rating: 4.3, reviews: '2,184', salary: '中位 NT$1.65M', trend: '+8.2%', logo: 'TSMC', tone: '#0034AF' },
    { name: '聯發科', en: 'MediaTek', industry: '半導體', rating: 4.1, reviews: '986', salary: '中位 NT$1.42M', trend: '+6.1%', logo: 'MTK', tone: '#16A34A' },
    { name: '玉山銀行', en: 'E.SUN', industry: '金融', rating: 4.0, reviews: '623', salary: '中位 NT$980K', trend: '+3.4%', logo: 'ESN', tone: '#0EA5E9' },
    { name: '蝦皮台灣', en: 'Shopee', industry: '電商科技', rating: 3.8, reviews: '512', salary: '中位 NT$1.12M', trend: '+4.7%', logo: 'SHP', tone: '#F97316' },
  ];
  return (
    <section className="mt-20" data-screen-label="04 Company Spotlight">
      <div className="max-w-[1280px] mx-auto px-8">
        <div className="flex items-end justify-between mb-6">
          <SectionLabel kicker="COMPANY SPOTLIGHT · 本週聚焦" title="社群熱議公司" sub="即時更新的薪資與職場評價數據。" />
          <div className="flex items-center gap-2 mb-2">
            {['全部','半導體','金融','軟體','電商'].map((t,i) => (
              <button key={t} className={`px-3 h-8 rounded-lg text-[13px] font-tc font-medium
                ${i===0 ? 'bg-navy-950 text-white' : 'bg-white border border-navy-950/10 text-navy-950/70 hover:border-career hover:text-career'}`}>{t}</button>
            ))}
          </div>
        </div>
        <div className="grid grid-cols-4 gap-5">
          {companies.map((c) => (
            <a href="#" key={c.name} className="card-hover bg-white rounded-2xl border border-navy-950/8 p-5 block">
              <div className="flex items-start justify-between">
                <div className="w-12 h-12 rounded-xl flex items-center justify-center font-extrabold text-white text-[13px] tracking-wide"
                     style={{ background: c.tone }}>
                  {c.logo}
                </div>
                <div className="text-right">
                  <div className="flex items-center gap-1 justify-end">
                    {Array.from({ length: 5 }).map((_,i) => (
                      <IStar key={i} size={12} className={i < Math.round(c.rating) ? 'text-amber-400' : 'text-navy-950/15'} />
                    ))}
                  </div>
                  <div className="text-[11px] text-navy-950/45 mt-0.5 font-mono">{c.rating} · {c.reviews}</div>
                </div>
              </div>
              <div className="mt-4">
                <div className="font-tc font-extrabold text-navy-950 text-[18px]">{c.name}</div>
                <div className="font-mono text-[11px] text-navy-950/45 mt-0.5">{c.en} · <span className="font-tc">{c.industry}</span></div>
              </div>
              <div className="mt-4 pt-4 border-t border-navy-950/8 flex items-center justify-between">
                <div>
                  <div className="text-[10.5px] text-navy-950/45 font-tc tracking-wide">年薪</div>
                  <div className="font-bold text-navy-950 text-[14px] font-mono">{c.salary}</div>
                </div>
                <div className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-emerald-50 text-emerald-600 text-[12px] font-bold font-mono">
                  <ITrending size={12} /> {c.trend}
                </div>
              </div>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
};

// ─── CURATED COLLECTIONS (4 cards) ────────────────────────────
const CuratedCollections = () => {
  const cards = [
    { tone: '#F59E0B', tint: 'rgba(245,158,11,0.12)', icon: <ICoin size={22} />, title: '年薪百萬俱樂部', en: 'Million Club', desc: '收錄通報年薪 NT$1M+ 的職位與公司，附上等級對照與分紅結構。', count: '187 家公司' },
    { tone: '#10B981', tint: 'rgba(16,185,129,0.12)', icon: <IClock size={22} />, title: '準時下班好去處', en: 'Work-Life Sanctuary', desc: '社群實測平均加班時數 < 4hr/週的公司清單，含彈性與遠端制度。', count: '94 家公司' },
    { tone: '#F97066', tint: 'rgba(249,112,102,0.12)', icon: <IRocket size={22} />, title: '成長飛快獨角獸', en: 'Unicorn Track', desc: '近 3 年估值翻倍的新創與成長期公司，附融資輪與 ESOP 概況。', count: '42 家公司' },
    { tone: '#2DB4FF', tint: 'rgba(45,180,255,0.14)', icon: <IGlobe size={22} />, title: '外商福利大揭密', en: 'Foreign Co. Perks', desc: '在台美商、歐商、日商的真實福利、薪資結構與簽證支援。', count: '63 家公司' },
  ];
  return (
    <section className="mt-24 relative" data-screen-label="05 Curated">
      <div className="max-w-[1280px] mx-auto px-8">
        <div className="flex items-end justify-between mb-6">
          <SectionLabel kicker="CURATED COLLECTIONS · 精選職場主題" title="編輯精選的職涯系列"
                        sub="由社群與編輯團隊定期更新的主題清單，找到最適合你的下一步。" />
          <a href="#" className="text-career font-semibold text-[14px] inline-flex items-center gap-1 mb-2 font-tc">所有精選 <IArrow size={14} /></a>
        </div>
        <div className="grid grid-cols-4 gap-5">
          {cards.map((c) => (
            <a href="#" key={c.title} className="card-hover group relative bg-white rounded-2xl border border-navy-950/8 p-6 overflow-hidden">
              {/* corner decoration */}
              <div className="absolute -top-10 -right-10 w-40 h-40 rounded-full" style={{ background: c.tint }} />
              <div className="relative">
                <div className="w-12 h-12 rounded-xl flex items-center justify-center text-white"
                     style={{ background: c.tone, boxShadow: `0 10px 24px -8px ${c.tone}` }}>
                  {c.icon}
                </div>
                <div className="mt-5">
                  <div className="font-mono text-[10.5px] tracking-[0.18em]" style={{ color: c.tone }}>{c.en.toUpperCase()}</div>
                  <h4 className="font-tc font-extrabold text-navy-950 mt-1.5 text-[19px]">{c.title}</h4>
                  <p className="font-tc text-navy-950/60 mt-2.5 text-[13.5px] leading-relaxed">{c.desc}</p>
                </div>
                <div className="mt-5 flex items-center justify-between">
                  <span className="font-mono text-[11px] text-navy-950/45">{c.count}</span>
                  <span className="font-tc font-semibold text-[13px] inline-flex items-center gap-1 transition opacity-70 group-hover:opacity-100" style={{ color: c.tone }}>
                    探索 <IArrow size={14} className="transition group-hover:translate-x-0.5" />
                  </span>
                </div>
              </div>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
};

// ─── TRENDING TAGS ────────────────────────────────────────────
const TrendingTags = () => {
  const tags = [
    { t: '台積電', n: '12.4k' },
    { t: '遠端工作', n: '9.1k' },
    { t: '分紅', n: '7.8k' },
    { t: '無經驗可', n: '6.2k' },
    { t: '軟體工程師', n: '5.9k' },
    { t: '外派機會', n: '4.7k' },
    { t: '不加班', n: '4.5k' },
    { t: '面試有筆試', n: '3.8k' },
    { t: 'PM 缺', n: '3.2k' },
    { t: '英文工作環境', n: '2.9k' },
  ];
  return (
    <section className="mt-24 bg-mist/60 dot-grid border-y border-navy-950/8" data-screen-label="06 Trending Tags">
      <div className="max-w-[1280px] mx-auto px-8 py-14">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-orange-500 to-rose-500 text-white flex items-center justify-center shadow-lg shadow-orange-500/30">
            <IFlame size={20} />
          </div>
          <div>
            <div className="font-mono text-[11px] tracking-[0.22em] text-rose-500">TRENDING NOW · 大家都在搜</div>
            <h3 className="font-tc font-extrabold text-navy-950 mt-0.5" style={{ fontSize: 26, letterSpacing: '-0.02em' }}>本週熱搜標籤</h3>
          </div>
          <div className="ml-auto text-[12px] text-navy-950/45 font-tc">即時更新 · 5 分鐘前</div>
        </div>
        <div className="flex flex-wrap gap-2.5">
          {tags.map((tg, i) => (
            <a href="#" key={tg.t} className="pill tag inline-flex items-center gap-2 px-4 h-10 rounded-full text-[14px] font-tc font-medium">
              <span className="font-mono text-[11px] tabular-nums text-career/70">#{String(i+1).padStart(2,'0')}</span>
              <span>#{tg.t}</span>
              <span className="font-mono text-[11px] text-navy-950/40">{tg.n}</span>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
};

// ─── BOTTOM CTA BANNER ───────────────────────────────────────
const BottomCTA = () => (
  <section className="relative mt-24 overflow-hidden hero-bg noise" data-screen-label="07 Bottom CTA">
    <OrbitRings tone="#67D6FF" />
    <div className="absolute -right-20 top-1/2 -translate-y-1/2 pointer-events-none">
      <StarCompass size={520} opacity={0.16} />
    </div>
    <div className="absolute -left-40 -top-20 w-[460px] h-[460px] rounded-full anim-blob"
         style={{ background: 'radial-gradient(closest-side, rgba(0,52,175,0.55), transparent 70%)', filter: 'blur(40px)' }} />
    <div className="relative max-w-[1280px] mx-auto px-8 py-24 text-center">
      <Eyebrow><span className="font-tc">加入 Career Scope 社群</span></Eyebrow>
      <h2 className="font-tc font-extrabold mt-6 text-white" style={{ fontSize: 56, lineHeight: 1.1, letterSpacing: '-0.02em' }}>
        你的經驗，能改變<br />
        <span className="text-gradient-hero">某個人的職涯</span>
      </h2>
      <p className="font-tc mt-6 mx-auto text-white/70 max-w-[640px] text-[17px]">
        現在就加入，累積貢獻值、解鎖進階數據、看到別人不知道的薪資結構。
      </p>
      <div className="mt-10 flex items-center justify-center gap-4">
        <PrimaryBtn icon={<IMessage size={17} />} glow>
          <span className="font-tc">立即分享心得</span>
        </PrimaryBtn>
        <GhostBtn icon={<IPlus size={17} />} dark>
          <span className="font-tc">免費註冊會員</span>
        </GhostBtn>
      </div>
      {/* tiny trust strip */}
      <div className="mt-10 inline-flex items-center gap-6 px-6 py-3 rounded-2xl glass text-white/70 text-[12.5px] font-tc">
        <div className="flex items-center gap-2"><ICheck size={14} className="text-sky2-300" /> 匿名分享保護</div>
        <div className="flex items-center gap-2"><IShield size={14} className="text-sky2-300" /> 數據加密儲存</div>
        <div className="flex items-center gap-2"><IUsers size={14} className="text-sky2-300" /> 6.8 萬位社群成員</div>
      </div>
    </div>
  </section>
);

// ─── FOOTER ───────────────────────────────────────────────────
const Footer = () => {
  const cols = [
    { title: '探索', items: ['最新情報','公司檢索','數據透視','求職策略','薪資排行','面試題庫'] },
    { title: '帳號', items: ['登入','免費註冊','會員權益','貢獻值','收藏清單','通知設定'] },
    { title: '關於', items: ['Career Scope','編輯室','資料來源','合作夥伴','企業客戶','加入我們'] },
    { title: '支援', items: ['幫助中心','社群守則','聯絡我們','隱私政策','服務條款','資料安全'] },
  ];
  return (
    <footer className="relative bg-navy-950 text-white overflow-hidden" data-screen-label="08 Footer">
      <div className="absolute -top-20 -right-20 pointer-events-none">
        <StarCompass size={420} opacity={0.08} />
      </div>
      <div className="relative max-w-[1280px] mx-auto px-8 pt-20 pb-10">
        <div className="grid grid-cols-12 gap-10">
          <div className="col-span-4">
            <Logo size={40} dark />
            <p className="font-tc mt-6 text-white/70 text-[14px] leading-relaxed max-w-[300px]">
              用真實數據為台灣工作者導航 — 不再憑感覺選工作。
            </p>
            <p className="mt-4 text-white/40 text-[12.5px]">
              Discover Your Direction · Achieve Greater You.
            </p>
            {/* mini newsletter */}
            <div className="mt-6 flex items-center gap-2 p-1.5 rounded-xl glass">
              <input className="flex-1 h-10 bg-transparent outline-none text-white/90 placeholder:text-white/40 text-[13.5px] px-3 font-tc"
                     placeholder="輸入 e-mail 訂閱每週情報" />
              <button className="h-10 px-4 rounded-lg bg-career hover:bg-career-500 font-semibold text-[13px]">
                <span className="font-tc">訂閱</span>
              </button>
            </div>
            <div className="mt-6 flex items-center gap-2">
              {['IG','FB','X','LinkedIn','Threads'].map(s => (
                <a key={s} href="#" className="w-9 h-9 rounded-lg glass flex items-center justify-center text-[11px] font-bold tracking-wide hover:bg-white/15">{s}</a>
              ))}
            </div>
          </div>
          {cols.map(col => (
            <div key={col.title} className="col-span-2">
              <h5 className="font-tc font-extrabold text-white/90 text-[14px] tracking-wider mb-4">{col.title}</h5>
              <ul className="space-y-2.5">
                {col.items.map(it => (
                  <li key={it}><a href="#" className="font-tc text-white/55 hover:text-white text-[13.5px]">{it}</a></li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="mt-16 pt-6 border-t border-white/10 flex items-center justify-between text-[12px] text-white/40">
          <div className="flex items-center gap-4">
            <span>© 2026 Career Scope Ltd. 職涯系統股份有限公司</span>
            <span>·</span>
            <span className="font-tc">台北市信義區基隆路一段 178 號 5 樓</span>
          </div>
          <div className="flex items-center gap-3">
            <span className="font-mono tracking-wider">DISCOVER YOUR DIRECTION</span>
            <span className="w-1 h-1 rounded-full bg-white/30" />
            <span className="font-tc">v3.2 · build 2026.05</span>
          </div>
        </div>
      </div>
    </footer>
  );
};

Object.assign(window, {
  Navbar, Hero, PersonaCards, QuickStart, CompanySpotlight,
  CuratedCollections, TrendingTags, BottomCTA, Footer,
});
