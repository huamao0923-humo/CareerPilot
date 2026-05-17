// Mobile preview for company detail page

const MobileCompanyDetail = () => (
  <div className="relative h-full bg-mist/30 overflow-hidden">
    {/* status */}
    <div className="h-12 flex items-center justify-between px-7 pt-3 text-white text-[12px] font-semibold font-mono z-10 absolute left-0 right-0">
      <span>9:41</span>
      <div className="flex items-center gap-1">●●●● WiFi 87%</div>
    </div>

    {/* compact hero */}
    <div className="relative hero-bg pt-12 pb-5 px-5 overflow-hidden">
      <OrbitRings tone="#67D6FF" />
      <div className="absolute -right-12 -top-6 pointer-events-none"><StarCompass size={200} opacity={0.18}/></div>
      <div className="relative flex items-center gap-2 pt-2">
        <button className="w-9 h-9 rounded-lg glass text-white inline-flex items-center justify-center"><IArrow size={14} className="rotate-180"/></button>
        <div className="font-mono text-[9.5px] tracking-[0.18em] text-white/55 ml-1">COMPANY · TW-2330</div>
        <button className="ml-auto w-9 h-9 rounded-lg glass text-white inline-flex items-center justify-center"><IHeart size={14}/></button>
        <button className="w-9 h-9 rounded-lg glass text-white inline-flex items-center justify-center"><IShare size={14}/></button>
      </div>

      <div className="relative mt-3 flex items-start gap-3">
        <div className="w-16 h-16 rounded-2xl bg-white text-career font-extrabold inline-flex items-center justify-center text-[14px] shadow-xl">TSMC</div>
        <div className="flex-1 min-w-0">
          <h1 className="font-tc font-extrabold text-white text-[22px]">台積電</h1>
          <div className="font-mono text-white/65 text-[10px] mt-0.5 truncate">Taiwan Semiconductor Manufacturing Co.</div>
          <div className="mt-2 flex items-center flex-wrap gap-1.5">
            <span className="px-2 py-0.5 rounded text-[10px] font-tc font-bold" style={{ background: 'rgba(45,180,255,0.20)', color: '#67D6FF' }}>半導體</span>
            <span className="font-tc text-[10px] text-white/65">50,000+ 人</span>
            <span className="font-tc text-[10px] text-white/65">· 新竹</span>
          </div>
        </div>
      </div>

      <div className="relative mt-4 flex items-center gap-3">
        <div className="flex items-center gap-0.5">
          {Array.from({length:5}).map((_,i) => <IStar key={i} size={12} className={i<4 ? 'text-amber-300' : 'text-white/25'}/>)}
        </div>
        <span className="font-mono font-bold text-white text-[15px]">4.8</span>
        <span className="font-tc text-white/70 text-[11px]">· 1,284 篇評論</span>
        <span className="ml-auto inline-flex items-center gap-1 text-emerald-300 font-mono font-bold text-[11px]">
          <ITrending size={10}/>+8.2%
        </span>
      </div>

      <div className="relative mt-3 flex items-center gap-2">
        <button className="flex-1 h-9 rounded-xl bg-career text-white font-tc font-semibold text-[12px] inline-flex items-center justify-center gap-1.5">
          <IPenLine size={13}/> 撰寫評價
        </button>
        <button className="flex-1 h-9 rounded-xl border-2 border-white/75 text-white font-tc font-semibold text-[12px]">追蹤公司</button>
      </div>
    </div>

    {/* tab bar (sticky) */}
    <div className="bg-white border-b border-navy-950/8 px-2 flex overflow-x-auto no-scrollbar">
      {['概覽','薪資','面試','評價','職缺'].map((t,i) => (
        <button key={t} className={`relative shrink-0 px-3 h-11 text-[12px] font-tc font-bold
          ${i===0 ? 'text-career' : 'text-navy-950/55'}`}>
          {t}
          {i===0 && <span className="absolute left-3 right-3 bottom-0 h-0.5 bg-career rounded-t"/>}
        </button>
      ))}
    </div>

    {/* body */}
    <div className="overflow-y-auto no-scrollbar p-4 space-y-3" style={{ height: 'calc(100% - 330px)' }}>
      {/* stat row */}
      <div className="grid grid-cols-3 gap-2">
        <div className="rounded-xl bg-white border border-cool/80 p-2.5">
          <div className="font-mono text-[8.5px] tracking-[0.16em] text-career">SALARY</div>
          <div className="font-mono font-extrabold text-navy-950 text-[13.5px] mt-1">125K</div>
          <div className="font-tc text-[9px] text-navy-950/45">平均月薪</div>
        </div>
        <div className="rounded-xl bg-white border border-cool/80 p-2.5">
          <div className="font-mono text-[8.5px] tracking-[0.16em] text-emerald-600">RECOMMEND</div>
          <div className="font-mono font-extrabold text-navy-950 text-[13.5px] mt-1">94%</div>
          <div className="font-tc text-[9px] text-navy-950/45">推薦率</div>
        </div>
        <div className="rounded-xl bg-white border border-cool/80 p-2.5">
          <div className="font-mono text-[8.5px] tracking-[0.16em] text-amber-600">OFFER</div>
          <div className="font-mono font-extrabold text-navy-950 text-[13.5px] mt-1">32%</div>
          <div className="font-tc text-[9px] text-navy-950/45">錄取率</div>
        </div>
      </div>

      {/* radar mini */}
      <div className="bg-white rounded-2xl border border-cool/80 p-4">
        <div className="flex items-center gap-2 mb-2">
          <div className="w-7 h-7 rounded-lg bg-mist text-career inline-flex items-center justify-center"><IChartRadar size={13}/></div>
          <span className="font-tc font-extrabold text-navy-950 text-[13px]">職場評分雷達</span>
        </div>
        <div className="mx-auto w-[210px] h-[210px]">
          <Radar data={[
            { label: '薪資', en: '', value: 92 },
            { label: '環境', en: '', value: 88 },
            { label: '成長', en: '', value: 95 },
            { label: 'WLB', en: '', value: 75 },
            { label: '管理', en: '', value: 85 },
            { label: '前景', en: '', value: 96 },
          ]} />
        </div>
      </div>

      {/* one review */}
      <article className="bg-white rounded-2xl border border-cool/80 p-3.5">
        <div className="flex items-start gap-2.5">
          <div className="w-9 h-9 rounded-full bg-gradient-to-br from-career to-sky2-400 text-white font-extrabold text-[12px] inline-flex items-center justify-center">軟</div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="font-tc font-extrabold text-navy-950 text-[12px]">匿名 · 軟體工程師</span>
              <span className="px-1 py-0.5 rounded text-[8.5px] font-tc font-bold bg-emerald-50 text-emerald-700">在職</span>
            </div>
            <div className="font-mono text-[9.5px] text-navy-950/45 mt-0.5">R&D · 2024 年 12 月</div>
          </div>
          <div className="flex items-center gap-0.5">
            <IStar size={11} className="text-amber-400"/>
            <span className="font-mono font-bold text-navy-950 text-[11px]">4.9</span>
          </div>
        </div>
        <h4 className="font-tc font-extrabold mt-2 text-[12.5px]" style={{ color: '#1B57E0' }}>「半導體業界天花板」</h4>
        <div className="mt-2 rounded-lg p-2.5" style={{ background: 'rgba(16,185,129,0.06)' }}>
          <div className="flex items-center gap-1 text-emerald-700">
            <IThumbsUp size={11}/><span className="font-tc font-bold text-[10.5px]">優點</span>
          </div>
          <p className="font-tc text-navy-950/80 text-[11px] mt-1 leading-snug">分紅 + 股票穩定，工程師 41 起跳，年薪輕鬆破 200 萬。</p>
        </div>
        <div className="mt-1.5 rounded-lg p-2.5" style={{ background: 'rgba(244,63,94,0.05)' }}>
          <div className="flex items-center gap-1 text-rose-700">
            <IThumbsDown size={11}/><span className="font-tc font-bold text-[10.5px]">缺點</span>
          </div>
          <p className="font-tc text-navy-950/80 text-[11px] mt-1 leading-snug">輪班與 on-call 壓力大，緊急 fab issue 半夜被 call 是常態。</p>
        </div>
      </article>

      {/* salary teaser mini */}
      <div className="rounded-2xl p-3.5 text-white relative overflow-hidden"
           style={{ background: 'linear-gradient(135deg, #06B6D4 0%, #0EA5E9 60%, #2DB4FF 100%)' }}>
        <div className="absolute -right-4 -top-4 opacity-30"><StarCompass size={100} color="#FFFFFF"/></div>
        <div className="relative">
          <div className="font-tc text-[10px] text-white/75">薪資洞察</div>
          <div className="font-mono font-extrabold text-[20px] mt-0.5">NT$ 168萬<span className="text-[12px] opacity-80"> /年</span></div>
          <div className="font-tc text-white/80 text-[10.5px] mt-0.5">中位數總包 · 含分紅</div>
          <button className="mt-2 h-7 px-2.5 rounded-md bg-white text-cyan-600 font-tc font-bold text-[10.5px]">查看分佈</button>
        </div>
      </div>
    </div>

    {/* sticky bottom CTA */}
    <div className="absolute left-0 right-0 bottom-0 p-3 bg-white/95 backdrop-blur border-t border-navy-950/8 flex items-center gap-2">
      <button className="w-10 h-10 rounded-xl border border-cool text-navy-950/65 inline-flex items-center justify-center">
        <IBookmark size={15}/>
      </button>
      <button className="flex-1 h-10 rounded-xl bg-career text-white font-tc font-semibold text-[12.5px] inline-flex items-center justify-center gap-1.5">
        <IBriefcase size={13}/> 查看 386 個職缺
      </button>
    </div>
  </div>
);

const MobileReviewSheet = () => (
  <div className="relative h-full bg-white overflow-hidden">
    <div className="h-12 flex items-center justify-between px-7 pt-3 text-navy-950 text-[12px] font-semibold font-mono">
      <span>9:41</span>
      <div className="flex items-center gap-1 text-navy-950/70">●●●● WiFi 87%</div>
    </div>

    {/* sheet header */}
    <div className="px-5 py-3 flex items-center justify-between border-b border-navy-950/8">
      <div>
        <div className="font-tc font-extrabold text-navy-950 text-[15px]">員工評價</div>
        <div className="font-mono text-[9.5px] tracking-[0.18em] text-navy-950/40 mt-0.5">REVIEWS · 1,284 篇</div>
      </div>
      <button className="w-8 h-8 rounded-lg hover:bg-navy-950/5 text-navy-950/45 inline-flex items-center justify-center"><IChevronDown size={14} className="rotate-180"/></button>
    </div>

    {/* summary */}
    <div className="px-5 py-4 border-b border-navy-950/8">
      <div className="flex items-center gap-4">
        <div>
          <div className="font-mono font-extrabold text-navy-950" style={{ fontSize: 40, letterSpacing: '-0.02em' }}>4.8</div>
          <div className="flex items-center gap-0.5">
            {Array.from({length:5}).map((_,i) => <IStar key={i} size={11} className={i<4 ? 'text-amber-400' : 'text-navy-950/15'}/>)}
          </div>
          <div className="font-tc text-[10.5px] text-navy-950/55 mt-1">1,284 則評論</div>
        </div>
        <div className="flex-1 space-y-1.5">
          {[
            { l: 5, v: 78 },
            { l: 4, v: 14 },
            { l: 3, v: 5 },
            { l: 2, v: 2 },
            { l: 1, v: 1 },
          ].map(b => (
            <div key={b.l} className="flex items-center gap-2">
              <span className="font-mono text-[10px] text-navy-950/55 w-3">{b.l}</span>
              <IStar size={9} className="text-amber-400 -ml-1"/>
              <div className="flex-1 bar" style={{ height: 4 }}>
                <span style={{ width: `${b.v}%`, background: '#F59E0B' }}/>
              </div>
              <span className="font-mono text-[10px] text-navy-950/50 w-7 text-right">{b.v}%</span>
            </div>
          ))}
        </div>
      </div>
    </div>

    {/* filter pills */}
    <div className="px-5 py-2.5 border-b border-navy-950/8 flex gap-1.5 overflow-x-auto no-scrollbar">
      {['全部','在職','已離職','實習生','過去 30 天','5★ only'].map((t,i) => (
        <button key={t} className={`shrink-0 px-2.5 h-7 rounded-full text-[10.5px] font-tc font-semibold
          ${i===0 ? 'bg-career text-white' : 'bg-mist text-navy-950/70'}`}>{t}</button>
      ))}
    </div>

    {/* review list */}
    <div className="overflow-y-auto no-scrollbar p-4 space-y-3" style={{ height: 'calc(100% - 270px)' }}>
      {[
        { role: '製程整合工程師', date: '2024 年 11 月', rating: 4.5, status: '在職員工', headline: '新人成長最快的地方', pros: '訓練體系完整，前 6 個月有 buddy + rotation。', cons: '月加班 40-60 小時很普遍。', helpful: 156 },
        { role: '設備工程師', date: '2024 年 10 月', rating: 4.2, status: '前員工', headline: '薪資沒話說，但工作型態需要評估', pros: '薪水真的高，分紅實在。離職時履歷被搶著要。', cons: '輪班 + on-call 對家庭時間影響大。', helpful: 312 },
      ].map((r, i) => (
        <article key={i} className="bg-white border border-cool/80 rounded-2xl p-3.5">
          <div className="flex items-start justify-between">
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-tc font-extrabold text-navy-950 text-[12px]">匿名 · {r.role}</span>
                <span className="px-1 py-0.5 rounded text-[8.5px] font-tc font-bold bg-emerald-50 text-emerald-700">{r.status}</span>
              </div>
              <div className="font-mono text-[9.5px] text-navy-950/45 mt-0.5">{r.date}</div>
            </div>
            <div className="flex items-center gap-0.5">
              <IStar size={11} className="text-amber-400"/>
              <span className="font-mono font-bold text-navy-950 text-[11px]">{r.rating}</span>
            </div>
          </div>
          <h4 className="font-tc font-extrabold mt-2 text-[12px]" style={{ color: '#1B57E0' }}>「{r.headline}」</h4>
          <div className="mt-2 grid gap-1.5">
            <div className="flex items-start gap-1.5 text-emerald-700">
              <IThumbsUp size={11} className="mt-0.5 shrink-0"/>
              <span className="font-tc text-navy-950/80 text-[11px] leading-snug">{r.pros}</span>
            </div>
            <div className="flex items-start gap-1.5 text-rose-700">
              <IThumbsDown size={11} className="mt-0.5 shrink-0"/>
              <span className="font-tc text-navy-950/80 text-[11px] leading-snug">{r.cons}</span>
            </div>
          </div>
          <div className="mt-2.5 pt-2.5 border-t border-navy-950/8 flex items-center justify-between text-[10.5px] text-navy-950/55 font-tc">
            <button className="inline-flex items-center gap-1"><IThumbsUp size={11}/>有幫助 ({r.helpful})</button>
            <button className="inline-flex items-center gap-1"><IShare size={11}/>分享</button>
          </div>
        </article>
      ))}
    </div>
  </div>
);

const MobilePreview = () => (
  <section className="relative bg-mist/40 dot-grid border-t border-navy-950/8 py-24" data-screen-label="03 Mobile Preview">
    <div className="max-w-[1280px] mx-auto px-8">
      <div className="text-center mb-12">
        <div className="font-mono text-[11px] tracking-[0.22em] text-career">RESPONSIVE · 行動裝置預覽</div>
        <h2 className="font-tc font-extrabold text-navy-950 mt-2" style={{ fontSize: 36, letterSpacing: '-0.02em' }}>
          手機上的公司詳情
        </h2>
        <p className="font-tc text-navy-950/60 mt-2 text-[15px]">
          側欄折疊、tabs 變成水平捲動、bottom CTA 變成 sticky bar。
        </p>
      </div>
      <div className="flex items-start justify-center gap-12">
        <div className="device">
          <div className="device-screen">
            <div className="notch"/>
            <MobileCompanyDetail />
          </div>
          <div className="mt-4 text-center font-mono text-[11px] tracking-[0.18em] text-navy-950/45">01 · OVERVIEW</div>
        </div>
        <div className="device">
          <div className="device-screen">
            <div className="notch"/>
            <MobileReviewSheet />
          </div>
          <div className="mt-4 text-center font-mono text-[11px] tracking-[0.18em] text-navy-950/45">02 · REVIEWS</div>
        </div>

        <div className="w-[280px] mt-6">
          <div className="font-mono text-[11px] tracking-[0.22em] text-career mb-3">DESIGN NOTES</div>
          <h3 className="font-tc font-extrabold text-navy-950 text-[20px] mb-4">設計重點</h3>
          <div className="space-y-3">
            {[
              { t: '雙欄折疊', d: '側邊 sidebar 變成單欄垂直堆疊；快速資訊改為水平滾動卡片。' },
              { t: 'Sticky tabs', d: 'Tab 列固定在 header 下方，水平 scroll、配置 underline indicator。' },
              { t: 'Sticky CTA', d: '撰寫評價 / 查看職缺浮在底部，類似 booking 類 app 的常見模式。' },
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
