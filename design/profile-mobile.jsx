// Profile mobile preview

const IPenLine = (p) => <Icon {...p}><path d="M12 20h9"/><path d="M16.5 3.5l4 4L7 21H3v-4z"/></Icon>;
const ITrash = (p) => <Icon {...p}><path d="M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><path d="M5 6l1 14a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2l1-14"/></Icon>;
const IChevronDown = (p) => <Icon {...p}><path d="M6 9l6 6 6-6"/></Icon>;
const ICoin = (p) => <Icon {...p}><circle cx="12" cy="12" r="9"/><path d="M12 7v10"/><path d="M9.5 9.5h4a1.8 1.8 0 0 1 0 3.5h-3a1.8 1.8 0 0 0 0 3.5h4"/></Icon>;
const IBell = (p) => <Icon {...p}><path d="M18 16v-5a6 6 0 0 0-12 0v5l-2 3h16z"/><path d="M9 19a3 3 0 0 0 6 0"/></Icon>;
const ISettings = (p) => <Icon {...p}><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 0 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 0 1-4 0v-.1a1.7 1.7 0 0 0-1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 0 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 0 1 0-4h.1a1.7 1.7 0 0 0 1.5-1z"/></Icon>;
const IThumbsUp = (p) => <Icon {...p}><path d="M7 22V11M2 13v7a2 2 0 0 0 2 2h13.5a2 2 0 0 0 2-1.4l2.3-8a2 2 0 0 0-2-2.6H14L15 5a3 3 0 0 0-3-3l-5 9z"/></Icon>;
const IShield = (p) => <Icon {...p}><path d="M12 2l8 3v6c0 5-3.5 9-8 11-4.5-2-8-6-8-11V5z"/></Icon>;
const ILogout = (p) => <Icon {...p}><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="M14 17l5-5-5-5"/><path d="M19 12H9"/></Icon>;
const IBriefcase = (p) => <Icon {...p}><rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2"/></Icon>;

const MobileProfileTop = () => (
  <div className="relative h-full bg-mist/30 overflow-hidden">
    {/* status */}
    <div className="h-12 flex items-center justify-between px-7 pt-3 text-white text-[12px] font-semibold font-mono z-10 absolute left-0 right-0">
      <span>9:41</span><div className="flex items-center gap-1">●●●● WiFi 87%</div>
    </div>

    {/* navy header */}
    <div className="relative panel-dark px-5 pt-14 pb-12 overflow-hidden text-white">
      <OrbitRings tone="#67D6FF"/>
      <div className="absolute -right-12 -top-6 pointer-events-none"><StarCompass size={240} opacity={0.16}/></div>
      <div className="relative flex items-center justify-between">
        <button className="w-9 h-9 rounded-lg glass inline-flex items-center justify-center"><IArrow size={14} className="rotate-180"/></button>
        <button className="w-9 h-9 rounded-lg glass inline-flex items-center justify-center"><ISettings size={14}/></button>
      </div>
      <div className="relative mt-4 flex flex-col items-center text-center">
        <div className="w-[72px] h-[72px] rounded-full bg-gradient-to-br from-white to-sky2-300 text-career font-extrabold text-[28px] flex items-center justify-center shadow-lg ring-4 ring-white/30">
          W
        </div>
        <h1 className="font-tc font-extrabold mt-3 text-[22px]">王小明</h1>
        <div className="font-tc text-sky2-300 text-[12.5px] font-semibold mt-1">軟體工程師 · 台積電</div>
        <div className="mt-2 flex items-center gap-2 text-[10.5px] font-tc text-white/70">
          <span className="inline-flex items-center gap-1"><IStar size={10} className="text-amber-300"/>LV.4 達人</span>
          <span className="w-px h-3 bg-white/20"/>
          <span className="inline-flex items-center gap-1"><ICoin size={10} className="text-amber-300"/>248 T-Coins</span>
        </div>
      </div>
    </div>

    {/* stats row (floats over) */}
    <div className="relative px-4 -mt-7 z-10">
      <div className="grid grid-cols-3 gap-2">
        {[
          { l: '評價', v: '7', c: '#0034AF' },
          { l: '公司', v: '5', c: '#2DB4FF' },
          { l: '收藏', v: '1.2K', c: '#10B981' },
        ].map(s => (
          <div key={s.l} className="rounded-xl bg-white p-2.5 border border-cool/80 relative overflow-hidden text-center">
            <div className="absolute top-0 bottom-0 left-0 w-1" style={{ background: s.c }}/>
            <div className="font-mono font-extrabold text-navy-950 text-[18px]">{s.v}</div>
            <div className="font-tc text-[10px] text-navy-950/55 mt-0.5">{s.l}</div>
          </div>
        ))}
      </div>

      {/* progress */}
      <div className="mt-3 p-3 rounded-xl bg-white border border-cool/80">
        <div className="flex items-center justify-between mb-1.5">
          <span className="font-tc text-[11px] font-bold text-navy-950">個人檔案 78%</span>
          <span className="font-mono text-[10px] text-amber-600 font-bold">+30 T-Coins</span>
        </div>
        <div className="bar"><span style={{ width: '78%', background: 'linear-gradient(90deg, #0034AF, #2DB4FF)' }}/></div>
      </div>
    </div>

    {/* tab bar */}
    <div className="mt-4 bg-white border-y border-navy-950/8 flex">
      {[
        { l: '評價', on: true },
        { l: '薪資' },
        { l: '收藏' },
        { l: '設定' },
      ].map(t => (
        <button key={t.l} className={`flex-1 h-11 font-tc font-bold text-[12.5px] relative
          ${t.on ? 'text-career' : 'text-navy-950/50'}`}>
          {t.l}
          {t.on && <span className="absolute left-4 right-4 bottom-0 h-0.5 bg-career rounded-t"/>}
        </button>
      ))}
    </div>

    {/* review cards */}
    <div className="px-4 py-3 space-y-3 overflow-y-auto no-scrollbar" style={{ height: 'calc(100% - 350px)' }}>
      {[
        { co: '聯發科技', logo: 'MTK', bg: '#16A34A', role: '硬體工程師', date: '11/28', type: '職場', rating: 4.0, headline: '整體環境不錯 · 薪資有競爭力', helpful: 84, ts: { bg: 'bg-emerald-100', fg: 'text-emerald-700' } },
        { co: '台積電',   logo: 'TSM', bg: '#0034AF', role: '軟體工程師', date: '9/15',  type: '面試', rating: 4.8, headline: '三關面試流程完整 · 算法深', helpful: 412, ts: { bg: 'bg-violet-100', fg: 'text-violet-700' }, featured: true },
        { co: 'LINE 台灣', logo: 'LIN', bg: '#10B981', role: '前端工程師', date: '6/2',   type: '職場', rating: 4.5, headline: '前端技術新 · 跨國協作多', helpful: 156, ts: { bg: 'bg-emerald-100', fg: 'text-emerald-700' } },
      ].map((r, i) => (
        <article key={i} className="bg-white rounded-2xl p-3.5 border border-cool/80">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-lg flex items-center justify-center text-white font-extrabold text-[10px]" style={{ background: r.bg }}>{r.logo}</div>
              <div>
                <div className="font-tc font-extrabold text-[13px]" style={{ color: '#2055E0' }}>{r.co}</div>
                <div className="font-tc text-navy-950/55 text-[10.5px] mt-0.5">{r.role} · {r.date}</div>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <span className={`px-1.5 py-0.5 rounded text-[8.5px] font-tc font-bold ${r.ts.bg} ${r.ts.fg}`}>{r.type}</span>
              {r.featured && <span className="px-1 py-0.5 rounded text-[8.5px] font-bold text-white bg-rose-500">★</span>}
            </div>
          </div>
          <div className="mt-2 flex items-center gap-1">
            {Array.from({length: 5}).map((_, i2) => <IStar key={i2} size={10} className={i2 < Math.round(r.rating) ? 'text-amber-400' : 'text-navy-950/15'} fill={i2 < Math.round(r.rating) ? 'currentColor' : 'none'}/>)}
            <span className="font-mono font-bold text-navy-950 text-[10.5px] ml-1">{r.rating}</span>
          </div>
          <h4 className="font-tc font-extrabold mt-2 text-[12.5px]" style={{ color: '#1B57E0' }}>「{r.headline}」</h4>
          <div className="mt-2 pt-2 border-t border-navy-950/8 flex items-center justify-between text-[10px] text-navy-950/55 font-tc">
            <span className="inline-flex items-center gap-1"><IThumbsUp size={10}/>{r.helpful} 有幫助</span>
            <div className="flex items-center gap-1.5">
              <button className="w-6 h-6 rounded-md hover:bg-mist text-navy-950/45"><IPenLine size={11}/></button>
              <button className="w-6 h-6 rounded-md hover:bg-rose-50 text-navy-950/45 hover:text-rose-600"><ITrash size={11}/></button>
            </div>
          </div>
        </article>
      ))}
    </div>

    {/* bottom tab bar */}
    <div className="absolute left-0 right-0 bottom-0 h-16 bg-white border-t border-navy-950/8 flex items-center justify-around">
      {[
        { i: <INews size={18}/>, l: '情報' },
        { i: <IBuilding size={18}/>, l: '公司' },
        { i: <ITrending size={18}/>, l: '數據' },
        { i: <IUsers size={18}/>, l: '我', active: true },
      ].map(it => (
        <button key={it.l} className={`flex flex-col items-center gap-0.5 ${it.active ? 'text-career' : 'text-navy-950/45'}`}>
          {it.i}<span className="font-tc text-[10px] font-semibold">{it.l}</span>
        </button>
      ))}
    </div>
  </div>
);

const MobileSettings = () => (
  <div className="relative h-full bg-mist/30 overflow-hidden">
    <div className="h-12 flex items-center justify-between px-7 pt-3 text-navy-950 text-[12px] font-semibold font-mono">
      <span>9:41</span><div className="flex items-center gap-1 text-navy-950/70">●●●● WiFi 87%</div>
    </div>

    {/* header */}
    <div className="px-5 py-3 border-b border-navy-950/8 flex items-center gap-2 bg-white">
      <button className="w-9 h-9 rounded-lg bg-mist text-career inline-flex items-center justify-center"><IArrow size={14} className="rotate-180"/></button>
      <div>
        <div className="font-tc font-extrabold text-navy-950 text-[15px]">帳號設定</div>
        <div className="font-mono text-[9.5px] tracking-[0.18em] text-navy-950/40 mt-0.5">SETTINGS</div>
      </div>
      <button className="ml-auto h-8 px-3 rounded-lg bg-career text-white text-[11.5px] font-tc font-bold">儲存</button>
    </div>

    {/* tab strip */}
    <div className="bg-white flex gap-1.5 px-3 py-2 border-b border-navy-950/8 overflow-x-auto no-scrollbar">
      {['評價','薪資','收藏','設定'].map((t, i) => (
        <button key={t} className={`shrink-0 px-3 h-7 rounded-full text-[11px] font-tc font-bold
          ${i===3 ? 'bg-career text-white' : 'bg-mist text-navy-950/55'}`}>{t}</button>
      ))}
    </div>

    {/* content */}
    <div className="overflow-y-auto no-scrollbar p-4 space-y-3" style={{ height: 'calc(100% - 130px)' }}>
      {/* personal */}
      <div className="rounded-2xl bg-white border border-cool/80 p-3.5">
        <div className="flex items-center gap-2 mb-2.5">
          <div className="w-7 h-7 rounded-lg bg-mist text-career inline-flex items-center justify-center"><IUsers size={13}/></div>
          <div>
            <div className="font-tc font-extrabold text-navy-950 text-[12.5px]">個人資訊</div>
            <div className="font-mono text-[8.5px] tracking-[0.18em] text-navy-950/40 mt-0.5">PERSONAL INFO</div>
          </div>
        </div>
        <div className="space-y-2.5">
          <div>
            <label className="font-tc text-navy-950/65 text-[10.5px] block mb-1">暱稱</label>
            <input className="field" style={{ height: 38 }} defaultValue="王小明"/>
          </div>
          <div>
            <label className="font-tc text-navy-950/65 text-[10.5px] block mb-1">Email</label>
            <div className="flex items-center gap-1.5">
              <input className="field" style={{ height: 38 }} defaultValue="alex.chen@gmail.com" readOnly/>
              <button className="h-9 px-2.5 rounded-md border border-cool bg-white text-navy-950/65 text-[10.5px] font-tc font-bold whitespace-nowrap">變更</button>
            </div>
          </div>
        </div>
      </div>

      {/* security */}
      <div className="rounded-2xl bg-white border border-cool/80 p-3.5">
        <div className="flex items-center gap-2 mb-2.5">
          <div className="w-7 h-7 rounded-lg bg-mist text-career inline-flex items-center justify-center"><IShield size={13}/></div>
          <div className="flex-1">
            <div className="font-tc font-extrabold text-navy-950 text-[12.5px]">帳號安全</div>
          </div>
          <span className="px-1.5 py-0.5 rounded bg-amber-50 text-amber-700 text-[8.5px] font-tc font-bold">建議 2FA</span>
        </div>
        <div className="space-y-2">
          <input className="field" style={{ height: 38 }} type="password" placeholder="現有密碼" defaultValue="••••••••"/>
          <input className="field" style={{ height: 38 }} type="password" placeholder="新密碼"/>
        </div>
        <div className="mt-2.5 flex items-center justify-between p-2.5 rounded-lg bg-mist/50">
          <div>
            <div className="font-tc font-bold text-navy-950 text-[11.5px]">兩步驟驗證 2FA</div>
            <div className="font-tc text-[9.5px] text-amber-600 font-bold mt-0.5">啟用 +10 T-Coins</div>
          </div>
          <span className="toggle"/>
        </div>
      </div>

      {/* notifications */}
      <div className="rounded-2xl bg-white border border-cool/80 p-3.5">
        <div className="flex items-center gap-2 mb-2.5">
          <div className="w-7 h-7 rounded-lg bg-mist text-career inline-flex items-center justify-center"><IBell size={13}/></div>
          <div className="font-tc font-extrabold text-navy-950 text-[12.5px]">通知偏好</div>
        </div>
        <div className="divide-y divide-navy-950/8">
          {[
            { l: '新評論通知',    on: true },
            { l: '薪資更新提醒',  on: true },
            { l: '職涯建議',     on: false },
            { l: '每週情報摘要',  on: true },
          ].map((it, i) => (
            <div key={i} className="py-2.5 flex items-center justify-between">
              <span className="font-tc text-navy-950 text-[12px]">{it.l}</span>
              <span className={`toggle ${it.on ? 'on' : ''}`}/>
            </div>
          ))}
        </div>
      </div>

      {/* danger */}
      <div className="rounded-2xl border border-rose-200 bg-rose-50/40 p-3.5">
        <div className="flex items-center gap-2 mb-2.5">
          <div className="w-7 h-7 rounded-lg bg-rose-100 text-rose-600 inline-flex items-center justify-center"><IAlertCircle size={13}/></div>
          <div className="font-tc font-extrabold text-rose-700 text-[12.5px]">危險區域</div>
        </div>
        <p className="font-tc text-[11px] text-rose-700/85 leading-snug mb-2.5">此操作無法復原 · 你的 248 T-Coins 與 3 則評價將永久消失。</p>
        <div className="flex items-center gap-1.5">
          <button className="flex-1 h-9 rounded-md border border-rose-300 bg-white text-rose-600 text-[11.5px] font-tc font-bold">暫停帳號</button>
          <button className="flex-1 h-9 rounded-md bg-rose-600 text-white text-[11.5px] font-tc font-bold">刪除帳號</button>
        </div>
      </div>

      {/* logout */}
      <button className="w-full h-11 rounded-xl bg-white border border-cool/80 text-navy-950/75 font-tc font-bold text-[12.5px] inline-flex items-center justify-center gap-2 hover:border-rose-300 hover:text-rose-600">
        <ILogout size={14}/>登出帳號
      </button>
    </div>
  </div>
);

const MobilePreview = () => (
  <section className="relative bg-mist/40 dot-grid border-t border-navy-950/8 py-24" data-screen-label="05 Mobile Preview">
    <div className="max-w-[1280px] mx-auto px-8">
      <div className="text-center mb-12">
        <div className="font-mono text-[11px] tracking-[0.22em] text-career">RESPONSIVE · 行動裝置預覽</div>
        <h2 className="font-tc font-extrabold text-navy-950 mt-2" style={{ fontSize: 36, letterSpacing: '-0.02em' }}>
          手機上的個人檔案
        </h2>
        <p className="font-tc text-navy-950/60 mt-2 text-[15px]">
          Header 變成 navy hero · 評價卡單欄堆疊 · 設定 group 為摺疊區塊。
        </p>
      </div>
      <div className="flex items-start justify-center gap-12">
        <div className="device">
          <div className="device-screen"><div className="notch"/><MobileProfileTop /></div>
          <div className="mt-4 text-center font-mono text-[11px] tracking-[0.18em] text-navy-950/45">01 · MY REVIEWS</div>
        </div>
        <div className="device">
          <div className="device-screen"><div className="notch"/><MobileSettings /></div>
          <div className="mt-4 text-center font-mono text-[11px] tracking-[0.18em] text-navy-950/45">02 · SETTINGS</div>
        </div>

        <div className="w-[280px] mt-6">
          <div className="font-mono text-[11px] tracking-[0.22em] text-career mb-3">DESIGN NOTES</div>
          <h3 className="font-tc font-extrabold text-navy-950 text-[20px] mb-4">設計重點</h3>
          <div className="space-y-3">
            {[
              { t: '個人 hero 卡', d: '深藍 hero 圍繞 avatar · stats 卡片以 -mt-7 浮上來。' },
              { t: 'Tab 水平 scroll', d: '4 個 tab 改為水平捲動 pill · 維持 active underline indicator。' },
              { t: 'Settings 分群', d: '個人 / 安全 / 通知 / 危險區域 — 各為一張 rounded card。' },
              { t: 'Danger 紅 / Logout 灰', d: 'Danger zone 用紅邊框 · Logout 是中性按鈕 · 視覺上有層次。' },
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
