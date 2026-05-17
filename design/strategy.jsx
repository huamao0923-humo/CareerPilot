// Career Strategy Room page

// Extra icons
const IScale = (p) => <Icon {...p}><path d="M6 21h12M12 3v18"/><path d="M5 7l-3 7a3 3 0 0 0 6 0z"/><path d="M19 7l3 7a3 3 0 0 1-6 0z"/><path d="M3 7h18"/></Icon>;
const IMap = (p) => <Icon {...p}><path d="M9 4L3 7v13l6-3 6 3 6-3V4l-6 3z"/><path d="M9 4v13M15 7v13"/></Icon>;
const ILightbulb = (p) => <Icon {...p}><path d="M9 18h6M10 22h4"/><path d="M12 2a6 6 0 0 0-4 10.5c1 1 1.5 2 1.5 3.5h5c0-1.5.5-2.5 1.5-3.5A6 6 0 0 0 12 2z"/></Icon>;
const IChevronDown = (p) => <Icon {...p}><path d="M6 9l6 6 6-6"/></Icon>;
const IDownload = (p) => <Icon {...p}><path d="M12 3v12"/><path d="M7 10l5 5 5-5"/><path d="M4 21h16"/></Icon>;
const IRefresh = (p) => <Icon {...p}><path d="M21 12a9 9 0 0 1-15.5 6.3L3 21M3 12a9 9 0 0 1 15.5-6.3L21 3"/><path d="M21 3v6h-6M3 21v-6h6"/></Icon>;
const IZap = (p) => <Icon {...p}><path d="M13 2L4 14h7l-1 8 9-12h-7z"/></Icon>;
const IPlay = (p) => <Icon {...p}><path d="M6 4l14 8-14 8z"/></Icon>;
const IBrain = (p) => <Icon {...p}><path d="M8 4a4 4 0 0 0-2 7.5c0 4.5 2 8.5 6 8.5s6-4 6-8.5A4 4 0 0 0 16 4a4 4 0 0 0-8 0z"/><path d="M12 4v16"/></Icon>;
const ITrophy = (p) => <Icon {...p}><path d="M7 4h10v4a5 5 0 0 1-10 0z"/><path d="M5 5H3a3 3 0 0 0 3 3M19 5h2a3 3 0 0 1-3 3"/><path d="M9 14h6l-1 6h-4z"/><path d="M8 20h8"/></Icon>;
const IHeart = (p) => <Icon {...p}><path d="M12 21s-7-4.5-9.5-9C.7 8.5 3 4 7 4c2 0 3.5 1 5 3 1.5-2 3-3 5-3 4 0 6.3 4.5 4.5 8-2.5 4.5-9.5 9-9.5 9z"/></Icon>;
const IClock = (p) => <Icon {...p}><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></Icon>;

// ─── NAVBAR ─────────────────────────────────────────────────
const Navbar = () => {
  const links = [
    { label: '最新情報', href: 'Career Scope Latest News.html' },
    { label: '公司檢索', href: 'Career Scope Companies.html' },
    { label: '數據透視', href: 'Career Scope Salary Insights.html' },
    { label: '求職策略', href: '#', active: true },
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
  <section className="relative hero-bg overflow-hidden" data-screen-label="01 Strategy Hero">
    <OrbitRings tone="#67D6FF" />
    <div className="absolute -top-20 -right-32 pointer-events-none anim-twinkle"><StarCompass size={680} opacity={0.18} /></div>
    <div className="absolute -left-40 top-20 w-[440px] h-[440px] rounded-full pointer-events-none"
         style={{ background: 'radial-gradient(closest-side, rgba(0,52,175,0.55), transparent 70%)', filter: 'blur(40px)' }} />
    <div className="absolute right-20 top-40 w-[300px] h-[300px] rounded-full pointer-events-none"
         style={{ background: 'radial-gradient(closest-side, rgba(45,180,255,0.30), transparent 70%)', filter: 'blur(45px)' }} />

    <div className="relative max-w-[1320px] mx-auto px-8 pt-12 pb-20 text-center">
      <Eyebrow><ICompass size={13} className="text-sky2-300" /><span className="font-mono text-[11px] tracking-[0.22em] ml-1">STRATEGY ROOM</span></Eyebrow>
      <h1 className="font-tc font-extrabold mt-6 text-white" style={{ fontSize: 64, lineHeight: 1.05, letterSpacing: '-0.025em' }}>
        求職 <span className="text-gradient-hero">戰情室</span>
      </h1>
      <p className="font-tc mt-6 mx-auto text-white/80 max-w-[680px]" style={{ fontSize: 18, lineHeight: 1.55 }}>
        不僅幫你比較眼前的 Offer，更用大數據預測未來路徑。<br/>
        <span className="text-sky2-300 font-bold">理性決策，感性生活。</span>
      </p>

      {/* tool quick links */}
      <div className="mt-10 inline-flex items-center gap-3 px-3 py-2 rounded-2xl glass">
        {[
          { i: <IScale size={14}/>, l: 'Offer 比較' },
          { i: <IMap size={14}/>, l: '轉職路徑' },
          { i: <IBrain size={14}/>, l: 'AI 教練' },
          { i: <ITarget size={14}/>, l: '薪資談判' },
        ].map((t, i) => (
          <button key={t.l} className={`inline-flex items-center gap-1.5 px-3 h-9 rounded-xl text-[12.5px] font-tc font-semibold
            ${i === 0 ? 'bg-white text-navy-950' : 'text-white/85 hover:bg-white/10'}`}>
            {t.i}{t.l}
          </button>
        ))}
      </div>
    </div>
    <div className="absolute left-0 right-0 bottom-0 h-20 hero-fade pointer-events-none" />
  </section>
);

// ─── OFFER DECISION MATRIX ──────────────────────────────────
const StarRating = ({ value, onChange, color = '#0034AF' }) => (
  <div className="inline-flex items-center gap-0.5">
    {[1,2,3,4,5].map(n => (
      <button key={n} onClick={() => onChange && onChange(n)}>
        <IStar size={18} className={n <= value ? '' : 'text-navy-950/15'} style={n <= value ? { color } : undefined} fill={n <= value ? 'currentColor' : 'none'}/>
      </button>
    ))}
    <span className="ml-1.5 font-mono font-extrabold text-navy-950 text-[13px]">{value}.0</span>
  </div>
);

const OfferCard = ({ side, data, onChange, winner }) => {
  const ringColor = side === 'A' ? '#0034AF' : '#10B981';
  const winnerCls = winner ? 'winner' : 'runner-up';
  return (
    <article className={`offer-card ${winnerCls} relative p-7`} style={{ borderColor: winner ? undefined : ringColor + '4d' }}>
      {winner && (
        <div className="absolute -top-3 left-1/2 -translate-x-1/2 inline-flex items-center gap-1.5 px-3 h-7 rounded-full bg-gradient-to-r from-emerald-500 to-emerald-600 text-white text-[11px] font-mono font-extrabold tracking-[0.18em] shadow-lg shadow-emerald-500/30">
          <ITrophy size={12}/> WINNER · 系統推薦
        </div>
      )}

      {/* Side label */}
      <div className="flex items-center justify-between">
        <span className="inline-flex items-center gap-2 px-2.5 h-6 rounded-md text-white text-[10.5px] font-mono font-extrabold tracking-[0.18em]"
              style={{ background: ringColor }}>
          OFFER {side}
        </span>
        <button className="text-[11px] text-navy-950/40 font-tc hover:text-career inline-flex items-center gap-1">
          <IRefresh size={11}/>重設
        </button>
      </div>

      {/* company name (editable look) */}
      <div className="mt-3">
        <label className="font-mono text-[9.5px] tracking-[0.18em] text-navy-950/45">COMPANY · 公司名稱</label>
        <input className="mt-1 w-full bg-transparent outline-none font-tc font-extrabold text-[24px] text-navy-950 border-b-2 pb-1.5 transition focus:border-current"
               style={{ borderColor: ringColor + '4d' }}
               value={data.name} onChange={(e) => onChange({ ...data, name: e.target.value })}/>
        <div className="mt-1 inline-flex items-center gap-1.5 text-[11.5px] font-tc text-navy-950/50">
          <IBriefcase size={11}/>{data.role}
          <span>·</span>
          <IMapPin size={11}/>{data.loc}
        </div>
      </div>

      {/* fields */}
      <div className="mt-6 space-y-5">
        {/* salary */}
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <span className="font-tc font-bold text-navy-950 text-[13px] inline-flex items-center gap-1.5">
              <ICoin size={13} style={{ color: ringColor }}/>月薪
            </span>
            <span className="font-mono font-extrabold text-[20px]" style={{ color: ringColor }}>
              NT${data.salary.toLocaleString()}
            </span>
          </div>
          <div className="bar"><span style={{ width: `${(data.salary/80000)*100}%`, background: ringColor }}/></div>
        </div>

        {/* commute */}
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <span className="font-tc font-bold text-navy-950 text-[13px] inline-flex items-center gap-1.5">
              <IClock size={13} style={{ color: ringColor }}/>單趟通勤
            </span>
            <span className="font-mono font-extrabold text-navy-950 text-[15px]">{data.commute} <span className="text-navy-950/45 text-[12px]">分鐘</span></span>
          </div>
          <div className="bar"><span style={{ width: `${100 - (data.commute/90)*100}%`, background: ringColor + 'cc' }}/></div>
          <div className="mt-1 font-mono text-[10px] text-navy-950/40">短 ← 通勤時間 → 長</div>
        </div>

        {/* WLB */}
        <div className="flex items-center justify-between">
          <span className="font-tc font-bold text-navy-950 text-[13px] inline-flex items-center gap-1.5">
            <IHeart size={13} style={{ color: ringColor }}/>工作生活平衡
          </span>
          <StarRating value={data.wlb} color={ringColor} onChange={(v) => onChange({ ...data, wlb: v })}/>
        </div>

        {/* growth */}
        <div className="flex items-center justify-between">
          <span className="font-tc font-bold text-navy-950 text-[13px] inline-flex items-center gap-1.5">
            <ITrending size={13} style={{ color: ringColor }}/>未來成長
          </span>
          <StarRating value={data.growth} color={ringColor} onChange={(v) => onChange({ ...data, growth: v })}/>
        </div>

        {/* extra: culture */}
        <div className="flex items-center justify-between">
          <span className="font-tc font-bold text-navy-950 text-[13px] inline-flex items-center gap-1.5">
            <IUsers size={13} style={{ color: ringColor }}/>團隊文化
          </span>
          <StarRating value={data.culture} color={ringColor} onChange={(v) => onChange({ ...data, culture: v })}/>
        </div>

        {/* extras: benefits */}
        <div>
          <span className="font-tc font-bold text-navy-950 text-[13px] inline-flex items-center gap-1.5 mb-2">
            <ISparkle size={13} style={{ color: ringColor }}/>福利條件
          </span>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {data.benefits.map(b => (
              <span key={b} className="px-2 h-7 rounded-full text-[11.5px] font-tc font-semibold inline-flex items-center"
                    style={{ background: ringColor + '14', color: ringColor }}>
                {b}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* score */}
      <div className="mt-7 pt-5 border-t border-navy-950/8 flex items-center justify-between">
        <div>
          <div className="font-mono text-[10px] tracking-[0.22em] text-navy-950/45">TOTAL SCORE · 系統評分</div>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="font-mono font-extrabold tabular-nums" style={{ fontSize: 36, letterSpacing: '-0.02em', color: ringColor }}>
              {data.score}
            </span>
            <span className="font-mono text-navy-950/45 text-[14px]">/ 100</span>
          </div>
        </div>
        <div className="text-right">
          <div className="font-mono text-[10px] tracking-[0.22em]" style={{ color: ringColor }}>RANK</div>
          <div className="font-tc font-extrabold text-navy-950 text-[14px] mt-1">
            {winner ? '勝出 · 推薦' : '備案 · 可考慮'}
          </div>
        </div>
      </div>
    </article>
  );
};

const OfferMatrix = () => {
  const [A, setA] = React.useState({
    name: '公司 A', role: '資深前端工程師', loc: '台北市',
    salary: 45000, commute: 40, wlb: 3, growth: 4, culture: 4,
    benefits: ['年終 2 個月', '健身房', '彈性工時'],
    score: 76,
  });
  const [B, setB] = React.useState({
    name: '公司 B', role: '資深前端工程師', loc: '新北市',
    salary: 52000, commute: 60, wlb: 2, growth: 5, culture: 3,
    benefits: ['年終 3 個月', '股票分紅', '進修補助', '生育補助'],
    score: 82,
  });
  // simple "score" function so dragging sliders updates totals
  const calcScore = (d) =>
    Math.round((d.salary/520) * 0.35 + (90 - d.commute) * 0.2 + d.wlb * 6 + d.growth * 7 + d.culture * 5 + d.benefits.length * 3);
  React.useEffect(() => { setA(a => ({ ...a, score: calcScore(a) })); }, []);
  React.useEffect(() => { setB(b => ({ ...b, score: calcScore(b) })); }, []);

  const winner = B.score > A.score ? 'B' : 'A';
  const winnerData = winner === 'B' ? B : A;
  const loserData  = winner === 'B' ? A : B;

  return (
    <section className="relative max-w-[1320px] mx-auto px-8 -mt-12 z-10" data-screen-label="02 Offer Matrix">
      <article className="clean-card p-8">
        <div className="flex items-start justify-between flex-wrap gap-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-mist text-career flex items-center justify-center"><IScale size={20}/></div>
            <div>
              <div className="font-mono text-[11px] tracking-[0.22em] text-career">DECISION MATRIX</div>
              <h2 className="font-tc font-extrabold text-navy-950 mt-0.5" style={{ fontSize: 28, letterSpacing: '-0.02em' }}>
                Offer 決策矩陣
              </h2>
              <p className="font-tc text-navy-950/55 text-[14px] mt-1.5">輸入兩個 offer 的條件，AI 幫你做出理性決策。</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="font-mono text-[10.5px] tracking-[0.22em] text-navy-950/40 hidden md:inline">WEIGHTS · 加權設定</span>
            <button className="inline-flex items-center gap-1.5 h-10 px-3.5 rounded-xl border border-cool bg-white text-navy-950/70 text-[13px] font-tc font-semibold hover:border-career hover:text-career">
              <IRefresh size={13}/>調整加權
            </button>
            <button className="inline-flex items-center gap-1.5 h-10 px-5 rounded-xl bg-career text-white text-[13.5px] font-tc font-bold hover:bg-career-500 shadow-glow">
              <IZap size={14}/>開始計算
            </button>
          </div>
        </div>

        {/* cards + VS */}
        <div className="mt-8 grid grid-cols-12 gap-5 items-stretch">
          <div className="col-span-5">
            <OfferCard side="A" data={A} onChange={setA} winner={winner === 'A'} />
          </div>

          <div className="col-span-2 flex flex-col items-center justify-center gap-4">
            <div className="w-24 h-24 rounded-full bg-navy-950 text-white flex items-center justify-center relative">
              <div className="absolute inset-0 rounded-full" style={{ background: 'conic-gradient(from 45deg, #0034AF, #2DB4FF, #0034AF)' }} />
              <div className="absolute inset-1 rounded-full bg-navy-950 flex items-center justify-center">
                <span className="font-mono font-extrabold text-[28px] tracking-tight">VS</span>
              </div>
            </div>
            <div className="text-center">
              <div className="font-mono text-[10px] tracking-[0.22em] text-navy-950/45">SCORE GAP · 分差</div>
              <div className="font-mono font-extrabold text-navy-950 text-[20px] mt-0.5">
                {Math.abs(B.score - A.score)} <span className="text-[12px] text-navy-950/45">分</span>
              </div>
            </div>
          </div>

          <div className="col-span-5">
            <OfferCard side="B" data={B} onChange={setB} winner={winner === 'B'} />
          </div>
        </div>

        {/* WINNER RESULT BANNER */}
        <div className="mt-8 rounded-2xl p-6 relative overflow-hidden"
             style={{ background: 'linear-gradient(135deg, #0034AF 0%, #1448C8 55%, #2DB4FF 100%)' }}>
          <OrbitRings tone="#67D6FF" />
          <div className="absolute -right-10 -top-10 opacity-25"><StarCompass size={220}/></div>
          <div className="relative grid grid-cols-12 gap-6 items-center text-white">
            <div className="col-span-7">
              <div className="inline-flex items-center gap-1.5 px-2 h-6 rounded-full bg-white/20 backdrop-blur text-[10.5px] font-tc font-bold tracking-wider">
                <ISparkle size={11} className="text-sky2-300"/>SYSTEM RECOMMENDATION
              </div>
              <h3 className="font-tc font-extrabold mt-3" style={{ fontSize: 30, letterSpacing: '-0.02em' }}>
                系統建議選擇：<span className="text-gradient-hero">{winnerData.name}</span>
              </h3>
              <p className="font-tc text-white/80 mt-2 text-[14px] leading-relaxed">
                綜合考量 <span className="font-bold text-white">薪資 + 通勤 + WLB + 成長 + 文化</span> 後，{winnerData.name} 在 5 項指標中
                <span className="font-bold text-sky2-300"> {Math.abs(B.score - A.score)} 分</span>勝出。但別忘了：薪水不是一切 <span className="text-amber-200">✦</span>
              </p>
            </div>
            <div className="col-span-5 grid grid-cols-3 gap-2.5">
              {[
                { l: '薪資 +', v: `+NT$${Math.abs(B.salary - A.salary).toLocaleString()}`, who: B.salary > A.salary ? 'B' : 'A' },
                { l: '成長 +', v: `+${Math.abs(B.growth - A.growth)}★`, who: B.growth > A.growth ? 'B' : 'A' },
                { l: '通勤 -', v: `−${Math.abs(B.commute - A.commute)} 分`, who: B.commute < A.commute ? 'B' : 'A' },
              ].map(s => (
                <div key={s.l} className="rounded-xl bg-white/12 backdrop-blur p-3 border border-white/15">
                  <div className="font-mono text-[9.5px] tracking-[0.18em] text-white/65">{s.l}</div>
                  <div className="font-mono font-extrabold text-[14px] mt-1">{s.v}</div>
                  <div className="font-tc text-[10.5px] text-sky2-300 mt-1">→ {s.who} 勝</div>
                </div>
              ))}
              <button className="col-span-3 mt-1 h-10 rounded-xl bg-white text-navy-950 font-tc font-extrabold text-[13.5px] inline-flex items-center justify-center gap-1.5 hover:bg-sky2-100">
                <IDownload size={13}/>下載決策報告 PDF
              </button>
            </div>
          </div>
        </div>
      </article>
    </section>
  );
};

// ─── CAREER PATH NAVIGATOR ──────────────────────────────────
const PATHS = {
  '軟體工程師': [
    { rank: 1, title: '資深工程師',   en: 'Senior Engineer',     pct: 60, salary: 95000,  diff: '中', icon: <IBriefcase size={14}/>, color: '#0034AF', delta: '+NT$15K' },
    { rank: 2, title: '技術專案經理', en: 'Technical PM',        pct: 15, salary: 85000,  diff: '中', icon: <ITarget size={14}/>,    color: '#06B6D4', delta: '+NT$5K' },
    { rank: 3, title: '系統架構師',   en: 'System Architect',    pct: 15, salary: 120000, diff: '高', icon: <ICompass size={14}/>,   color: '#F97066', delta: '+NT$40K' },
    { rank: 4, title: '工程經理',     en: 'Engineering Manager', pct: 10, salary: 110000, diff: '高', icon: <IUsers size={14}/>,     color: '#F59E0B', delta: '+NT$30K' },
  ],
  '行銷專員': [
    { rank: 1, title: '行銷經理',     en: 'Marketing Manager',   pct: 55, salary: 72000,  diff: '中', icon: <IUsers size={14}/>,     color: '#0034AF', delta: '+NT$22K' },
    { rank: 2, title: '品牌經理',     en: 'Brand Manager',       pct: 22, salary: 85000,  diff: '中', icon: <ISparkle size={14}/>,   color: '#06B6D4', delta: '+NT$35K' },
    { rank: 3, title: '產品經理',     en: 'Product Manager',     pct: 14, salary: 92000,  diff: '高', icon: <ITarget size={14}/>,    color: '#F97066', delta: '+NT$42K' },
    { rank: 4, title: '創業',         en: 'Founder',             pct: 9,  salary: 70000,  diff: '極高', icon: <IRocket size={14}/>,  color: '#F59E0B', delta: '波動大' },
  ],
  '行政專員': [
    { rank: 1, title: '行政主管',     en: 'Admin Lead',          pct: 48, salary: 55000,  diff: '低', icon: <IBriefcase size={14}/>, color: '#0034AF', delta: '+NT$15K' },
    { rank: 2, title: '人資專員',     en: 'HR Specialist',       pct: 25, salary: 52000,  diff: '中', icon: <IUsers size={14}/>,     color: '#06B6D4', delta: '+NT$12K' },
    { rank: 3, title: '營運專員',     en: 'Operations',          pct: 18, salary: 58000,  diff: '中', icon: <ITarget size={14}/>,    color: '#F97066', delta: '+NT$18K' },
    { rank: 4, title: '執行長特助',   en: 'CEO Assistant',       pct: 9,  salary: 75000,  diff: '高', icon: <ICompass size={14}/>,   color: '#F59E0B', delta: '+NT$35K' },
  ],
  '業務人員': [
    { rank: 1, title: '業務經理',     en: 'Sales Manager',       pct: 52, salary: 85000,  diff: '中', icon: <IUsers size={14}/>,     color: '#0034AF', delta: '+NT$30K' },
    { rank: 2, title: '客戶成功經理', en: 'Customer Success',    pct: 20, salary: 75000,  diff: '中', icon: <IHeart size={14}/>,     color: '#06B6D4', delta: '+NT$20K' },
    { rank: 3, title: '產品經理',     en: 'Product Manager',     pct: 18, salary: 92000,  diff: '高', icon: <ITarget size={14}/>,    color: '#F97066', delta: '+NT$37K' },
    { rank: 4, title: '業務副總',     en: 'VP of Sales',         pct: 10, salary: 180000, diff: '極高', icon: <ITrophy size={14}/>,  color: '#F59E0B', delta: '+NT$125K' },
  ],
};

const PathNavigator = ({ activeRole, onRole }) => {
  const path = PATHS[activeRole] || PATHS['軟體工程師'];
  const startSalary = 80000;
  const roles = Object.keys(PATHS);

  return (
    <section className="relative max-w-[1320px] mx-auto px-8 mt-10" data-screen-label="03 Path Navigator">
      <article className="clean-card p-8">
        <div className="flex items-start justify-between flex-wrap gap-4 mb-7">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-mist text-career flex items-center justify-center"><IMap size={20}/></div>
            <div>
              <div className="font-mono text-[11px] tracking-[0.22em] text-career">CAREER PATH · 轉職路徑導航</div>
              <h2 className="font-tc font-extrabold text-navy-950 mt-0.5" style={{ fontSize: 28, letterSpacing: '-0.02em' }}>
                看看別人從「{activeRole}」出發，後來都去了哪裡
              </h2>
              <p className="font-tc text-navy-950/55 text-[14px] mt-1.5">基於 12,438 篇職涯路徑資料 · 3-5 年內常見轉換</p>
            </div>
          </div>
          <div className="inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-amber-50 border border-amber-200">
            <ILightbulb size={14} className="text-amber-600"/>
            <span className="font-tc text-[12px] text-amber-700">此數據來自模擬大數據分析 · 僅供參考</span>
          </div>
        </div>

        <div className="grid grid-cols-12 gap-8">
          {/* role selector */}
          <div className="col-span-4">
            <div className="font-mono text-[10.5px] tracking-[0.22em] text-navy-950/45 mb-3">SELECT ROLE · 起始職位</div>
            <div className="space-y-2">
              {roles.map(r => (
                <button key={r} onClick={() => onRole(r)}
                  className={`w-full flex items-center gap-3 p-3.5 rounded-xl text-left transition border-2
                    ${r === activeRole
                      ? 'bg-career text-white border-career shadow-lg shadow-career/30'
                      : 'bg-white border-cool/80 text-navy-950 hover:border-career'}`}>
                  <div className={`w-10 h-10 rounded-lg flex items-center justify-center
                    ${r === activeRole ? 'bg-white/15 text-white' : 'bg-mist text-career'}`}>
                    <IBriefcase size={16}/>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-tc font-extrabold text-[14.5px]">{r}</div>
                    <div className={`font-mono text-[10.5px] tracking-wide mt-0.5 ${r === activeRole ? 'text-white/65' : 'text-navy-950/45'}`}>
                      起薪 NT${startSalary.toLocaleString()} · 樣本 {Math.floor(Math.random()*3000+1000)}
                    </div>
                  </div>
                  {r === activeRole && <ICheck size={16}/>}
                </button>
              ))}
            </div>

            {/* starting point card */}
            <div className="mt-5 rounded-2xl p-4 bg-mist/50 border border-cool/80">
              <div className="font-mono text-[10.5px] tracking-[0.22em] text-career mb-2">STARTING POINT · 起點</div>
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-xl bg-career text-white flex items-center justify-center"><IBriefcase size={18}/></div>
                <div>
                  <div className="font-tc font-extrabold text-navy-950 text-[15px]">{activeRole}</div>
                  <div className="font-mono text-[11px] text-navy-950/55 mt-0.5">平均月薪 NT${startSalary.toLocaleString()}</div>
                </div>
              </div>
            </div>
          </div>

          {/* pathway visualization */}
          <div className="col-span-8">
            <div className="relative pl-12">
              {/* dotted vertical line */}
              <div className="absolute left-5 top-2 bottom-2 w-px pathway-line" />

              {/* origin marker */}
              <div className="absolute left-0 top-0 w-11 h-11 rounded-full bg-career text-white flex items-center justify-center shadow-lg shadow-career/40 border-4 border-white">
                <IBriefcase size={16}/>
              </div>
              <div className="mb-6 pb-4 border-b border-navy-950/8">
                <div className="font-mono text-[10.5px] tracking-[0.22em] text-career">YEAR 0 · 起點</div>
                <div className="font-tc font-extrabold text-navy-950 text-[18px] mt-0.5">{activeRole}</div>
              </div>

              {/* path nodes */}
              <div className="space-y-4">
                {path.map((node, i) => {
                  const diffStyle = node.diff === '低'  ? { bg: 'bg-emerald-100', fg: 'text-emerald-700' }
                                  : node.diff === '中'  ? { bg: 'bg-amber-100', fg: 'text-amber-700' }
                                  : node.diff === '高'  ? { bg: 'bg-rose-100',  fg: 'text-rose-700' }
                                                        : { bg: 'bg-violet-100', fg: 'text-violet-700' };
                  return (
                    <div key={node.title} className="relative">
                      {/* node dot */}
                      <div className="absolute -left-12 top-3 w-11 h-11 rounded-full flex items-center justify-center text-white border-4 border-white"
                           style={{ background: node.color, boxShadow: `0 10px 24px -8px ${node.color}` }}>
                        {node.icon}
                      </div>
                      {/* card */}
                      <div className="rounded-2xl border border-cool/80 bg-white p-5 hover:border-career hover:shadow-lg transition">
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="font-mono font-extrabold text-[12px] tracking-wide" style={{ color: node.color }}>
                                #{node.rank} 路徑
                              </span>
                              <span className={`px-2 py-0.5 rounded text-[10px] font-tc font-bold ${diffStyle.bg} ${diffStyle.fg}`}>
                                難度 · {node.diff}
                              </span>
                            </div>
                            <h4 className="font-tc font-extrabold text-navy-950 mt-1.5" style={{ fontSize: 19 }}>{node.title}</h4>
                            <div className="font-mono text-[10.5px] text-navy-950/45 mt-0.5 tracking-wide">{node.en}</div>
                          </div>
                          <div className="text-right">
                            <div className="font-mono font-extrabold text-navy-950 text-[20px]">${(node.salary/1000)}K</div>
                            <div className="text-emerald-600 font-mono font-bold text-[11px] mt-0.5">{node.delta}</div>
                          </div>
                        </div>

                        {/* conversion rate bar */}
                        <div className="mt-4">
                          <div className="flex items-center justify-between mb-1.5">
                            <span className="font-tc text-[11.5px] text-navy-950/65 inline-flex items-center gap-1">
                              <IUsers size={11}/>轉換率
                            </span>
                            <span className="font-mono font-extrabold text-[13px]" style={{ color: node.color }}>{node.pct}%</span>
                          </div>
                          <div className="bar"><span style={{ width: `${node.pct}%`, background: node.color }}/></div>
                        </div>

                        {/* footer actions */}
                        <div className="mt-4 pt-3 border-t border-navy-950/8 flex items-center justify-between">
                          <div className="flex items-center gap-3 text-[11.5px] font-tc text-navy-950/55">
                            <span className="inline-flex items-center gap-1"><IClock size={11}/>平均 {2 + i} 年達成</span>
                            <span className="w-px h-3.5 bg-navy-950/15" />
                            <span className="inline-flex items-center gap-1"><IBuilding size={11}/>{Math.floor(node.pct * 8)} 家公司</span>
                          </div>
                          <a href="#" className="inline-flex items-center gap-1 text-career text-[12.5px] font-tc font-bold hover:underline">
                            探索路徑 <IArrow size={11}/>
                          </a>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </article>
    </section>
  );
};

// ─── AI COACH SESSION ───────────────────────────────────────
const AICoach = () => (
  <section className="relative max-w-[1320px] mx-auto px-8 mt-10" data-screen-label="04 AI Coach">
    <article className="clean-card p-8 relative overflow-hidden">
      <div className="absolute -right-10 -top-10 opacity-[0.07] pointer-events-none"><StarCompass size={420} color="#0034AF"/></div>
      <div className="relative grid grid-cols-12 gap-8 items-stretch">
        {/* left: intro */}
        <div className="col-span-5">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-career to-sky2-400 text-white flex items-center justify-center shadow-glow">
              <IBrain size={20}/>
            </div>
            <div>
              <div className="font-mono text-[11px] tracking-[0.22em] text-career">AI COACH · 智能教練</div>
              <h2 className="font-tc font-extrabold text-navy-950 mt-0.5" style={{ fontSize: 26, letterSpacing: '-0.02em' }}>
                和你的 AI 職涯教練聊聊
              </h2>
            </div>
          </div>
          <p className="font-tc text-navy-950/65 mt-4 text-[14px] leading-relaxed">
            基於 12 大產業、38 萬筆通報訓練的職涯模型。模擬面試、薪資談判、職涯規劃 — 隨時隨地，零成本諮詢。
          </p>

          <div className="mt-6 space-y-2.5">
            {[
              { i: <ITarget size={14}/>, t: '模擬面試演練', d: '隨機從題庫抽 10 題，你回答後給出評分與改進建議。' },
              { i: <ICoin size={14}/>,   t: '薪資談判教練', d: '輸入 offer 細節，模擬 HR 對話與還價策略。' },
              { i: <ICompass size={14}/>, t: '5 年職涯規劃', d: '依你的興趣與技能，產出 3 條可能的路徑與里程碑。' },
            ].map(f => (
              <div key={f.t} className="flex items-start gap-3 p-3 rounded-xl bg-mist/40 border border-cool/60">
                <div className="w-9 h-9 rounded-lg bg-white text-career flex items-center justify-center shrink-0">{f.i}</div>
                <div className="flex-1 min-w-0">
                  <div className="font-tc font-bold text-navy-950 text-[13.5px]">{f.t}</div>
                  <div className="font-tc text-[11.5px] text-navy-950/55 mt-0.5 leading-snug">{f.d}</div>
                </div>
                <button className="text-career text-[12px] font-tc font-bold inline-flex items-center gap-0.5">試試 <IArrow size={11}/></button>
              </div>
            ))}
          </div>

          <div className="mt-5 flex items-center gap-3 text-[11.5px] font-tc text-navy-950/55">
            <span className="inline-flex items-center gap-1"><ICheck size={11} className="text-emerald-500"/>對話加密儲存</span>
            <span className="inline-flex items-center gap-1"><ISparkle size={11} className="text-career"/>每月 50 次免費</span>
          </div>
        </div>

        {/* right: chat preview */}
        <div className="col-span-7">
          <div className="rounded-2xl border border-cool/80 bg-gradient-to-br from-mist/40 to-white p-5 h-full">
            <div className="flex items-center justify-between pb-3 border-b border-navy-950/8">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-career to-sky2-400 text-white flex items-center justify-center"><IBrain size={14}/></div>
                <div>
                  <div className="font-tc font-extrabold text-navy-950 text-[13.5px]">Scope · 你的 AI 教練</div>
                  <div className="font-mono text-[10px] text-emerald-600 mt-0.5 inline-flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 anim-blink"/>在線 · 隨時可問
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-1.5">
                <button className="w-8 h-8 rounded-lg hover:bg-mist text-navy-950/55 inline-flex items-center justify-center"><IRefresh size={13}/></button>
                <button className="w-8 h-8 rounded-lg hover:bg-mist text-navy-950/55 inline-flex items-center justify-center"><IPlay size={13}/></button>
              </div>
            </div>

            <div className="mt-4 space-y-3 max-h-[400px] overflow-y-auto no-scrollbar">
              {/* user */}
              <div className="flex justify-end">
                <div className="max-w-[78%] rounded-2xl rounded-tr-md px-4 py-3 bg-career text-white">
                  <p className="font-tc text-[13.5px] leading-relaxed">我剛拿到台積電軟工 NT$125,000 月薪 + 分紅 80 萬，跟 Google 台灣 NT$150,000 月薪 + 股票。怎麼選？</p>
                  <div className="font-mono text-[9.5px] text-white/65 mt-1 text-right">14:32</div>
                </div>
              </div>

              {/* AI */}
              <div className="flex items-start gap-2.5">
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-career to-sky2-400 text-white flex items-center justify-center shrink-0"><IBrain size={13}/></div>
                <div className="max-w-[82%] rounded-2xl rounded-tl-md px-4 py-3 bg-white border border-cool/80">
                  <p className="font-tc text-[13.5px] text-navy-950 leading-relaxed">恭喜！這兩個都是極具吸引力的 offer。讓我幫你拆解：</p>
                  <ul className="mt-2 space-y-1.5 font-tc text-[12.5px] text-navy-950/80">
                    <li className="flex items-start gap-1.5">
                      <span className="text-career font-bold mt-0.5">①</span>
                      <span><span className="font-bold">總包年薪</span>：台積電 ≈ NT$230 萬（含分紅），Google ≈ NT$280 萬（含股票 4 年解鎖）。</span>
                    </li>
                    <li className="flex items-start gap-1.5">
                      <span className="text-career font-bold mt-0.5">②</span>
                      <span><span className="font-bold">職涯深度</span>：台積電硬體深耕、Google 偏服務開發 — 看你想往哪方向走。</span>
                    </li>
                    <li className="flex items-start gap-1.5">
                      <span className="text-career font-bold mt-0.5">③</span>
                      <span><span className="font-bold">退場性</span>：Google 履歷在跨國市場流動性更高。</span>
                    </li>
                  </ul>
                  <div className="mt-3 p-2.5 rounded-lg bg-amber-50 border border-amber-200/80">
                    <div className="font-tc text-[12px] text-amber-800 inline-flex items-start gap-1.5">
                      <ILightbulb size={12} className="mt-0.5 shrink-0"/>
                      <span>想用 Offer 決策矩陣比較看看？我可以幫你預填 ↗</span>
                    </div>
                  </div>
                  <div className="font-mono text-[9.5px] text-navy-950/40 mt-2">14:32 · 模型 Career Scope v3</div>
                </div>
              </div>

              {/* suggested replies */}
              <div className="flex flex-wrap gap-1.5 pt-2">
                {['用矩陣比較', '幫我談薪資', '5 年後會怎樣？'].map(s => (
                  <button key={s} className="px-2.5 h-7 rounded-full bg-mist text-career text-[11.5px] font-tc font-semibold hover:bg-career hover:text-white">
                    {s}
                  </button>
                ))}
              </div>
            </div>

            {/* input */}
            <div className="mt-4 flex items-center gap-2 p-1.5 rounded-xl border border-cool bg-white">
              <input className="flex-1 h-9 bg-transparent outline-none px-2.5 text-[13px] font-tc text-navy-950 placeholder:text-navy-950/35"
                     placeholder="輸入你的職涯問題…" />
              <button className="h-9 px-3 rounded-lg bg-career text-white text-[12.5px] font-tc font-bold inline-flex items-center gap-1">
                送出 <IArrow size={11}/>
              </button>
            </div>
          </div>
        </div>
      </div>
    </article>
  </section>
);

// ─── FAQ / TIPS ─────────────────────────────────────────────
const StrategyTips = () => {
  const tips = [
    { t: '什麼時候是跳槽最好時機？', d: '通常是年終後 2 個月、或拿到績效評估後。Career Scope 推薦至少待滿 18 個月再考慮。' },
    { t: '薪資談判的「漂亮數字」？', d: '通常 +15-25% 是合理範圍。若你有同行業 2+ 個 offer，可以要求 +30% 起談。' },
    { t: 'Offer 比較不只看薪水？', d: '通勤、WLB、成長、文化、福利 — 5 項合計比薪資差距更重要。我們的矩陣會自動加權。' },
    { t: '轉職跨產業可行嗎？', d: '可行，但前 6 個月薪資可能持平或微降。長期看你的技能複利。' },
    { t: '面試 ghosting 怎麼辦？', d: '7 天後可以禮貌追問，再 7 天沒回應就視為結束。把時間花在更積極的公司上。' },
    { t: '什麼樣的公司值得待？', d: '查看 Career Scope 雷達 — 薪資、成長、文化任一項 ≥ 85 通常是好選擇。' },
  ];
  return (
    <section className="relative max-w-[1320px] mx-auto px-8 mt-10 mb-16" data-screen-label="05 Tips">
      <div className="flex items-end justify-between mb-6">
        <div>
          <div className="font-mono text-[11px] tracking-[0.22em] text-career">STRATEGY TIPS · 職涯智慧</div>
          <h2 className="font-tc font-extrabold text-navy-950 mt-1.5" style={{ fontSize: 28, letterSpacing: '-0.02em' }}>
            別人不會告訴你的事
          </h2>
        </div>
        <a href="#" className="text-career text-[14px] font-tc font-bold inline-flex items-center gap-1 hover:underline">全部 FAQ <IArrow size={13}/></a>
      </div>
      <div className="grid grid-cols-3 gap-5">
        {tips.map((tip, i) => (
          <article key={i} className="clean-card p-5 hover:border-career transition group">
            <div className="flex items-start gap-3">
              <span className="w-9 h-9 rounded-lg bg-mist text-career font-mono font-extrabold text-[13px] inline-flex items-center justify-center shrink-0">
                {String(i+1).padStart(2,'0')}
              </span>
              <div className="flex-1 min-w-0">
                <h4 className="font-tc font-extrabold text-navy-950 text-[14.5px] leading-snug group-hover:text-career">{tip.t}</h4>
                <p className="font-tc text-navy-950/65 text-[12.5px] mt-2 leading-relaxed">{tip.d}</p>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
};

Object.assign(window, { Navbar, Hero, OfferMatrix, PathNavigator, AICoach, StrategyTips });
