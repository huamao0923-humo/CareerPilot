// Salary insights mobile preview

const MobileSalary1 = () => (
  <div className="relative h-full bg-mist/30 overflow-hidden">
    <div className="h-12 flex items-center justify-between px-7 pt-3 text-white text-[12px] font-semibold font-mono z-10 absolute left-0 right-0">
      <span>9:41</span><div className="flex items-center gap-1">●●●● WiFi 87%</div>
    </div>

    {/* hero */}
    <div className="relative hero-bg pt-14 pb-6 px-5 overflow-hidden">
      <OrbitRings tone="#67D6FF" />
      <div className="absolute -right-12 -top-6"><StarCompass size={220} opacity={0.18}/></div>
      <div className="relative flex items-center gap-2">
        <button className="w-9 h-9 rounded-lg glass text-white inline-flex items-center justify-center"><IArrow size={14} className="rotate-180"/></button>
        <div className="font-mono text-[9.5px] tracking-[0.18em] text-white/65">DATA INSIGHTS</div>
        <button className="ml-auto w-9 h-9 rounded-lg glass text-white inline-flex items-center justify-center"><IDownload size={14}/></button>
      </div>
      <h1 className="relative font-tc font-extrabold mt-4 text-white text-[28px] leading-tight">
        薪資 <span className="text-gradient-hero">數據透視</span>
      </h1>
      <p className="relative font-tc text-white/75 text-[12px] mt-2">22 縣市 · 12 大產業 · 38 萬筆通報</p>
    </div>

    {/* KPIs */}
    <div className="px-4 -mt-3">
      <div className="grid grid-cols-2 gap-2">
        {[
          { l: '收錄公司', v: '1,247', c: '#0034AF' },
          { l: '平均月薪', v: '$68.5K', c: '#10B981' },
          { l: '涵蓋產業', v: '12 大', c: '#F59E0B' },
          { l: '榜首', v: '半導體', c: '#F97066' },
        ].map(k => (
          <div key={k.l} className="rounded-xl bg-white p-3 border border-cool/80 relative overflow-hidden">
            <div className="absolute top-0 bottom-0 left-0 w-1" style={{ background: k.c }}/>
            <div className="ml-2">
              <div className="font-mono text-[9px] tracking-[0.18em]" style={{ color: k.c }}>{k.l}</div>
              <div className="font-mono font-extrabold text-navy-950 text-[16px] mt-0.5">{k.v}</div>
            </div>
          </div>
        ))}
      </div>
    </div>

    {/* heatmap mini */}
    <div className="px-4 mt-4 overflow-y-auto no-scrollbar" style={{ height: 'calc(100% - 320px)' }}>
      <div className="rounded-2xl bg-white border border-cool/80 p-3">
        <div className="flex items-center gap-2 mb-2">
          <div className="w-7 h-7 rounded-lg bg-mist text-career inline-flex items-center justify-center"><IMapPin size={13}/></div>
          <div>
            <div className="font-tc font-extrabold text-navy-950 text-[12.5px]">全台職場熱力圖</div>
            <div className="font-mono text-[8.5px] tracking-[0.18em] text-navy-950/40 mt-0.5">22 縣市 · 12K+ 篇</div>
          </div>
        </div>
        {/* mini map */}
        <div className="relative rounded-xl overflow-hidden dot-grid" style={{ background: 'linear-gradient(160deg, #F4F8FF 0%, #E6F1FF 100%)', height: 200 }}>
          <svg viewBox="0 0 350 220" className="w-full h-full">
            {[
              { x: 220, y: 60, w: 50, h: 28, l: '台北', s: 82, c: '#2DB4FF' },
              { x: 200, y: 30, w: 80, h: 24, l: '新北', s: 68, c: '#0a4cd0' },
              { x: 170, y: 70, w: 50, h: 28, l: '桃園', s: 71, c: '#0a4cd0' },
              { x: 150, y: 102, w: 50, h: 22, l: '新竹', s: 95, c: '#67D6FF' },
              { x: 100, y: 130, w: 60, h: 34, l: '台中', s: 61, c: '#0034AF' },
              { x: 90,  y: 170, w: 70, h: 22, l: '台南', s: 55, c: '#0034AF' },
              { x: 105, y: 200, w: 70, h: 14, l: '高雄', s: 58, c: '#0034AF' },
            ].map((c, i) => (
              <g key={i}>
                <rect x={c.x} y={c.y} width={c.w} height={c.h} rx="5" fill={c.c} stroke="rgba(255,255,255,0.4)"/>
                <text x={c.x + c.w/2} y={c.y + c.h/2 + 4} textAnchor="middle"
                      fontFamily="'Noto Sans TC'" fontSize="9" fontWeight="700"
                      fill={c.s >= 75 ? '#03286B' : '#fff'}>{c.l} ${c.s}K</text>
              </g>
            ))}
          </svg>
        </div>
        <div className="mt-3 h-2.5 rounded-full" style={{ background: 'linear-gradient(90deg, #03286B 0%, #0034AF 35%, #2DB4FF 80%, #67D6FF 100%)' }} />
        <div className="flex justify-between mt-1 text-[9px] font-mono text-navy-950/55">
          <span>$40K</span><span>$60K</span><span>$80K</span><span>$95K+</span>
        </div>
      </div>

      {/* industry ranking compact */}
      <div className="mt-3 rounded-2xl bg-white border border-cool/80 p-3">
        <div className="flex items-center gap-2 mb-2">
          <div className="w-7 h-7 rounded-lg bg-amber-100 text-amber-700 inline-flex items-center justify-center"><ITrophy size={13}/></div>
          <div className="font-tc font-extrabold text-navy-950 text-[12.5px]">產業薪資排行</div>
          <span className="ml-auto font-mono text-[8.5px] text-navy-950/40 tracking-wide">TOP 5</span>
        </div>
        {[
          { l: '半導體',     v: 125, c: '#0034AF' },
          { l: '軟體/網路',  v: 98,  c: '#0a4cd0' },
          { l: '金融/保險',  v: 82,  c: '#1565F0' },
          { l: '生技醫療',  v: 75,  c: '#2076FF' },
          { l: '電信',      v: 72,  c: '#2DB4FF' },
        ].map((b, i) => (
          <div key={b.l} className="flex items-center gap-2 mt-2">
            <span className="font-mono font-extrabold text-[10px] w-3 text-right text-navy-950/45">{i+1}</span>
            <span className="font-tc font-bold text-navy-950 text-[11px] w-16 truncate">{b.l}</span>
            <div className="flex-1 h-5 rounded-md bg-mist/40 overflow-hidden">
              <div className="h-full rounded-md flex items-center justify-end pr-1.5 text-white font-mono font-extrabold text-[9.5px]"
                   style={{ width: `${(b.v/125)*100}%`, background: b.c }}>
                ${b.v}K
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>

    {/* bottom tab bar */}
    <div className="absolute left-0 right-0 bottom-0 h-16 bg-white border-t border-navy-950/8 flex items-center justify-around">
      {[
        { i: <INews size={18}/>, l: '情報' },
        { i: <IBuilding size={18}/>, l: '公司' },
        { i: <ITrending size={18}/>, l: '數據', active: true },
        { i: <IUsers size={18}/>, l: '我' },
      ].map(it => (
        <button key={it.l} className={`flex flex-col items-center gap-0.5 ${it.active ? 'text-career' : 'text-navy-950/45'}`}>
          {it.i}<span className="font-tc text-[10px] font-semibold">{it.l}</span>
        </button>
      ))}
    </div>
  </div>
);

const MobileSalary2 = () => (
  <div className="relative h-full bg-white overflow-hidden">
    <div className="h-12 flex items-center justify-between px-7 pt-3 text-navy-950 text-[12px] font-semibold font-mono">
      <span>9:41</span><div className="flex items-center gap-1 text-navy-950/70">●●●● WiFi 87%</div>
    </div>

    <div className="px-5 py-3 border-b border-navy-950/8 flex items-center gap-2">
      <button className="w-9 h-9 rounded-lg bg-mist text-career inline-flex items-center justify-center"><IArrow size={14} className="rotate-180"/></button>
      <div className="flex-1">
        <div className="font-tc font-extrabold text-navy-950 text-[15px]">半導體 高薪排行</div>
        <div className="font-mono text-[9.5px] tracking-[0.18em] text-navy-950/40 mt-0.5">N = 238 家 · 2026 Q1</div>
      </div>
      <button className="w-9 h-9 rounded-lg bg-career text-white inline-flex items-center justify-center"><IDownload size={14}/></button>
    </div>

    {/* industry pills */}
    <div className="flex gap-1.5 overflow-x-auto no-scrollbar px-5 py-2 border-b border-navy-950/8">
      {['半導體','軟體','金融','生技','電信','製造'].map((t,i) => (
        <button key={t} className={`shrink-0 px-3 h-7 rounded-full text-[11px] font-tc font-semibold
          ${i===0 ? 'bg-career text-white' : 'bg-mist text-navy-950/65'}`}>{t}</button>
      ))}
    </div>

    {/* rows */}
    <div className="overflow-y-auto no-scrollbar p-4 space-y-2.5" style={{ height: 'calc(100% - 130px)' }}>
      {[
        { rank: 1, name: '台積電', salary: 125000, samples: 284, rating: 4.8, bg: '#0034AF', initials: 'TSM' },
        { rank: 2, name: '聯發科', salary: 118000, samples: 156, rating: 4.5, bg: '#16A34A', initials: 'MTK' },
        { rank: 3, name: '日月光', salary: 88000,  samples: 98,  rating: 3.8, bg: '#7C3AED', initials: 'ASE' },
        { rank: 4, name: '矽統科技', salary: 75000, samples: 42, rating: 3.6, bg: '#0EA5E9', initials: 'SIS' },
        { rank: 5, name: '南亞科技', salary: 72000, samples: 38, rating: 3.4, bg: '#DC2626', initials: 'NNY' },
        { rank: 6, name: '群聯電子', salary: 71000, samples: 36, rating: 3.7, bg: '#475569', initials: 'PHI' },
      ].map(r => (
        <a href="#" key={r.rank} className="flex items-center gap-3 p-3 rounded-xl bg-white border border-cool/80">
          <span className={`w-8 h-8 rounded-md flex items-center justify-center font-mono font-extrabold text-[12px]
            ${r.rank === 1 ? 'bg-amber-100 text-amber-700' : r.rank === 2 ? 'bg-slate-100 text-slate-600' : r.rank === 3 ? 'bg-orange-100 text-orange-700' : 'bg-cool/60 text-navy-950/55'}`}>
            {r.rank}
          </span>
          <div className="w-9 h-9 rounded-lg flex items-center justify-center font-extrabold text-white text-[10px]"
               style={{ background: r.bg }}>{r.initials}</div>
          <div className="flex-1 min-w-0">
            <div className="font-tc font-extrabold text-[13.5px] truncate" style={{ color: '#2055E0' }}>{r.name}</div>
            <div className="flex items-center gap-1.5 mt-0.5">
              <div className="flex items-center gap-0.5">
                {Array.from({length:5}).map((_,i) => <IStar key={i} size={9} className={i < Math.round(r.rating) ? 'text-amber-400' : 'text-navy-950/15'}/>)}
              </div>
              <span className="font-mono font-bold text-navy-950/65 text-[10px]">{r.rating}</span>
              <span className="font-mono text-navy-950/45 text-[10px]">· N={r.samples}</span>
            </div>
          </div>
          <div className="text-right">
            <div className="font-mono font-extrabold text-navy-950 text-[13.5px]">${(r.salary/1000)}K</div>
            <div className="font-tc text-[9.5px] text-navy-950/45">/月</div>
          </div>
        </a>
      ))}
    </div>
  </div>
);

const MobilePreview = () => (
  <section className="relative bg-mist/40 dot-grid border-t border-navy-950/8 py-24" data-screen-label="07 Mobile Preview">
    <div className="max-w-[1280px] mx-auto px-8">
      <div className="text-center mb-12">
        <div className="font-mono text-[11px] tracking-[0.22em] text-career">RESPONSIVE · 行動裝置預覽</div>
        <h2 className="font-tc font-extrabold text-navy-950 mt-2" style={{ fontSize: 36, letterSpacing: '-0.02em' }}>
          手機上的數據洞察
        </h2>
        <p className="font-tc text-navy-950/60 mt-2 text-[15px]">
          KPI 變成 2×2 grid · 熱力圖簡化 · 表格變成 stacked rows。
        </p>
      </div>
      <div className="flex items-start justify-center gap-12">
        <div className="device">
          <div className="device-screen"><div className="notch"/><MobileSalary1 /></div>
          <div className="mt-4 text-center font-mono text-[11px] tracking-[0.18em] text-navy-950/45">01 · OVERVIEW</div>
        </div>
        <div className="device">
          <div className="device-screen"><div className="notch"/><MobileSalary2 /></div>
          <div className="mt-4 text-center font-mono text-[11px] tracking-[0.18em] text-navy-950/45">02 · RANKING</div>
        </div>

        <div className="w-[280px] mt-6">
          <div className="font-mono text-[11px] tracking-[0.22em] text-career mb-3">DATA SOURCES</div>
          <h3 className="font-tc font-extrabold text-navy-950 text-[20px] mb-4">資料來源</h3>
          <div className="space-y-3">
            {[
              { t: '會員自願通報', d: '經驗證電子郵件的會員，自願通報薪資與評分（佔 68%）。' },
              { t: '企業財報', d: '上市公司公開財報 + 勞健保資料交叉比對（佔 22%）。' },
              { t: '人力銀行', d: '合作人力銀行的去識別化 offer 紀錄（佔 10%）。' },
            ].map(n => (
              <div key={n.t} className="p-3 rounded-lg bg-white border border-cool/80">
                <div className="font-tc font-bold text-navy-950 text-[13px]">{n.t}</div>
                <div className="font-tc text-[11.5px] text-navy-950/55 mt-1 leading-relaxed">{n.d}</div>
              </div>
            ))}
          </div>
          <div className="mt-4 p-4 rounded-2xl bg-navy-950 text-white">
            <div className="font-mono text-[10px] tracking-[0.22em] text-sky2-300">METHODOLOGY</div>
            <div className="font-tc font-extrabold text-[16px] mt-1">每月更新 · 5σ 異常剔除</div>
            <p className="font-tc text-white/65 text-[11.5px] mt-1.5 leading-relaxed">統計樣本 ≥ 10 才計入，極端值依 5σ 規則剔除。</p>
          </div>
        </div>
      </div>
    </div>
  </section>
);

Object.assign(window, { MobilePreview });
