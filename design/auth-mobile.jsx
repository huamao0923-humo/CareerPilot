// Auth mobile preview

const IGoogle = ({ size = 16 }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 48 48" aria-hidden="true">
    <path fill="#FFC107" d="M43.6 20.4H42V20H24v8h11.3a12 12 0 0 1-11.3 8 12 12 0 1 1 7.9-21l5.7-5.7A20 20 0 1 0 44 24a20 20 0 0 0-.4-3.6z"/>
    <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8A12 12 0 0 1 24 12c3 0 5.8 1.1 7.9 3l5.7-5.7A20 20 0 0 0 6.3 14.7z"/>
    <path fill="#4CAF50" d="M24 44a20 20 0 0 0 13.5-5.2l-6.2-5.3A12 12 0 0 1 24 36a12 12 0 0 1-11.3-8L6 33A20 20 0 0 0 24 44z"/>
    <path fill="#1976D2" d="M43.6 20.4H42V20H24v8h11.3a12 12 0 0 1-4 5.5l6.2 5.3C37 39 44 33 44 24c0-1.2-.1-2.4-.4-3.6z"/>
  </svg>
);

const MobileLogin = () => (
  <div className="relative h-full bg-white overflow-hidden flex flex-col">
    {/* compact navy header */}
    <div className="relative panel-dark px-5 pt-14 pb-6 overflow-hidden text-white">
      <OrbitRings tone="#67D6FF"/>
      <div className="absolute -right-12 -top-6 anim-twinkle pointer-events-none"><StarCompass size={220} opacity={0.18}/></div>
      <div className="absolute top-3 left-7 right-7 flex items-center justify-between text-[12px] font-mono font-semibold">
        <span>9:41</span>
        <span>●●●● WiFi 87%</span>
      </div>
      <div className="relative flex items-center justify-between">
        <button className="w-9 h-9 rounded-lg glass inline-flex items-center justify-center"><IArrow size={14} className="rotate-180"/></button>
        <span className="inline-flex items-center px-2 h-6 rounded-md bg-white/15 text-[10px] font-mono font-extrabold tracking-[0.22em]">LOG IN</span>
      </div>
      <div className="relative mt-5 flex items-center gap-2">
        <ShieldCompass size={40}/>
        <div className="leading-tight">
          <div className="font-extrabold text-[17px]">Career Scope</div>
          <div className="font-tc text-white/65 text-[10px] tracking-[0.18em] mt-0.5">職 涯 系 統</div>
        </div>
      </div>
      <h1 className="font-tc font-extrabold mt-4 text-[26px] leading-tight">歡迎回來</h1>
      <p className="font-tc text-white/70 mt-1.5 text-[12.5px]">登入查看最真實的職場情報</p>
    </div>

    {/* form */}
    <div className="flex-1 px-5 py-6 overflow-y-auto no-scrollbar bg-gradient-to-b from-white to-mist/40">
      <form className="space-y-3.5" onSubmit={(e) => e.preventDefault()}>
        <div>
          <label className="font-tc font-bold text-navy-950 text-[11.5px] block mb-1">Email 信箱</label>
          <input className="field" defaultValue="alex.chen@gmail.com" />
        </div>
        <div>
          <div className="flex items-center justify-between mb-1">
            <label className="font-tc font-bold text-navy-950 text-[11.5px]">密碼</label>
            <a className="text-career text-[11px] font-tc font-semibold">忘記密碼？</a>
          </div>
          <input className="field" type="password" defaultValue="••••••••" />
        </div>

        <label className="flex items-center gap-2 mt-2 cursor-pointer text-[12px] font-tc text-navy-950/70">
          <span className="check on"><ICheck size={10} stroke={3}/></span>
          記住我 30 天
        </label>

        <button className="btn-primary mt-3">立即登入 <IArrow size={14}/></button>

        <div className="flex items-center gap-2 pt-1">
          <span className="flex-1 h-px bg-navy-950/8"/>
          <span className="font-mono text-[10px] tracking-[0.22em] text-navy-950/40">OR</span>
          <span className="flex-1 h-px bg-navy-950/8"/>
        </div>

        <button type="button" className="btn-oauth"><IGoogle size={16}/>使用 Google 登入</button>
        <button type="button" className="btn-oauth">使用 Apple 登入</button>
      </form>

      <div className="mt-6 pt-5 border-t border-navy-950/8 text-center text-[12.5px] font-tc text-navy-950/60">
        還沒有帳號？ <a className="text-career font-bold">免費註冊 →</a>
      </div>
    </div>

    {/* home indicator */}
    <div className="absolute bottom-2 left-1/2 -translate-x-1/2 w-32 h-1 rounded-full bg-navy-950/15"/>
  </div>
);

const MobileRegister = () => (
  <div className="relative h-full bg-white overflow-hidden flex flex-col">
    <div className="relative panel-dark px-5 pt-14 pb-6 overflow-hidden text-white">
      <OrbitRings tone="#67D6FF"/>
      <div className="absolute -right-12 -top-6 anim-twinkle pointer-events-none"><StarCompass size={220} opacity={0.18}/></div>
      <div className="absolute top-3 left-7 right-7 flex items-center justify-between text-[12px] font-mono font-semibold">
        <span>9:41</span>
        <span>●●●● WiFi 87%</span>
      </div>
      <div className="relative flex items-center justify-between">
        <button className="w-9 h-9 rounded-lg glass inline-flex items-center justify-center"><IArrow size={14} className="rotate-180"/></button>
        <span className="inline-flex items-center gap-1 px-2 h-6 rounded-md text-[10px] font-mono font-extrabold tracking-[0.22em]"
              style={{ background: 'linear-gradient(135deg, #10B981, #0EA5E9)' }}>
          <ISparkle size={10}/>SIGN UP
        </span>
      </div>
      <div className="relative mt-5 flex items-center gap-2">
        <ShieldCompass size={36}/>
        <div className="leading-tight">
          <div className="font-extrabold text-[16px]">Career Scope</div>
          <div className="font-tc text-white/65 text-[9.5px] tracking-[0.18em] mt-0.5">職 涯 系 統</div>
        </div>
      </div>
      <h1 className="font-tc font-extrabold mt-4 text-[24px] leading-tight">建立帳號</h1>
      <p className="font-tc text-white/70 mt-1.5 text-[11.5px]">加入 Career Scope · 完全免費</p>

      {/* perks chips */}
      <div className="relative mt-4 flex gap-1.5">
        {[
          { i: <IShieldCheck size={11}/>, l: '匿名保護' },
          { i: <ISparkle size={11}/>, l: '進階數據' },
          { i: <ICheck size={11}/>, l: '完全免費' },
        ].map(p => (
          <span key={p.l} className="inline-flex items-center gap-1 px-2 h-6 rounded-full glass text-white/85 text-[10px] font-tc font-semibold">
            <span className="text-sky2-300">{p.i}</span>{p.l}
          </span>
        ))}
      </div>
    </div>

    <div className="flex-1 px-5 py-5 overflow-y-auto no-scrollbar bg-gradient-to-b from-white to-mist/40">
      <form className="space-y-3" onSubmit={(e) => e.preventDefault()}>
        <div>
          <label className="font-tc font-bold text-navy-950 text-[11px] block mb-1">暱稱</label>
          <input className="field" style={{ height: 44 }} defaultValue="JobScout_42" />
        </div>
        <div>
          <label className="font-tc font-bold text-navy-950 text-[11px] block mb-1">Email 信箱</label>
          <input className="field" style={{ height: 44 }} defaultValue="alex.chen@gmail.com" />
        </div>
        <div>
          <label className="font-tc font-bold text-navy-950 text-[11px] block mb-1">密碼</label>
          <input className="field font-mono" style={{ height: 44 }} defaultValue="Career2026!" />
          <div className="mt-2 flex items-center gap-1.5">
            <span className="flex-1 h-1.5 rounded-full bg-emerald-500"/>
            <span className="flex-1 h-1.5 rounded-full bg-emerald-500"/>
            <span className="flex-1 h-1.5 rounded-full bg-emerald-500"/>
            <span className="flex-1 h-1.5 rounded-full bg-emerald-500"/>
            <span className="font-mono font-bold text-[10px] text-emerald-600 ml-2">極強</span>
          </div>
        </div>
        <div>
          <label className="font-tc font-bold text-navy-950 text-[11px] block mb-1">確認密碼</label>
          <input className="field" style={{ height: 44 }} type="password" defaultValue="••••••••••••" />
        </div>

        <label className="flex items-start gap-2 cursor-pointer text-[11px] font-tc text-navy-950/70 leading-relaxed pt-1">
          <span className="check on mt-0.5"><ICheck size={10} stroke={3}/></span>
          <span>我同意 <span className="text-career font-bold">服務條款</span> 與 <span className="text-career font-bold">隱私政策</span></span>
        </label>

        <button className="btn-primary mt-2" style={{ height: 46 }}>建立帳號 <IArrow size={14}/></button>

        <div className="flex items-center gap-2 pt-1">
          <span className="flex-1 h-px bg-navy-950/8"/>
          <span className="font-mono text-[10px] tracking-[0.22em] text-navy-950/40">OR</span>
          <span className="flex-1 h-px bg-navy-950/8"/>
        </div>
        <button type="button" className="btn-oauth" style={{ height: 44 }}><IGoogle size={15}/>使用 Google 註冊</button>
      </form>

      <div className="mt-5 pt-4 border-t border-navy-950/8 text-center text-[12px] font-tc text-navy-950/60">
        已有帳號？ <a className="text-career font-bold">登入 →</a>
      </div>
    </div>

    <div className="absolute bottom-2 left-1/2 -translate-x-1/2 w-32 h-1 rounded-full bg-navy-950/15"/>
  </div>
);

const MobilePreview = () => (
  <section className="relative bg-mist/40 dot-grid border-t border-navy-950/8 py-24" data-screen-label="04 Mobile Preview">
    <div className="max-w-[1280px] mx-auto px-8">
      <div className="text-center mb-12">
        <div className="font-mono text-[11px] tracking-[0.22em] text-career">RESPONSIVE · 行動裝置預覽</div>
        <h2 className="font-tc font-extrabold text-navy-950 mt-2" style={{ fontSize: 36, letterSpacing: '-0.02em' }}>
          手機上的登入 / 註冊
        </h2>
        <p className="font-tc text-navy-950/60 mt-2 text-[15px]">
          雙欄收合為單欄 · 左側 brand panel 變成深藍 hero header。
        </p>
      </div>
      <div className="flex items-start justify-center gap-12">
        <div className="device">
          <div className="device-screen"><div className="notch"/><MobileLogin /></div>
          <div className="mt-4 text-center font-mono text-[11px] tracking-[0.18em] text-navy-950/45">01 · LOG IN</div>
        </div>
        <div className="device">
          <div className="device-screen"><div className="notch"/><MobileRegister /></div>
          <div className="mt-4 text-center font-mono text-[11px] tracking-[0.18em] text-navy-950/45">02 · SIGN UP</div>
        </div>

        <div className="w-[280px] mt-6">
          <div className="font-mono text-[11px] tracking-[0.22em] text-career mb-3">DESIGN NOTES</div>
          <h3 className="font-tc font-extrabold text-navy-950 text-[20px] mb-4">設計重點</h3>
          <div className="space-y-3">
            {[
              { t: 'Brand Panel 收合', d: '深藍左欄收合為頂部 hero header · 保留 logo + orbit + 標題。' },
              { t: '欄位高度 44pt', d: '所有 input 與 button 至少 44pt · 符合 Apple HIG 觸控標準。' },
              { t: 'Bottom CTA 黏底', d: '主要 CTA 在表單下方 · home indicator 區留白避開。' },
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
