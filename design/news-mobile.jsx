// Latest News mobile preview

const MobileFeed = () => (
  <div className="relative h-full bg-mist/30 overflow-hidden">
    <div className="h-12 flex items-center justify-between px-7 pt-3 text-white text-[12px] font-semibold font-mono z-10 absolute left-0 right-0">
      <span>9:41</span><div className="flex items-center gap-1">●●●● WiFi 87%</div>
    </div>

    {/* hero compact */}
    <div className="relative hero-bg pt-14 pb-5 px-5 overflow-hidden">
      <OrbitRings tone="#67D6FF" />
      <div className="absolute -right-12 -top-6"><StarCompass size={200} opacity={0.18}/></div>
      <div className="relative flex items-center gap-2">
        <button className="w-9 h-9 rounded-lg glass text-white inline-flex items-center justify-center"><IArrow size={14} className="rotate-180"/></button>
        <div className="font-mono text-[9.5px] tracking-[0.18em] text-white/65">LATEST · 最新情報</div>
        <button className="ml-auto w-9 h-9 rounded-lg glass text-white inline-flex items-center justify-center"><IBookmark size={14}/></button>
      </div>
      <h1 className="relative font-tc font-extrabold mt-3 text-white text-[24px] leading-tight">
        最新 <span className="text-gradient-hero">職場情報</span>
      </h1>
      <p className="relative font-tc text-white/75 text-[11.5px] mt-1.5">本週新增 <span className="font-bold text-sky2-300">342</span> 篇匿名通報</p>

      {/* mini ticker */}
      <div className="relative mt-3 flex items-center gap-2 px-2.5 py-1.5 rounded-lg glass">
        <span className="font-mono font-extrabold text-[9px] tracking-[0.22em] text-rose-200 inline-flex items-center gap-1">
          <span className="w-1.5 h-1.5 rounded-full bg-rose-400 anim-blink"/>LIVE
        </span>
        <span className="text-[10.5px] font-tc text-white/85 truncate">台積電 軟工 NT$145K · Google PM NT$180K · LINE 前端 NT$98K</span>
      </div>
    </div>

    {/* tabs */}
    <div className="bg-white px-3 flex gap-1.5 overflow-x-auto no-scrollbar border-b border-navy-950/8">
      {[
        { l: '全部', c: 342, on: true, color: '#0034AF' },
        { l: '面試', c: 178, color: '#8B5CF6' },
        { l: '職場', c: 164, color: '#10B981' },
        { l: '薪資', c: 96, color: '#F59E0B' },
        { l: 'Offer', c: 42, color: '#06B6D4' },
      ].map(t => (
        <button key={t.l} className={`shrink-0 inline-flex items-center gap-1 h-10 px-3 font-tc font-bold text-[12px]
          ${t.on ? '' : 'text-navy-950/55'}`}
          style={t.on ? { color: t.color } : undefined}>
          {t.l}
          <span className={`px-1 py-0.5 rounded text-[9px] font-mono font-bold
            ${t.on ? 'bg-mist text-career' : 'bg-navy-950/5 text-navy-950/45'}`}>{t.c}</span>
          {t.on && <span className="absolute mt-9 h-0.5 w-12 -ml-2 bg-current rounded-t"/>}
        </button>
      ))}
    </div>

    {/* feed */}
    <div className="overflow-y-auto no-scrollbar px-4 pt-3 pb-16 space-y-3" style={{ height: 'calc(100% - 250px)' }}>
      {[
        { type: '職場', co: 'Google 台灣', role: '產品經理', loc: '台北信義', salary: 180000, date: '5/9', excerpt: '入職 18 個月觀察：跨國協作早晨會議多，但工作節奏可控。OKR 文化真的存在。', logoBg: '#0EA5E9', logo: 'GG', hot: true, likes: 412, views: 8421 },
        { type: '面試', co: '台積電', role: '軟體工程師', loc: '新竹市', salary: 125000, date: '5/12', excerpt: '面試共 3 關：線上 LeetCode 中等難度 90 分鐘、技術主管深聊系統設計、HR 對齊薪資與時程。', logoBg: '#0034AF', logo: 'TSM', likes: 218, views: 4286 },
        { type: '面試', co: '聯發科', role: '硬體工程師', loc: '新竹', salary: 118000, date: '5/10', excerpt: '一面英文自介 + Verilog 白板題，二面 RTL coding review + clock domain crossing。', logoBg: '#16A34A', logo: 'MTK', likes: 156, views: 3142 },
        { type: '面試', co: 'LINE 台灣', role: '前端工程師', loc: '台北內湖', salary: 98000, date: '5/8', excerpt: '四關：線上 codility（中等）、live coding React + TS、系統設計、主管文化對齊。', logoBg: '#10B981', logo: 'LIN', likes: 142, views: 2856 },
      ].map((p, i) => {
        const ts = p.type === '面試'
          ? { bg: 'bg-violet-100', fg: 'text-violet-700', dot: '#8B5CF6' }
          : { bg: 'bg-emerald-100', fg: 'text-emerald-700', dot: '#10B981' };
        return (
          <article key={i} className="bg-white rounded-2xl p-3.5 border border-cool/80">
            <div className="flex items-start justify-between">
              <span className={`inline-flex items-center gap-1 px-2 h-5 rounded font-tc font-bold text-[9.5px] ${ts.bg} ${ts.fg}`}>
                <span className="w-1 h-1 rounded-full" style={{ background: ts.dot }}/>{p.type}心得
              </span>
              {p.hot && <span className="px-1 py-0.5 rounded text-[8.5px] font-bold text-white bg-rose-500">HOT</span>}
            </div>
            <div className="mt-2.5 flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-lg font-extrabold text-white text-[10px] flex items-center justify-center" style={{ background: p.logoBg }}>{p.logo}</div>
              <div className="flex-1 min-w-0">
                <div className="font-tc font-extrabold text-[13.5px] leading-tight truncate" style={{ color: '#2055E0' }}>
                  {p.co} <span className="text-navy-950/35">·</span> <span className="text-navy-950">{p.role}</span>
                </div>
                <div className="flex items-center gap-2 mt-0.5 text-[10.5px] font-tc text-navy-950/60">
                  <span className="inline-flex items-center gap-0.5"><IMapPin size={9} className="text-career"/>{p.loc}</span>
                  <span className="font-mono font-extrabold text-navy-950">NT${p.salary.toLocaleString()}</span>
                </div>
              </div>
            </div>
            <p className="mt-2 font-tc text-navy-950/70 text-[11.5px] leading-snug line-clamp-2"
               style={{ display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
              「{p.excerpt}」
            </p>
            <div className="mt-2.5 pt-2 border-t border-navy-950/8 flex items-center justify-between text-[10px] text-navy-950/45 font-tc">
              <span>{p.date} · {p.views.toLocaleString()} 閱讀 · {p.likes} 讚</span>
              <span className="text-career font-bold">閱讀 →</span>
            </div>
          </article>
        );
      })}
    </div>

    {/* bottom tab bar */}
    <div className="absolute left-0 right-0 bottom-0 h-16 bg-white border-t border-navy-950/8 flex items-center justify-around">
      {[
        { i: <INews size={18}/>, l: '情報', active: true },
        { i: <IBuilding size={18}/>, l: '公司' },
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

const MobileDetail = () => (
  <div className="relative h-full bg-white overflow-hidden">
    <div className="h-12 flex items-center justify-between px-7 pt-3 text-navy-950 text-[12px] font-semibold font-mono">
      <span>9:41</span><div className="flex items-center gap-1 text-navy-950/70">●●●● WiFi 87%</div>
    </div>

    {/* header */}
    <div className="px-5 py-3 border-b border-navy-950/8 flex items-center gap-2">
      <button className="w-9 h-9 rounded-lg bg-mist text-career inline-flex items-center justify-center"><IArrow size={14} className="rotate-180"/></button>
      <span className="inline-flex items-center gap-1 px-2 h-6 rounded font-tc font-bold text-[10px] bg-violet-100 text-violet-700">
        <span className="w-1.5 h-1.5 rounded-full bg-violet-500"/>面試心得
      </span>
      <button className="ml-auto w-9 h-9 rounded-lg hover:bg-mist text-navy-950/55 inline-flex items-center justify-center"><IBookmark size={14}/></button>
      <button className="w-9 h-9 rounded-lg hover:bg-mist text-navy-950/55 inline-flex items-center justify-center"><IShare size={14}/></button>
    </div>

    <div className="overflow-y-auto no-scrollbar px-5 pt-4 pb-20" style={{ height: 'calc(100% - 60px)' }}>
      {/* hero of article */}
      <div className="flex items-center gap-3">
        <div className="w-12 h-12 rounded-xl bg-career text-white font-extrabold text-[12px] flex items-center justify-center">TSM</div>
        <div className="flex-1 min-w-0">
          <div className="font-tc font-extrabold text-[16px]" style={{ color: '#2055E0' }}>台積電</div>
          <div className="font-tc text-navy-950 text-[14px]">軟體工程師 · 新人 0-1 年</div>
        </div>
      </div>

      <div className="mt-3 grid grid-cols-2 gap-2">
        <div className="rounded-lg bg-mist p-2.5">
          <div className="font-tc text-[9.5px] text-navy-950/55">月薪</div>
          <div className="font-mono font-extrabold text-career text-[14px] mt-0.5">NT$125,000</div>
        </div>
        <div className="rounded-lg bg-mist p-2.5">
          <div className="font-tc text-[9.5px] text-navy-950/55">地點</div>
          <div className="font-tc font-extrabold text-navy-950 text-[13px] mt-0.5">新竹市</div>
        </div>
      </div>

      <div className="mt-3 p-3 rounded-lg" style={{ background: 'rgba(139,92,246,0.08)' }}>
        <div className="font-tc font-bold text-violet-700 text-[10.5px] mb-1">獎金結構</div>
        <div className="font-tc text-navy-950 text-[12px]">年終 3 個月 · 分紅 NT$800,000 · 員工配股</div>
      </div>

      {/* body */}
      <h1 className="font-tc font-extrabold text-navy-950 mt-5 text-[19px] leading-tight">
        台積電軟工面試 · 3 關完整流程心得
      </h1>
      <div className="font-mono text-[10px] tracking-[0.18em] text-navy-950/45 mt-2">2026/05/12 · 4,286 閱讀 · 218 讚</div>

      <div className="mt-4 space-y-3 font-tc text-[12.5px] text-navy-950/80 leading-relaxed">
        <p>面試共 3 關，整體偏向 <span className="font-bold text-career">演算法與基礎扎實度</span>。</p>
        <p><span className="font-bold text-navy-950">第一關</span>：線上 LeetCode 中等難度 90 分鐘。共 3 題，含一題 DP、一題 graph、一題 string。</p>
        <p><span className="font-bold text-navy-950">第二關</span>：技術主管深聊系統設計，30 分鐘。題目是設計一個分散式日誌系統。</p>
        <p><span className="font-bold text-navy-950">第三關</span>：HR 對齊薪資與時程。會問到你的職涯規劃、為什麼選台積電、對 night shift 的接受度。</p>
      </div>

      {/* tags */}
      <div className="mt-5 flex flex-wrap gap-1.5">
        {['#台積電', '#軟體工程師', '#新竹', '#面試筆試', '#年薪百萬'].map(t => (
          <span key={t} className="px-2 h-6 rounded-full bg-mist text-career text-[10.5px] font-tc font-semibold inline-flex items-center">{t}</span>
        ))}
      </div>
    </div>

    {/* sticky action */}
    <div className="absolute left-0 right-0 bottom-0 p-3 bg-white/95 backdrop-blur border-t border-navy-950/8 flex items-center gap-2">
      <button className="w-10 h-10 rounded-xl bg-mist text-rose-500 inline-flex items-center justify-center"><IHeart size={14}/></button>
      <button className="w-10 h-10 rounded-xl bg-mist text-career inline-flex items-center justify-center"><IMessage size={14}/></button>
      <button className="flex-1 h-10 rounded-xl bg-career text-white font-tc font-extrabold text-[12.5px]">查看完整心得</button>
    </div>
  </div>
);

const MobilePreview = () => (
  <section className="relative bg-mist/40 dot-grid border-t border-navy-950/8 py-24" data-screen-label="05 Mobile Preview">
    <div className="max-w-[1280px] mx-auto px-8">
      <div className="text-center mb-12">
        <div className="font-mono text-[11px] tracking-[0.22em] text-career">RESPONSIVE · 行動裝置預覽</div>
        <h2 className="font-tc font-extrabold text-navy-950 mt-2" style={{ fontSize: 36, letterSpacing: '-0.02em' }}>
          手機上的最新情報
        </h2>
        <p className="font-tc text-navy-950/60 mt-2 text-[15px]">
          Feed 改為單欄 · ticker 變成 1 行壓縮版 · 詳情頁有 sticky bottom CTA。
        </p>
      </div>
      <div className="flex items-start justify-center gap-12">
        <div className="device">
          <div className="device-screen"><div className="notch"/><MobileFeed /></div>
          <div className="mt-4 text-center font-mono text-[11px] tracking-[0.18em] text-navy-950/45">01 · FEED</div>
        </div>
        <div className="device">
          <div className="device-screen"><div className="notch"/><MobileDetail /></div>
          <div className="mt-4 text-center font-mono text-[11px] tracking-[0.18em] text-navy-950/45">02 · ARTICLE</div>
        </div>

        <div className="w-[280px] mt-6">
          <div className="font-mono text-[11px] tracking-[0.22em] text-career mb-3">CONTENT POLICY</div>
          <h3 className="font-tc font-extrabold text-navy-950 text-[20px] mb-4">內容守則</h3>
          <div className="space-y-3">
            {[
              { t: '匿名保護', d: '所有作者預設匿名，公司名 + 職稱可見、個資不公開。' },
              { t: 'AI 篩選', d: '機器自動移除廣告、灌水、惡意抹黑與商業推廣內容。' },
              { t: '同公司多人驗證', d: '同公司 ≥ 3 篇相同特徵的通報才會被視為公司行為。' },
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
