// Mobile preview — a scaled-down version of the landing page in a device frame.
// Rendered as a separate panel below the main desktop mockup.

const MobileHero = () => (
  <div className="relative h-full overflow-hidden hero-bg">
    <OrbitRings tone="#67D6FF" />
    <div className="absolute -right-20 top-32 pointer-events-none">
      <StarCompass size={280} opacity={0.16} />
    </div>
    <div className="absolute -left-20 top-20 w-48 h-48 rounded-full" style={{ background: 'radial-gradient(closest-side, rgba(0,52,175,0.6), transparent 70%)', filter: 'blur(30px)' }} />
    {/* status bar */}
    <div className="relative h-12 flex items-center justify-between px-7 pt-3 text-white text-[12px] font-semibold font-mono">
      <span>9:41</span>
      <div className="flex items-center gap-1">
        <span>●●●●</span>
        <span>WiFi</span>
        <span>87%</span>
      </div>
    </div>

    {/* mini navbar */}
    <div className="relative px-5 mt-3 flex items-center justify-between">
      <div className="flex items-center gap-2">
        <ShieldCompass size={26} />
        <div className="leading-none">
          <div className="text-white font-extrabold text-[13px]">Career Scope</div>
          <div className="font-tc text-white/60 text-[8.5px] tracking-[0.18em] mt-0.5">職 涯 系 統</div>
        </div>
      </div>
      <button className="w-8 h-8 rounded-lg glass-strong text-white flex items-center justify-center">
        <Icon size={14}><path d="M4 6h16M4 12h16M4 18h16"/></Icon>
      </button>
    </div>

    {/* hero copy */}
    <div className="relative px-6 mt-10 text-center">
      <div className="inline-flex items-center gap-1.5 px-3 h-7 rounded-full glass-strong text-white/85 text-[10px] font-tc">
        <ISparkle size={11} className="text-sky2-300" />
        AI 職涯副駕駛
      </div>
      <h1 className="font-tc font-extrabold mt-5 text-white" style={{ fontSize: 36, lineHeight: 1.1, letterSpacing: '-0.02em' }}>
        探索 <span className="text-gradient-hero">職涯方向</span><br/>
        成就 <span className="text-gradient-hero">更好的你</span>
      </h1>
      <p className="font-tc mt-3 text-white/70 text-[13px] leading-relaxed">
        真實薪資、面試題庫、職場評價，一站掌握。
      </p>
      <div className="mt-5 flex flex-col gap-2.5">
        <button className="h-11 rounded-xl bg-career text-white font-tc font-semibold text-[14px] inline-flex items-center justify-center gap-2 shadow-glow">
          <ITrending size={15}/> 探索薪資數據
        </button>
        <button className="h-11 rounded-xl border-2 border-white/80 text-white font-tc font-semibold text-[14px] inline-flex items-center justify-center gap-2">
          <INews size={15}/> 最新情報
        </button>
      </div>
      {/* search */}
      <div className="mt-5 flex items-center gap-1.5 p-1 rounded-full bg-white shadow-2xl shadow-navy-950/40">
        <div className="pl-3 text-navy-950/40"><ISearch size={14}/></div>
        <input className="flex-1 h-9 bg-transparent outline-none text-navy-950 text-[12.5px] font-tc placeholder:text-navy-950/40" defaultValue="台積電" />
        <button className="h-9 px-3 rounded-full bg-career text-white text-[12px] font-tc font-semibold">搜尋</button>
      </div>
      {/* stat row */}
      <div className="mt-6 grid grid-cols-3 gap-2 text-center">
        {[
          { n: '5,200+', l: '家公司' },
          { n: '12,438', l: '篇評論' },
          { n: '38萬', l: '筆薪資' },
        ].map((s) => (
          <div key={s.l}>
            <div className="stat-num font-extrabold text-[18px] tracking-tight">{s.n}</div>
            <div className="font-tc text-white/55 text-[10px] mt-0.5">{s.l}</div>
          </div>
        ))}
      </div>
    </div>

    {/* persona card (single, peek) */}
    <div className="relative mt-7 px-5 pb-4">
      <div className="bg-white rounded-2xl p-4 shadow-2xl">
        <div className="top-bar mb-3" style={{ background: 'linear-gradient(90deg, #2DB4FF, #2DB4FF99)' }} />
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-lg flex items-center justify-center text-white bg-sky2-400">
            <IRocket size={18}/>
          </div>
          <div className="flex-1">
            <div className="font-mono text-[9px] tracking-[0.18em] text-sky2-400">NEW TO MARKET</div>
            <div className="font-tc font-extrabold text-navy-950 text-[15px] mt-0.5">我是求職新手</div>
            <p className="font-tc text-navy-950/60 text-[11px] mt-1.5 leading-snug">查看新人薪情、面試準備、公司文化評價。</p>
            <a className="mt-2 inline-flex items-center gap-1 font-tc font-semibold text-[12px] text-sky2-400">查看最新情報 <IArrow size={12}/></a>
          </div>
        </div>
      </div>
      {/* peek of next card */}
      <div className="mt-3 bg-white rounded-2xl p-3.5 shadow-xl opacity-90">
        <div className="top-bar mb-2.5" style={{ background: 'linear-gradient(90deg, #10B981, #10B98199)' }} />
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg flex items-center justify-center text-white bg-emerald-500">
            <ITrending size={16}/>
          </div>
          <div className="flex-1">
            <div className="font-tc font-extrabold text-navy-950 text-[14px]">我想轉職加薪</div>
            <div className="font-tc text-navy-950/55 text-[10.5px] mt-0.5">同職位薪資分佈、跳槽時機分析。</div>
          </div>
          <span className="px-1.5 py-0.5 rounded text-[8.5px] font-bold tracking-wider text-white bg-rose-500">HOT</span>
        </div>
      </div>
    </div>

    <div className="absolute bottom-0 left-0 right-0 h-20 pointer-events-none"
         style={{ background: 'linear-gradient(180deg, transparent, rgba(3,40,107,0.0))' }} />
  </div>
);

const MobileSearch = () => (
  <div className="relative h-full bg-white overflow-hidden">
    {/* status bar */}
    <div className="h-12 flex items-center justify-between px-7 pt-3 text-navy-950 text-[12px] font-semibold font-mono">
      <span>9:41</span>
      <div className="flex items-center gap-1 text-navy-950/70">●●●● WiFi 87%</div>
    </div>
    {/* header */}
    <div className="px-5 pt-2 pb-4 border-b border-navy-950/8">
      <div className="flex items-center gap-2">
        <button className="w-9 h-9 rounded-lg bg-mist text-career flex items-center justify-center"><IArrow size={14} className="rotate-180"/></button>
        <div className="flex-1 flex items-center gap-2 px-3 h-10 rounded-full bg-mist">
          <ISearch size={14} className="text-navy-950/40"/>
          <input defaultValue="台積電" className="flex-1 bg-transparent outline-none text-[13px] font-tc text-navy-950"/>
          <span className="text-[10px] font-mono text-navy-950/40">⌘K</span>
        </div>
      </div>
      <div className="flex items-center gap-1.5 mt-3 overflow-x-auto no-scrollbar -mx-5 px-5">
        {['全部','公司','薪資','評論','面試'].map((t,i) => (
          <button key={t} className={`shrink-0 px-3 h-8 rounded-full text-[11.5px] font-tc font-semibold ${i===1 ? 'bg-navy-950 text-white' : 'bg-mist text-navy-950/70'}`}>{t}</button>
        ))}
      </div>
    </div>
    {/* company card */}
    <div className="p-4">
      <div className="text-[10.5px] font-mono tracking-[0.18em] text-navy-950/40 mb-2">RESULT · 1 OF 4</div>
      <div className="rounded-2xl border border-navy-950/8 p-4 bg-white shadow-sm">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-11 h-11 rounded-xl bg-career text-white font-extrabold flex items-center justify-center text-[12px]">TSMC</div>
            <div>
              <div className="font-tc font-extrabold text-navy-950 text-[15px]">台積電</div>
              <div className="font-mono text-[10px] text-navy-950/45 mt-0.5">TSMC · <span className="font-tc">半導體</span></div>
            </div>
          </div>
          <div className="flex items-center gap-1 px-2 py-1 rounded-md bg-emerald-50 text-emerald-600 text-[11px] font-bold font-mono">
            <ITrending size={11}/> +8.2%
          </div>
        </div>
        <div className="mt-3 flex items-center gap-1">
          {Array.from({length: 5}).map((_,i) => <IStar key={i} size={11} className={i<4 ? 'text-amber-400' : 'text-navy-950/15'}/>)}
          <span className="ml-1 font-mono text-[11px] text-navy-950/55">4.3 · 2,184 篇評論</span>
        </div>
        <div className="mt-3 grid grid-cols-3 gap-2 text-center">
          {[
            { l: '年薪中位', v: '1.65M' },
            { l: '工時/週', v: '46hr' },
            { l: '推薦度', v: '78%' },
          ].map(s => (
            <div key={s.l} className="rounded-lg bg-mist py-2">
              <div className="font-mono text-[12px] font-bold text-navy-950">{s.v}</div>
              <div className="font-tc text-[9.5px] text-navy-950/55 mt-0.5">{s.l}</div>
            </div>
          ))}
        </div>
        <button className="mt-3 w-full h-9 rounded-lg bg-career text-white font-tc font-semibold text-[12.5px]">查看完整資料</button>
      </div>

      {/* trending tags */}
      <div className="mt-5">
        <div className="flex items-center gap-2 mb-2">
          <IFlame size={13} className="text-rose-500"/>
          <span className="font-tc font-bold text-navy-950 text-[12.5px]">熱搜標籤</span>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {['台積電','遠端工作','分紅','不加班','外派','PM 缺','英文環境'].map(t => (
            <span key={t} className="tag px-2.5 h-7 rounded-full text-[11px] font-tc inline-flex items-center">#{t}</span>
          ))}
        </div>
      </div>

      {/* bottom CTA mini */}
      <div className="mt-5 p-3.5 rounded-2xl hero-bg text-white relative overflow-hidden">
        <div className="absolute -right-6 -top-4 opacity-25"><StarCompass size={120}/></div>
        <div className="relative">
          <div className="font-tc text-[11px] text-white/70">加入社群</div>
          <div className="font-tc font-extrabold text-[15px] mt-0.5">你的經驗能改變某個人的職涯</div>
          <button className="mt-3 h-8 px-3 rounded-lg bg-white text-navy-950 font-tc font-bold text-[11.5px]">立即分享心得</button>
        </div>
      </div>
    </div>
  </div>
);

const MobilePreview = () => (
  <section className="relative bg-mist/40 dot-grid border-t border-navy-950/8 py-24" data-screen-label="09 Mobile Preview">
    <div className="max-w-[1280px] mx-auto px-8">
      <div className="text-center mb-12">
        <div className="font-mono text-[11px] tracking-[0.22em] text-career">RESPONSIVE · 行動裝置預覽</div>
        <h2 className="font-tc font-extrabold text-navy-950 mt-2" style={{ fontSize: 36, letterSpacing: '-0.02em' }}>
          手機與桌機一致的體驗
        </h2>
        <p className="font-tc text-navy-950/60 mt-2 text-[15px]">
          專為小螢幕優化的層級、字級與點擊區域。
        </p>
      </div>
      <div className="flex items-start justify-center gap-12">
        <div className="device">
          <div className="device-screen">
            <div className="notch" />
            <MobileHero />
          </div>
          <div className="mt-4 text-center font-mono text-[11px] tracking-[0.18em] text-navy-950/45">01 · LANDING</div>
        </div>
        <div className="device">
          <div className="device-screen">
            <div className="notch" />
            <MobileSearch />
          </div>
          <div className="mt-4 text-center font-mono text-[11px] tracking-[0.18em] text-navy-950/45">02 · COMPANY SEARCH</div>
        </div>

        {/* Spec sheet */}
        <div className="w-[280px] mt-6">
          <div className="font-mono text-[11px] tracking-[0.22em] text-career mb-3">SPEC SHEET</div>
          <h3 className="font-tc font-extrabold text-navy-950 text-[20px] mb-4">破折點 · Breakpoints</h3>
          <div className="space-y-3">
            {[
              { l: 'Mobile', r: '≤ 640px', n: 'sm' },
              { l: 'Tablet', r: '≤ 1024px', n: 'md' },
              { l: 'Desktop', r: '≥ 1280px', n: 'xl' },
            ].map(b => (
              <div key={b.l} className="flex items-center justify-between p-3 rounded-lg bg-white border border-navy-950/8">
                <div>
                  <div className="font-tc font-bold text-navy-950 text-[13px]">{b.l}</div>
                  <div className="font-mono text-[10.5px] text-navy-950/45 tracking-wide">{b.r}</div>
                </div>
                <div className="font-mono text-[11px] text-career bg-mist px-2 py-1 rounded">{b.n}</div>
              </div>
            ))}
          </div>
          <div className="mt-6 p-4 rounded-2xl bg-navy-950 text-white">
            <div className="font-mono text-[10px] tracking-[0.22em] text-sky2-300">PERFORMANCE</div>
            <div className="font-tc font-extrabold text-[18px] mt-1">98 / 100</div>
            <div className="font-tc text-white/60 text-[11.5px] mt-1">Lighthouse mobile · 首屏 1.2s</div>
            <div className="mt-3 h-1.5 bg-white/10 rounded-full overflow-hidden">
              <div className="h-full bg-gradient-to-r from-sky2-300 to-sky2-400" style={{ width: '98%' }} />
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
);

Object.assign(window, { MobilePreview });
