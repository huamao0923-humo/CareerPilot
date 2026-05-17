// Strategy Room mobile preview

const IMap = (p) => <Icon {...p}><path d="M9 4L3 7v13l6-3 6 3 6-3V4l-6 3z"/><path d="M9 4v13M15 7v13"/></Icon>;
const IBrain = (p) => <Icon {...p}><path d="M8 4a4 4 0 0 0-2 7.5c0 4.5 2 8.5 6 8.5s6-4 6-8.5A4 4 0 0 0 16 4a4 4 0 0 0-8 0z"/><path d="M12 4v16"/></Icon>;
const IScale = (p) => <Icon {...p}><path d="M6 21h12M12 3v18"/><path d="M5 7l-3 7a3 3 0 0 0 6 0z"/><path d="M19 7l3 7a3 3 0 0 1-6 0z"/><path d="M3 7h18"/></Icon>;
const IRefresh = (p) => <Icon {...p}><path d="M21 12a9 9 0 0 1-15.5 6.3L3 21M3 12a9 9 0 0 1 15.5-6.3L21 3"/><path d="M21 3v6h-6M3 21v-6h6"/></Icon>;
const ILightbulb = (p) => <Icon {...p}><path d="M9 18h6M10 22h4"/><path d="M12 2a6 6 0 0 0-4 10.5c1 1 1.5 2 1.5 3.5h5c0-1.5.5-2.5 1.5-3.5A6 6 0 0 0 12 2z"/></Icon>;
const ITrophy = (p) => <Icon {...p}><path d="M7 4h10v4a5 5 0 0 1-10 0z"/><path d="M5 5H3a3 3 0 0 0 3 3M19 5h2a3 3 0 0 1-3 3"/><path d="M9 14h6l-1 6h-4z"/><path d="M8 20h8"/></Icon>;
const IHeart = (p) => <Icon {...p}><path d="M12 21s-7-4.5-9.5-9C.7 8.5 3 4 7 4c2 0 3.5 1 5 3 1.5-2 3-3 5-3 4 0 6.3 4.5 4.5 8-2.5 4.5-9.5 9-9.5 9z"/></Icon>;
const IScale2 = (p) => <Icon {...p}><path d="M6 21h12M12 3v18"/></Icon>;
const IBriefcase = (p) => <Icon {...p}><rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2"/></Icon>;
const ITarget = (p) => <Icon {...p}><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5" fill="currentColor"/></Icon>;

// Mobile-specific extras that need to be in this scope too
const MobileStrategy1 = () => (
  <div className="relative h-full bg-mist/30 overflow-hidden">
    <div className="h-12 flex items-center justify-between px-7 pt-3 text-white text-[12px] font-semibold font-mono z-10 absolute left-0 right-0">
      <span>9:41</span><div className="flex items-center gap-1">●●●● WiFi 87%</div>
    </div>

    {/* hero */}
    <div className="relative hero-bg pt-14 pb-5 px-5 overflow-hidden">
      <OrbitRings tone="#67D6FF"/>
      <div className="absolute -right-12 -top-6 anim-twinkle"><StarCompass size={240} opacity={0.18}/></div>
      <div className="relative flex items-center gap-2">
        <button className="w-9 h-9 rounded-lg glass text-white inline-flex items-center justify-center"><IArrow size={14} className="rotate-180"/></button>
        <div className="font-mono text-[9.5px] tracking-[0.18em] text-white/65">STRATEGY · 戰情室</div>
      </div>
      <h1 className="relative font-tc font-extrabold mt-3 text-white text-[24px] leading-tight">
        求職 <span className="text-gradient-hero">戰情室</span>
      </h1>
      <p className="relative font-tc text-white/75 text-[11.5px] mt-1.5">理性決策 · 感性生活</p>
      <div className="relative mt-3 grid grid-cols-4 gap-1.5">
        {[
          { i: <IScale size={11}/>, l: '比較', on: true },
          { i: <IMap size={11}/>, l: '路徑' },
          { i: <IBrain size={11}/>, l: 'AI' },
          { i: <ITarget size={11}/>, l: '談判' },
        ].map(t => (
          <button key={t.l} className={`h-8 rounded-lg text-[10.5px] font-tc font-bold inline-flex items-center justify-center gap-1
            ${t.on ? 'bg-white text-navy-950' : 'glass text-white/85'}`}>
            {t.i}{t.l}
          </button>
        ))}
      </div>
    </div>

    <div className="px-4 -mt-3 pb-4 overflow-y-auto no-scrollbar" style={{ height: 'calc(100% - 220px)' }}>
      {/* matrix */}
      <div className="rounded-2xl bg-white border border-cool/80 p-3.5 shadow-sm">
        <div className="flex items-center gap-2 mb-3">
          <div className="w-7 h-7 rounded-lg bg-mist text-career inline-flex items-center justify-center"><IScale size={13}/></div>
          <div className="font-tc font-extrabold text-navy-950 text-[12.5px]">Offer 決策矩陣</div>
        </div>

        {/* 2 offers stacked */}
        <div className="space-y-2.5">
          {[
            { side: 'A', name: '公司 A', salary: 45000, score: 76, c: '#0034AF' },
            { side: 'B', name: '公司 B', salary: 52000, score: 82, c: '#10B981', winner: true },
          ].map(o => (
            <div key={o.side} className="rounded-xl border-2 p-3 relative" style={{ borderColor: o.winner ? '#10B981' : 'rgba(0,52,175,0.18)' }}>
              {o.winner && (
                <span className="absolute -top-2 right-3 px-2 py-0.5 rounded-full bg-emerald-500 text-white text-[8.5px] font-mono font-extrabold tracking-wider inline-flex items-center gap-1">
                  <ITrophy size={9}/>WINNER
                </span>
              )}
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center px-1.5 h-5 rounded text-white text-[8.5px] font-mono font-extrabold tracking-wider" style={{ background: o.c }}>OFFER {o.side}</span>
                <span className="font-mono font-extrabold text-[18px]" style={{ color: o.c }}>{o.score}</span>
              </div>
              <div className="mt-2 font-tc font-extrabold text-navy-950 text-[14px]">{o.name}</div>
              <div className="font-mono text-[10px] text-navy-950/50 mt-0.5">NT${o.salary.toLocaleString()} · 通勤 {o.side === 'A' ? 40 : 60} 分</div>
              <div className="mt-2 grid grid-cols-3 gap-1">
                {['薪資','WLB','成長'].map((l, i) => (
                  <div key={l}>
                    <div className="font-tc text-[8.5px] text-navy-950/50">{l}</div>
                    <div className="bar mt-1" style={{ height: 3 }}>
                      <span style={{ width: `${(70 + i*5)}%`, background: o.c }}/>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* winner banner */}
        <div className="mt-3 rounded-xl p-3 hero-bg text-white relative overflow-hidden">
          <div className="absolute -right-6 -top-4 opacity-30"><StarCompass size={110} color="#FFFFFF"/></div>
          <div className="relative">
            <div className="font-mono text-[9px] tracking-[0.22em] text-sky2-300">SYSTEM RECOMMENDATION</div>
            <div className="font-tc font-extrabold text-[14px] mt-1">建議選擇：<span className="text-gradient-hero">公司 B</span></div>
            <p className="font-tc text-white/75 text-[10.5px] mt-1 leading-snug">薪資 +7K · 成長 +1★ · 通勤 +20 分</p>
            <button className="mt-2 h-7 px-2.5 rounded-md bg-white text-navy-950 font-tc font-bold text-[10px]">下載報告</button>
          </div>
        </div>
      </div>

      {/* path nav teaser */}
      <div className="mt-3 rounded-2xl bg-white border border-cool/80 p-3.5">
        <div className="flex items-center gap-2 mb-2">
          <div className="w-7 h-7 rounded-lg bg-mist text-career inline-flex items-center justify-center"><IMap size={13}/></div>
          <div className="font-tc font-extrabold text-navy-950 text-[12.5px]">從「軟體工程師」出發</div>
        </div>
        <div className="space-y-1.5">
          {[
            { l: '資深工程師', pct: 60, s: 95, c: '#0034AF' },
            { l: '系統架構師', pct: 15, s: 120, c: '#F97066' },
            { l: '工程經理', pct: 10, s: 110, c: '#F59E0B' },
          ].map(n => (
            <div key={n.l} className="flex items-center gap-2 p-2 rounded-lg bg-mist/40">
              <span className="w-7 h-7 rounded-md text-white flex items-center justify-center" style={{ background: n.c }}><IBriefcase size={11}/></span>
              <div className="flex-1 min-w-0">
                <div className="font-tc font-bold text-navy-950 text-[11.5px]">{n.l}</div>
                <div className="bar mt-1" style={{ height: 3 }}>
                  <span style={{ width: `${n.pct}%`, background: n.c }}/>
                </div>
              </div>
              <div className="text-right">
                <div className="font-mono font-extrabold text-navy-950 text-[11px]">${n.s}K</div>
                <div className="font-mono text-[9px]" style={{ color: n.c }}>{n.pct}%</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>

    {/* bottom tab bar */}
    <div className="absolute left-0 right-0 bottom-0 h-16 bg-white border-t border-navy-950/8 flex items-center justify-around">
      {[
        { i: <INews size={18}/>, l: '情報' },
        { i: <IBuilding size={18}/>, l: '公司' },
        { i: <ITrending size={18}/>, l: '數據' },
        { i: <ICompass size={18}/>, l: '策略', active: true },
      ].map(it => (
        <button key={it.l} className={`flex flex-col items-center gap-0.5 ${it.active ? 'text-career' : 'text-navy-950/45'}`}>
          {it.i}<span className="font-tc text-[10px] font-semibold">{it.l}</span>
        </button>
      ))}
    </div>
  </div>
);

const MobileAICoach = () => (
  <div className="relative h-full bg-mist/30 overflow-hidden">
    <div className="h-12 flex items-center justify-between px-7 pt-3 text-navy-950 text-[12px] font-semibold font-mono">
      <span>9:41</span><div className="flex items-center gap-1 text-navy-950/70">●●●● WiFi 87%</div>
    </div>

    <div className="px-5 py-3 border-b border-navy-950/8 flex items-center gap-2 bg-white">
      <button className="w-9 h-9 rounded-lg bg-mist text-career inline-flex items-center justify-center"><IArrow size={14} className="rotate-180"/></button>
      <div className="w-9 h-9 rounded-full bg-gradient-to-br from-career to-sky2-400 text-white inline-flex items-center justify-center"><IBrain size={15}/></div>
      <div>
        <div className="font-tc font-extrabold text-navy-950 text-[13px]">Scope · AI 教練</div>
        <div className="font-mono text-[9px] text-emerald-600 mt-0.5 inline-flex items-center gap-1">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 anim-blink"/>在線
        </div>
      </div>
      <button className="ml-auto w-9 h-9 rounded-lg hover:bg-mist text-navy-950/55 inline-flex items-center justify-center"><IRefresh size={13}/></button>
    </div>

    <div className="px-4 py-4 space-y-3 overflow-y-auto no-scrollbar" style={{ height: 'calc(100% - 130px)' }}>
      {/* user msg */}
      <div className="flex justify-end">
        <div className="max-w-[80%] rounded-2xl rounded-tr-md px-3.5 py-2.5 bg-career text-white">
          <p className="font-tc text-[12px] leading-relaxed">我拿到台積電 NT$125K + 分紅 80 萬，跟 Google NT$150K + 股票，怎麼選？</p>
        </div>
      </div>

      {/* AI msg */}
      <div className="flex items-start gap-2">
        <div className="w-7 h-7 rounded-full bg-gradient-to-br from-career to-sky2-400 text-white flex items-center justify-center shrink-0"><IBrain size={11}/></div>
        <div className="max-w-[85%] rounded-2xl rounded-tl-md px-3.5 py-2.5 bg-white border border-cool/80">
          <p className="font-tc text-[12px] text-navy-950 leading-relaxed">恭喜！讓我幫你拆解：</p>
          <ul className="mt-1.5 space-y-1 font-tc text-[11px] text-navy-950/80">
            <li><span className="text-career font-bold">①</span> 總包：TSMC 230 萬 vs Google 280 萬</li>
            <li><span className="text-career font-bold">②</span> 深度：TSMC 硬體 / Google 服務</li>
            <li><span className="text-career font-bold">③</span> 跨國流動性：Google 更高</li>
          </ul>
          <div className="mt-2 p-2 rounded-md bg-amber-50">
            <div className="font-tc text-[10.5px] text-amber-800 inline-flex items-start gap-1">
              <ILightbulb size={10} className="mt-0.5"/>用矩陣比較看看？
            </div>
          </div>
        </div>
      </div>

      {/* user msg */}
      <div className="flex justify-end">
        <div className="max-w-[80%] rounded-2xl rounded-tr-md px-3.5 py-2.5 bg-career text-white">
          <p className="font-tc text-[12px] leading-relaxed">幫我用矩陣比較</p>
        </div>
      </div>

      {/* AI msg with mini card */}
      <div className="flex items-start gap-2">
        <div className="w-7 h-7 rounded-full bg-gradient-to-br from-career to-sky2-400 text-white flex items-center justify-center shrink-0"><IBrain size={11}/></div>
        <div className="max-w-[85%] rounded-2xl rounded-tl-md px-3.5 py-2.5 bg-white border border-cool/80">
          <p className="font-tc text-[12px] text-navy-950 leading-relaxed">已預填，幫你打開矩陣 →</p>
          <div className="mt-2 rounded-xl border-2 border-emerald-500 p-2.5 bg-emerald-50/50">
            <div className="flex items-center justify-between">
              <span className="px-1.5 py-0.5 rounded bg-emerald-500 text-white text-[8px] font-mono font-extrabold tracking-wider">OFFER B 勝</span>
              <span className="font-mono font-extrabold text-emerald-700 text-[14px]">82 / 100</span>
            </div>
            <div className="mt-1.5 font-tc font-extrabold text-navy-950 text-[12px]">Google 台灣</div>
          </div>
        </div>
      </div>

      {/* suggested */}
      <div className="flex flex-wrap gap-1.5">
        {['幫我談薪資','5 年後會怎樣？','跳槽時機'].map(s => (
          <button key={s} className="px-2 h-6 rounded-full bg-mist text-career text-[10px] font-tc font-semibold">{s}</button>
        ))}
      </div>
    </div>

    {/* input */}
    <div className="absolute left-0 right-0 bottom-0 p-3 bg-white border-t border-navy-950/8 flex items-center gap-2">
      <input className="flex-1 h-10 bg-mist/60 rounded-xl px-3 outline-none text-[12px] font-tc text-navy-950" placeholder="輸入問題…" />
      <button className="w-10 h-10 rounded-xl bg-career text-white inline-flex items-center justify-center"><IArrow size={14}/></button>
    </div>
  </div>
);

const MobilePreview = () => (
  <section className="relative bg-mist/40 dot-grid border-t border-navy-950/8 py-24" data-screen-label="06 Mobile Preview">
    <div className="max-w-[1280px] mx-auto px-8">
      <div className="text-center mb-12">
        <div className="font-mono text-[11px] tracking-[0.22em] text-career">RESPONSIVE · 行動裝置預覽</div>
        <h2 className="font-tc font-extrabold text-navy-950 mt-2" style={{ fontSize: 36, letterSpacing: '-0.02em' }}>
          手機上的職涯戰情室
        </h2>
        <p className="font-tc text-navy-950/60 mt-2 text-[15px]">
          Offer 矩陣堆疊為兩個垂直卡 · AI 教練全螢幕對話。
        </p>
      </div>
      <div className="flex items-start justify-center gap-12">
        <div className="device">
          <div className="device-screen"><div className="notch"/><MobileStrategy1 /></div>
          <div className="mt-4 text-center font-mono text-[11px] tracking-[0.18em] text-navy-950/45">01 · OVERVIEW</div>
        </div>
        <div className="device">
          <div className="device-screen"><div className="notch"/><MobileAICoach /></div>
          <div className="mt-4 text-center font-mono text-[11px] tracking-[0.18em] text-navy-950/45">02 · AI COACH</div>
        </div>

        <div className="w-[280px] mt-6">
          <div className="font-mono text-[11px] tracking-[0.22em] text-career mb-3">DESIGN PRINCIPLES</div>
          <h3 className="font-tc font-extrabold text-navy-950 text-[20px] mb-4">設計原則</h3>
          <div className="space-y-3">
            {[
              { t: '理性 + 感性', d: '量化數據（矩陣分數）+ 人性提醒（薪水不是一切）。' },
              { t: '路徑視覺化', d: '虛線 + 節點圖示，把抽象的職涯轉換變得具體可見。' },
              { t: 'AI 不取代決策', d: 'AI 提供拆解與建議，但最後選擇權在使用者。' },
            ].map(n => (
              <div key={n.t} className="p-3 rounded-lg bg-white border border-cool/80">
                <div className="font-tc font-bold text-navy-950 text-[13px]">{n.t}</div>
                <div className="font-tc text-[11.5px] text-navy-950/55 mt-1 leading-relaxed">{n.d}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  </section>
);

Object.assign(window, { MobilePreview });
