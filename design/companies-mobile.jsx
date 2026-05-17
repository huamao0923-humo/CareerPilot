// Mobile views for Companies page

const MobileCompaniesList = () => (
  <div className="relative h-full bg-mist/40 overflow-hidden">
    {/* status bar */}
    <div className="h-12 flex items-center justify-between px-7 pt-3 text-navy-950 text-[12px] font-semibold font-mono">
      <span>9:41</span>
      <div className="flex items-center gap-1 text-navy-950/70">●●●● WiFi 87%</div>
    </div>

    {/* sticky compact hero */}
    <div className="relative hero-bg overflow-hidden">
      <OrbitRings tone="#67D6FF" />
      <div className="absolute -right-12 -top-10 pointer-events-none"><StarCompass size={220} opacity={0.18} /></div>
      <div className="relative px-5 pt-4 pb-5">
        <div className="flex items-center gap-2">
          <button className="w-9 h-9 rounded-lg glass text-white flex items-center justify-center"><IArrow size={14} className="rotate-180"/></button>
          <div className="flex-1">
            <div className="font-mono text-[9px] tracking-[0.22em] text-sky2-300">DISCOVER · 公司檢索</div>
            <div className="font-tc font-extrabold text-white text-[15px] mt-0.5">探索 <span className="text-gradient-hero">幸福企業</span></div>
          </div>
          <button className="w-9 h-9 rounded-lg glass text-white flex items-center justify-center"><IBookmark size={14}/></button>
        </div>
        {/* search */}
        <div className="mt-4 flex items-center gap-1.5 p-1 rounded-full bg-white shadow-2xl shadow-navy-950/40">
          <div className="pl-3 text-navy-950/40"><ISearch size={14}/></div>
          <input className="flex-1 h-9 bg-transparent outline-none text-navy-950 text-[12.5px] font-tc placeholder:text-navy-950/40" placeholder="搜尋公司名稱…" />
          <button className="h-9 w-9 rounded-full bg-career text-white inline-flex items-center justify-center"><IArrow size={13}/></button>
        </div>
        {/* industry pill scroll */}
        <div className="mt-3 flex gap-1.5 overflow-x-auto no-scrollbar -mx-5 px-5">
          {['全部','科技','金融','製造','醫療','媒體','零售'].map((t,i) => (
            <button key={t} className={`shrink-0 px-3 h-7 rounded-full text-[11px] font-tc font-semibold inline-flex items-center gap-1
              ${i===0 ? 'bg-white text-career shadow' : 'glass text-white/85'}`}>
              {i===0 && <ICheck size={10}/>}{t}
            </button>
          ))}
        </div>
      </div>
    </div>

    {/* results bar */}
    <div className="px-5 py-3 flex items-center justify-between bg-white border-b border-navy-950/8">
      <div className="font-tc text-[12.5px] text-navy-950/80"><span className="font-extrabold text-navy-950">247</span> 家公司</div>
      <div className="flex items-center gap-1.5">
        <button className="inline-flex items-center gap-1 h-7 px-2.5 rounded-md border border-cool text-[11px] font-tc text-navy-950/70">
          <IFilter size={11}/> 篩選 <span className="text-career font-bold">4</span>
        </button>
        <button className="inline-flex items-center gap-1 h-7 px-2.5 rounded-md border border-cool text-[11px] font-tc text-navy-950/70">
          熱門 <IChevronDown size={10}/>
        </button>
      </div>
    </div>

    {/* filter chips */}
    <div className="flex gap-1.5 px-5 py-2 overflow-x-auto no-scrollbar bg-white border-b border-navy-950/8">
      {['科技 / 軟體','半導體','評分 ≥ 3.5★','遠端工作'].map(f => (
        <span key={f} className="shrink-0 inline-flex items-center gap-1 pl-2 pr-1 h-6 rounded-full bg-mist text-career text-[10.5px] font-tc font-semibold">
          {f}
          <button className="w-3.5 h-3.5 rounded-full hover:bg-career/10 inline-flex items-center justify-center"><IX size={8}/></button>
        </span>
      ))}
    </div>

    {/* cards */}
    <div className="p-4 space-y-3 overflow-y-auto no-scrollbar" style={{ height: 'calc(100% - 320px)' }}>
      {[
        { name: '台積電', en: 'TSMC', initials: 'TSM', logoBg: '#0034AF', industry: '半導體', size: '50,000+ 人', rating: 4.8, reviews: 2184, salary: 92, wlb: 58, growth: 88, avgSalary: 138000, trend: '+8.2%', hot: true },
        { name: 'LINE 台灣', en: 'LINE Taiwan', initials: 'LIN', logoBg: '#10B981', industry: '軟體', size: '1,000+ 人', rating: 4.6, reviews: 412, salary: 88, wlb: 82, growth: 79, avgSalary: 92000, trend: '+7.5%' },
        { name: '聯發科技', en: 'MediaTek', initials: 'MTK', logoBg: '#16A34A', industry: '半導體', size: '20,000+ 人', rating: 4.5, reviews: 986, salary: 86, wlb: 64, growth: 81, avgSalary: 118000, trend: '+6.1%' },
      ].map(c => (
        <div key={c.name} className="bg-white rounded-2xl border border-cool/80 p-3.5 shadow-sm">
          <div className="flex items-start gap-2.5">
            <div className="w-12 h-12 rounded-xl font-extrabold text-white text-[11px] flex items-center justify-center" style={{ background: c.logoBg }}>{c.initials}</div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-1.5">
                <div className="font-tc font-extrabold text-navy-950 text-[14px] truncate">{c.name}</div>
                {c.hot && <span className="px-1 py-0.5 rounded text-[8.5px] font-bold text-white bg-rose-500">HOT</span>}
              </div>
              <div className="font-mono text-[9.5px] text-navy-950/45 mt-0.5">{c.en}</div>
              <div className="mt-1 flex items-center gap-1.5">
                <span className="px-1.5 py-0.5 rounded bg-mist text-career text-[9.5px] font-tc font-semibold">{c.industry}</span>
                <span className="font-tc text-[10px] text-navy-950/55 inline-flex items-center gap-0.5"><IUsers size={10}/>{c.size}</span>
              </div>
            </div>
          </div>
          <div className="mt-2.5 flex items-center gap-1.5">
            <div className="flex items-center">
              {Array.from({length:5}).map((_,i) => <IStar key={i} size={10} className={i < Math.round(c.rating) ? 'text-amber-400' : 'text-navy-950/15'}/>)}
            </div>
            <span className="font-mono font-bold text-navy-950 text-[11px]">{c.rating}</span>
            <span className="text-navy-950/50 font-tc text-[10px]">({c.reviews})</span>
            <span className="ml-auto text-emerald-600 font-mono text-[9.5px] font-bold inline-flex items-center gap-0.5">
              <ITrending size={9}/>{c.trend}
            </span>
          </div>
          <div className="mt-2.5 grid grid-cols-3 gap-2">
            {[
              { l: '薪資', v: c.salary, c: '#0034AF' },
              { l: '生活', v: c.wlb, c: '#2DB4FF' },
              { l: '成長', v: c.growth, c: '#10B981' },
            ].map(s => (
              <div key={s.l}>
                <div className="flex items-baseline justify-between">
                  <span className="font-tc text-[9.5px] text-navy-950/55">{s.l}</span>
                  <span className="font-mono text-[10px] font-bold" style={{ color: s.c }}>{s.v}%</span>
                </div>
                <div className="bar mt-1" style={{ height: 4 }}>
                  <span style={{ width: `${s.v}%`, background: s.c }} />
                </div>
              </div>
            ))}
          </div>
          <div className="mt-3 pt-2.5 border-t border-navy-950/8 flex items-center justify-between">
            <div>
              <div className="text-[8.5px] text-navy-950/45 font-tc">平均月薪</div>
              <div className="font-mono font-extrabold text-navy-950 text-[12px]">NT${c.avgSalary.toLocaleString()}</div>
            </div>
            <button className="inline-flex items-center gap-1 h-7 px-2.5 rounded-md bg-mist text-career font-tc font-semibold text-[11px]">查看 <IArrow size={10}/></button>
          </div>
        </div>
      ))}
    </div>

    {/* bottom tab bar */}
    <div className="absolute left-0 right-0 bottom-0 h-16 bg-white border-t border-navy-950/8 flex items-center justify-around">
      {[
        { i: <INews size={18}/>, l: '情報' },
        { i: <IBuilding size={18}/>, l: '公司', active: true },
        { i: <ITrending size={18}/>, l: '數據' },
        { i: <IUsers size={18}/>, l: '我' },
      ].map(it => (
        <button key={it.l} className={`flex flex-col items-center gap-0.5 ${it.active ? 'text-career' : 'text-navy-950/45'}`}>
          {it.i}<span className="font-tc text-[10px] font-semibold">{it.l}</span>
        </button>
      ))}
    </div>
  </div>
);

const MobileFilterDrawer = () => (
  <div className="relative h-full bg-white overflow-hidden">
    {/* status */}
    <div className="h-12 flex items-center justify-between px-7 pt-3 text-navy-950 text-[12px] font-semibold font-mono">
      <span>9:41</span>
      <div className="flex items-center gap-1 text-navy-950/70">●●●● WiFi 87%</div>
    </div>

    {/* drawer handle */}
    <div className="px-5 py-3 flex items-center justify-between border-b border-navy-950/8">
      <div className="flex items-center gap-2">
        <div className="w-8 h-8 rounded-lg bg-mist text-career flex items-center justify-center"><IFilter size={14}/></div>
        <div>
          <div className="font-tc font-extrabold text-navy-950 text-[14px]">篩選條件</div>
          <div className="font-mono text-[9px] tracking-[0.18em] text-navy-950/40 mt-0.5">FILTERS · 4 ACTIVE</div>
        </div>
      </div>
      <button className="w-8 h-8 rounded-lg hover:bg-navy-950/5 flex items-center justify-center text-navy-950/45"><IX size={15}/></button>
    </div>

    {/* groups */}
    <div className="px-5 py-4 overflow-y-auto no-scrollbar" style={{ height: 'calc(100% - 178px)' }}>
      <div>
        <h4 className="font-tc font-extrabold text-navy-950 text-[12.5px]">產業別</h4>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {[
            { l: '科技 / 軟體', on: true },
            { l: '半導體', on: true },
            { l: '金融', on: false },
            { l: '製造', on: false },
            { l: '醫療', on: false },
            { l: '電信', on: false },
          ].map(c => (
            <button key={c.l} className={`px-3 h-8 rounded-full text-[11.5px] font-tc font-semibold inline-flex items-center gap-1
              ${c.on ? 'bg-career text-white' : 'bg-mist text-navy-950/70'}`}>
              {c.on && <ICheck size={10}/>}{c.l}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-5">
        <h4 className="font-tc font-extrabold text-navy-950 text-[12.5px]">公司規模</h4>
        <div className="mt-2 grid grid-cols-2 gap-1.5">
          {['新創 <100','中型 100-999','大型 1k+','跨國 10k+'].map((s,i) => (
            <button key={s} className={`h-9 rounded-lg text-[11.5px] font-tc font-semibold border
              ${i===1 ? 'bg-career text-white border-career' : 'bg-white text-navy-950/70 border-cool'}`}>{s}</button>
          ))}
        </div>
      </div>

      <div className="mt-5">
        <h4 className="font-tc font-extrabold text-navy-950 text-[12.5px]">最低評分</h4>
        <div className="mt-2 flex items-center justify-between mb-2">
          <div className="flex items-center gap-0.5">
            {Array.from({length:5}).map((_,i) => <IStar key={i} size={13} className={i<4 ? 'text-amber-400' : 'text-navy-950/15'}/>)}
          </div>
          <span className="font-mono text-[12px] font-bold text-navy-950">3.5 ★</span>
        </div>
        <div className="range-track" style={{ height: 4 }}>
          <div className="range-fill" style={{ width: '62%' }} />
          <div className="range-thumb" style={{ left: '62%', width: 16, height: 16 }} />
        </div>
      </div>

      <div className="mt-5">
        <h4 className="font-tc font-extrabold text-navy-950 text-[12.5px]">薪資範圍</h4>
        <div className="mt-2 flex items-center gap-2">
          <div className="flex-1 px-2.5 py-1.5 rounded-lg border border-cool bg-mist/40">
            <div className="text-[8.5px] text-navy-950/45 font-mono">MIN NT$</div>
            <div className="font-mono font-bold text-navy-950 text-[12px]">45,000</div>
          </div>
          <span className="text-navy-950/30">—</span>
          <div className="flex-1 px-2.5 py-1.5 rounded-lg border border-cool bg-mist/40">
            <div className="text-[8.5px] text-navy-950/45 font-mono">MAX NT$</div>
            <div className="font-mono font-bold text-navy-950 text-[12px]">120,000</div>
          </div>
        </div>
      </div>

      <div className="mt-5">
        <h4 className="font-tc font-extrabold text-navy-950 text-[12.5px]">工作福利</h4>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {[
            { l: '遠端工作', on: true },
            { l: '彈性工時', on: true },
            { l: '不打卡', on: false },
            { l: '年終≥4個月', on: false },
            { l: '股票分紅', on: false },
            { l: '生育補助', on: false },
          ].map(b => (
            <button key={b.l} className={`px-2.5 h-7 rounded-full text-[11px] font-tc inline-flex items-center gap-1
              ${b.on ? 'bg-career text-white' : 'bg-white border border-cool text-navy-950/65'}`}>
              {b.on && <ICheck size={10}/>}{b.l}
            </button>
          ))}
        </div>
      </div>
    </div>

    {/* bottom action */}
    <div className="absolute left-0 right-0 bottom-0 p-3 bg-white border-t border-navy-950/8 flex items-center gap-2">
      <button className="h-11 px-4 rounded-xl bg-mist text-career font-tc font-semibold text-[12.5px]">清除</button>
      <button className="flex-1 h-11 rounded-xl bg-career text-white font-tc font-semibold text-[12.5px] inline-flex items-center justify-center gap-2">
        套用篩選 <span className="font-mono text-[11px] opacity-80">(247 家)</span>
      </button>
    </div>
  </div>
);

const MobilePreview = () => (
  <section className="relative bg-mist/40 dot-grid border-t border-navy-950/8 py-24" data-screen-label="03 Mobile Preview">
    <div className="max-w-[1280px] mx-auto px-8">
      <div className="text-center mb-12">
        <div className="font-mono text-[11px] tracking-[0.22em] text-career">RESPONSIVE · 行動裝置預覽</div>
        <h2 className="font-tc font-extrabold text-navy-950 mt-2" style={{ fontSize: 36, letterSpacing: '-0.02em' }}>
          手機上的公司檢索
        </h2>
        <p className="font-tc text-navy-950/60 mt-2 text-[15px]">
          側欄變成展開式抽屜，篩選變成水平 pill。
        </p>
      </div>
      <div className="flex items-start justify-center gap-12">
        <div className="device">
          <div className="device-screen">
            <div className="notch"/>
            <MobileCompaniesList />
          </div>
          <div className="mt-4 text-center font-mono text-[11px] tracking-[0.18em] text-navy-950/45">01 · LIST VIEW</div>
        </div>
        <div className="device">
          <div className="device-screen">
            <div className="notch"/>
            <MobileFilterDrawer />
          </div>
          <div className="mt-4 text-center font-mono text-[11px] tracking-[0.18em] text-navy-950/45">02 · FILTER DRAWER</div>
        </div>

        {/* Spec sheet */}
        <div className="w-[280px] mt-6">
          <div className="font-mono text-[11px] tracking-[0.22em] text-career mb-3">RESPONSIVE BEHAVIOR</div>
          <h3 className="font-tc font-extrabold text-navy-950 text-[20px] mb-4">破折點 · Breakpoints</h3>
          <div className="space-y-3">
            {[
              { l: '≥1280px', r: '3-up grid · sticky sidebar' },
              { l: '768–1279px', r: '2-up grid · sidebar collapses' },
              { l: '≤767px', r: '1-up cards · filter drawer' },
            ].map(b => (
              <div key={b.l} className="p-3 rounded-lg bg-white border border-navy-950/8">
                <div className="font-mono text-[11px] text-career font-bold">{b.l}</div>
                <div className="font-tc text-[12px] text-navy-950/65 mt-1">{b.r}</div>
              </div>
            ))}
          </div>
          <div className="mt-6 p-4 rounded-2xl bg-navy-950 text-white">
            <div className="font-mono text-[10px] tracking-[0.22em] text-sky2-300">TOUCH TARGETS</div>
            <div className="font-tc font-extrabold text-[18px] mt-1">44 × 44 pt</div>
            <div className="font-tc text-white/60 text-[11.5px] mt-1">所有可點擊區域 ≥ Apple HIG 最小值</div>
          </div>
        </div>
      </div>
    </div>
  </section>
);

Object.assign(window, { MobilePreview });
