// Login + Register pages

const IEye = (p) => <Icon {...p}><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></Icon>;
const IEyeOff = (p) => <Icon {...p}><path d="M17.6 17.6A9.7 9.7 0 0 1 12 19c-6.5 0-10-7-10-7a18 18 0 0 1 4.2-5"/><path d="M9.9 5.1A9.7 9.7 0 0 1 12 5c6.5 0 10 7 10 7a18 18 0 0 1-3 4M14 14a3 3 0 1 1-4-4"/><path d="M2 2l20 20"/></Icon>;
const IAlertCircle = (p) => <Icon {...p}><circle cx="12" cy="12" r="9"/><path d="M12 7v6"/><circle cx="12" cy="16" r=".8" fill="currentColor"/></Icon>;
const ICheck = (p) => <Icon {...p}><path d="M20 6L9 17l-5-5"/></Icon>;
const IShieldCheck = (p) => <Icon {...p}><path d="M12 2l8 3v6c0 5-3.5 9-8 11-4.5-2-8-6-8-11V5z"/><path d="M9 12l2 2 4-4"/></Icon>;
const ITrendingUp = (p) => <Icon {...p}><path d="M3 17l6-6 4 4 7-7"/><path d="M14 8h6v6"/></Icon>;
const IMessage = (p) => <Icon {...p}><path d="M21 12a8 8 0 0 1-12.5 6.6L3 20l1.4-5.5A8 8 0 1 1 21 12z"/></Icon>;
const IGoogle = ({ size = 16 }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 48 48" aria-hidden="true">
    <path fill="#FFC107" d="M43.6 20.4H42V20H24v8h11.3a12 12 0 0 1-11.3 8 12 12 0 1 1 7.9-21l5.7-5.7A20 20 0 1 0 44 24a20 20 0 0 0-.4-3.6z"/>
    <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8A12 12 0 0 1 24 12c3 0 5.8 1.1 7.9 3l5.7-5.7A20 20 0 0 0 6.3 14.7z"/>
    <path fill="#4CAF50" d="M24 44a20 20 0 0 0 13.5-5.2l-6.2-5.3A12 12 0 0 1 24 36a12 12 0 0 1-11.3-8L6 33A20 20 0 0 0 24 44z"/>
    <path fill="#1976D2" d="M43.6 20.4H42V20H24v8h11.3a12 12 0 0 1-4 5.5l6.2 5.3C37 39 44 33 44 24c0-1.2-.1-2.4-.4-3.6z"/>
  </svg>
);
const IApple = ({ size = 16 }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M16.4 12.7c0-2.9 2.4-4.3 2.5-4.3-1.4-2-3.5-2.3-4.3-2.3-1.8-.2-3.6 1.1-4.5 1.1-1 0-2.4-1.1-4-1-2 0-3.9 1.2-5 3-2.1 3.7-.5 9.2 1.5 12.2 1 1.5 2.2 3.1 3.8 3 1.5-.1 2.1-1 4-1s2.4 1 4 1c1.6 0 2.7-1.5 3.7-2.9 1.2-1.7 1.6-3.3 1.6-3.4-.1 0-3.3-1.3-3.3-5zm-3-9.3c.8-1 1.4-2.3 1.3-3.7-1.1 0-2.5.7-3.3 1.7-.7.9-1.4 2.3-1.2 3.5 1.3.2 2.5-.6 3.2-1.5z"/>
  </svg>
);
const ILine = ({ size = 16 }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
    <rect width="24" height="24" rx="5" fill="#06C755"/>
    <path d="M12 5.5C7.8 5.5 4.4 8.3 4.4 11.6c0 3 2.7 5.5 6.3 6 .2 0 .6.1.6.5 0 .2-.1.8-.1.9-.1.3-.3 1.2 1 .7 1.4-.6 7.4-4.4 7.4-7.4 0-3.3-3.4-6.8-7.6-6.8zm-3 8.7H7.7c-.2 0-.4-.2-.4-.4v-2.6c0-.2.2-.4.4-.4.2 0 .4.2.4.4v2.2H9c.2 0 .4.2.4.4s-.2.4-.4.4zm1.8-.4c0 .2-.2.4-.4.4s-.4-.2-.4-.4v-2.6c0-.2.2-.4.4-.4s.4.2.4.4v2.6zm3.3 0c0 .2-.1.3-.3.4h-.1c-.1 0-.3 0-.3-.2l-1.4-1.8v1.6c0 .2-.2.4-.4.4-.3 0-.4-.2-.4-.4v-2.6c0-.2.2-.4.4-.4h.1c.1 0 .2.1.3.2l1.4 1.8v-1.6c0-.2.2-.4.4-.4s.4.2.4.4l-.1 2.6zm2.2-1.7c.2 0 .4.2.4.4s-.2.4-.4.4h-1v.5h1c.2 0 .4.2.4.4s-.2.4-.4.4h-1.4c-.2 0-.4-.2-.4-.4v-2.5c0-.2.2-.4.4-.4h1.4c.2 0 .4.2.4.4s-.2.4-.4.4h-1v.5h1v-.1z" fill="#fff"/>
  </svg>
);

// ─── LEFT BRAND PANEL (shared) ─────────────────────────────
const BrandPanel = () => (
  <div className="relative h-full panel-dark overflow-hidden">
    <OrbitRings tone="#67D6FF" />
    <div className="absolute -right-40 top-1/3 -translate-y-1/2 anim-twinkle pointer-events-none">
      <StarCompass size={620} opacity={0.14}/>
    </div>
    <div className="absolute -left-40 top-20 w-[440px] h-[440px] rounded-full pointer-events-none"
         style={{ background: 'radial-gradient(closest-side, rgba(0,52,175,0.55), transparent 70%)', filter: 'blur(40px)' }}/>
    <div className="absolute right-10 -bottom-20 w-[360px] h-[360px] rounded-full pointer-events-none"
         style={{ background: 'radial-gradient(closest-side, rgba(45,180,255,0.30), transparent 70%)', filter: 'blur(40px)' }}/>

    {/* logo top-left */}
    <div className="relative px-12 pt-10">
      <a href="Career Scope Landing.html"><Logo size={42} dark /></a>
    </div>

    {/* main content centered-ish */}
    <div className="relative px-12 mt-12 max-w-[480px]">
      <div className="inline-flex items-center gap-1.5 px-3 h-8 rounded-full glass text-white/90 text-[12.5px] font-tc">
        <ISparkle size={13} className="text-sky2-300"/>
        <span className="font-mono text-[10.5px] tracking-[0.18em]">REAL CAREER DATA</span>
      </div>
      <h1 className="font-tc font-extrabold mt-6 text-white" style={{ fontSize: 44, lineHeight: 1.12, letterSpacing: '-0.02em' }}>
        探索職涯方向，<br/>
        成就 <span className="text-gradient-hero">更好</span> 的你
      </h1>
      <p className="font-tc mt-5 text-white/75 text-[15.5px] leading-relaxed">
        Career Scope 用真實數據導航你的職涯 — 不再憑感覺選工作，
        <span className="text-sky2-300">用 5,200+ 家公司的真實情報</span>做出更好的選擇。
      </p>

      <ul className="mt-8 space-y-4">
        {[
          { i: <ITrendingUp size={15}/>, t: '5,200+ 公司薪資排行', d: '產業 × 縣市 × 公司多維度散佈分析' },
          { i: <IMessage size={15}/>, t: '12,000+ 篇真實面試心得', d: '從各公司現職員工取得第一手資訊' },
          { i: <IShieldCheck size={15}/>, t: '匿名分享機制', d: '貢獻值換取進階數據，零成本諮詢' },
        ].map((f, i) => (
          <li key={i} className="flex items-start gap-3">
            <span className="w-9 h-9 rounded-full bg-white/10 backdrop-blur border border-white/20 text-sky2-300 flex items-center justify-center shrink-0">
              {f.i}
            </span>
            <div>
              <div className="font-tc font-bold text-white text-[14.5px]">{f.t}</div>
              <div className="font-tc text-white/65 text-[12.5px] mt-0.5">{f.d}</div>
            </div>
          </li>
        ))}
      </ul>

      {/* trust strip */}
      <div className="mt-10 inline-flex items-center gap-4 px-4 py-2.5 rounded-2xl glass text-white/70 text-[11.5px] font-tc">
        <span className="inline-flex items-center gap-1.5"><ICheck size={11} className="text-emerald-300"/>已驗證 6.8 萬會員</span>
        <span className="w-px h-3 bg-white/15"/>
        <span className="inline-flex items-center gap-1.5"><IShieldCheck size={11} className="text-sky2-300"/>SSL 加密傳輸</span>
      </div>
    </div>

    {/* footer */}
    <div className="absolute bottom-8 left-12 right-12 flex items-center justify-between text-white/35 text-[11.5px] font-tc">
      <span>© 2026 Career Scope 職涯系統 Ltd.</span>
      <div className="flex items-center gap-4">
        <a href="#" className="hover:text-white/70">服務條款</a>
        <a href="#" className="hover:text-white/70">隱私政策</a>
        <a href="#" className="hover:text-white/70">help@career-scope.tw</a>
      </div>
    </div>
  </div>
);

// ─── LOGIN CARD ─────────────────────────────────────────────
const LoginCard = ({ showError = false }) => {
  const [showPw, setShowPw] = React.useState(false);
  return (
    <div className="auth-card p-9 w-full max-w-[440px]">
      {/* tiny header */}
      <div className="flex items-center gap-2.5">
        <ShieldCompass size={40}/>
        <div className="leading-none">
          <div className="font-extrabold text-navy-950 tracking-tight" style={{ fontSize: 16 }}>Career Scope</div>
          <div className="font-tc font-medium mt-1 text-navy-950/55" style={{ fontSize: 10, letterSpacing: '0.18em' }}>職 涯 系 統</div>
        </div>
        <span className="ml-auto inline-flex items-center px-2 h-6 rounded-md bg-mist text-career text-[10.5px] font-mono font-extrabold tracking-[0.18em]">LOG IN</span>
      </div>

      <div className="mt-7 mb-1 h-px bg-navy-950/8" />
      <h2 className="font-tc font-extrabold text-navy-950 mt-6" style={{ fontSize: 28, letterSpacing: '-0.02em' }}>歡迎回來</h2>
      <p className="font-tc text-navy-950/55 mt-2 text-[13.5px]">登入以查看全台最真實的職場情報</p>

      {/* form */}
      <form className="mt-7 space-y-4" onSubmit={(e) => e.preventDefault()}>
        <div>
          <label className="font-tc font-bold text-navy-950 text-[12.5px] inline-block mb-1.5">Email 信箱</label>
          <input type="email" className="field" placeholder="name@company.com" defaultValue="alex.chen@gmail.com" />
        </div>
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className="font-tc font-bold text-navy-950 text-[12.5px]">密碼</label>
            <a href="#" className="text-career text-[12px] font-tc font-semibold hover:underline">忘記密碼？</a>
          </div>
          <div className="relative">
            <input type={showPw ? 'text' : 'password'} className={`field pr-12 ${showError ? 'error' : ''}`} defaultValue="•••••••••••••" />
            <button type="button" onClick={() => setShowPw(s => !s)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-md text-navy-950/45 hover:text-career hover:bg-mist inline-flex items-center justify-center">
              {showPw ? <IEyeOff size={16}/> : <IEye size={16}/>}
            </button>
          </div>
          {showError && (
            <div className="mt-2 flex items-center gap-1.5 text-rose-600 text-[12.5px] font-tc">
              <IAlertCircle size={13}/>帳號或密碼錯誤，請重新輸入
            </div>
          )}
        </div>

        {/* remember me */}
        <div className="flex items-center justify-between text-[12.5px] font-tc">
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <span className="check on"><ICheck size={11} stroke={3}/></span>
            <span className="text-navy-950/70">記住我 30 天</span>
          </label>
          <span className="font-mono text-[10.5px] tracking-[0.18em] text-navy-950/35">SECURED · TLS 1.3</span>
        </div>

        <button type="submit" className="btn-primary">
          立即登入 <IArrow size={15}/>
        </button>

        {/* divider */}
        <div className="flex items-center gap-3 pt-1">
          <span className="flex-1 h-px bg-navy-950/8"/>
          <span className="font-mono text-[10.5px] tracking-[0.22em] text-navy-950/40">OR · 或使用其他方式</span>
          <span className="flex-1 h-px bg-navy-950/8"/>
        </div>

        <div className="grid grid-cols-3 gap-2">
          <button type="button" className="btn-oauth" aria-label="Google"><IGoogle size={17}/></button>
          <button type="button" className="btn-oauth" aria-label="Apple"><IApple size={17}/></button>
          <button type="button" className="btn-oauth" aria-label="LINE"><ILine size={18}/></button>
        </div>
        <button type="button" className="btn-oauth -mt-1">
          <IGoogle size={16}/> 使用 Google 工作信箱登入
        </button>
      </form>

      <div className="mt-7 pt-6 border-t border-navy-950/8 text-center text-[13px] font-tc text-navy-950/60">
        還沒有帳號嗎？ <a href="#register" className="text-career font-bold hover:underline">免費註冊 →</a>
      </div>
    </div>
  );
};

// ─── REGISTER CARD ─────────────────────────────────────────
const PasswordStrength = ({ pw }) => {
  // 0..4 strength
  let s = 0;
  if (pw.length >= 8) s++;
  if (/[A-Z]/.test(pw)) s++;
  if (/[0-9]/.test(pw)) s++;
  if (/[^A-Za-z0-9]/.test(pw)) s++;
  const labels = ['過短', '弱', '中等', '良好', '極強'];
  const colors = ['#94A3B8', '#F43F5E', '#F59E0B', '#0EA5E9', '#10B981'];
  return (
    <div className="mt-2">
      <div className="flex items-center gap-1.5">
        {[0,1,2,3].map(i => (
          <span key={i} className="flex-1 h-1.5 rounded-full" style={{ background: i < s ? colors[s] : 'rgba(3,40,107,0.08)' }} />
        ))}
        <span className="font-mono font-bold text-[11px] ml-2 w-8 text-right" style={{ color: colors[s] }}>{labels[s]}</span>
      </div>
      <ul className="mt-2 space-y-1 text-[11.5px] font-tc">
        {[
          { ok: pw.length >= 8,         t: '至少 8 個字元' },
          { ok: /[A-Z]/.test(pw),        t: '包含一個大寫字母' },
          { ok: /[0-9]/.test(pw),        t: '包含數字' },
          { ok: /[^A-Za-z0-9]/.test(pw), t: '包含特殊符號 (!@#$…)' },
        ].map((r, i) => (
          <li key={i} className={`inline-flex items-center gap-1.5 mr-3 ${r.ok ? 'text-emerald-600' : 'text-navy-950/40'}`}>
            <span className={`w-3.5 h-3.5 rounded-full inline-flex items-center justify-center
              ${r.ok ? 'bg-emerald-500 text-white' : 'border border-navy-950/15'}`}>
              {r.ok && <ICheck size={9} stroke={3}/>}
            </span>
            {r.t}
          </li>
        ))}
      </ul>
    </div>
  );
};

const RegisterCard = () => {
  const [pw, setPw] = React.useState('Career2026!');
  const [agree, setAgree] = React.useState(true);
  return (
    <div className="auth-card p-9 w-full max-w-[440px]">
      <div className="flex items-center gap-2.5">
        <ShieldCompass size={40}/>
        <div className="leading-none">
          <div className="font-extrabold text-navy-950 tracking-tight" style={{ fontSize: 16 }}>Career Scope</div>
          <div className="font-tc font-medium mt-1 text-navy-950/55" style={{ fontSize: 10, letterSpacing: '0.18em' }}>職 涯 系 統</div>
        </div>
        <span className="ml-auto inline-flex items-center gap-1 px-2 h-6 rounded-md text-white text-[10.5px] font-mono font-extrabold tracking-[0.18em]" style={{ background: 'linear-gradient(135deg, #10B981, #0EA5E9)' }}>
          <ISparkle size={10}/>SIGN UP
        </span>
      </div>

      <div className="mt-7 mb-1 h-px bg-navy-950/8" />
      <h2 className="font-tc font-extrabold text-navy-950 mt-6" style={{ fontSize: 28, letterSpacing: '-0.02em' }}>建立帳號</h2>
      <p className="font-tc text-navy-950/55 mt-2 text-[13.5px]">加入 Career Scope，開始你的職涯探索 — 完全免費。</p>

      <form className="mt-7 space-y-4" onSubmit={(e) => e.preventDefault()}>
        <div>
          <label className="font-tc font-bold text-navy-950 text-[12.5px] inline-block mb-1.5">暱稱</label>
          <input type="text" className="field" placeholder="職場老鳥 · 公開顯示" defaultValue="JobScout_42" />
        </div>
        <div>
          <label className="font-tc font-bold text-navy-950 text-[12.5px] inline-block mb-1.5">Email 信箱</label>
          <input type="email" className="field" placeholder="name@company.com" defaultValue="alex.chen@gmail.com" />
        </div>
        <div>
          <label className="font-tc font-bold text-navy-950 text-[12.5px] inline-block mb-1.5">密碼</label>
          <div className="relative">
            <input type="text" className="field pr-12 font-mono" value={pw} onChange={(e) => setPw(e.target.value)} />
            <button type="button" className="absolute right-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-md text-navy-950/45 hover:text-career hover:bg-mist inline-flex items-center justify-center">
              <IEye size={16}/>
            </button>
          </div>
          <PasswordStrength pw={pw}/>
        </div>
        <div>
          <label className="font-tc font-bold text-navy-950 text-[12.5px] inline-block mb-1.5">確認密碼</label>
          <input type="password" className="field" defaultValue="••••••••••••" />
        </div>

        {/* terms checkbox */}
        <label className="flex items-start gap-2.5 cursor-pointer text-[12.5px] font-tc text-navy-950/70 leading-relaxed">
          <span onClick={() => setAgree(a => !a)} className={`check mt-0.5 ${agree ? 'on' : ''}`}>
            {agree && <ICheck size={11} stroke={3}/>}
          </span>
          <span>
            我同意 <a className="text-career font-bold hover:underline">服務條款</a> 與 <a className="text-career font-bold hover:underline">隱私政策</a>，並理解我的匿名通報資料將協助其他求職者做出更好的選擇。
          </span>
        </label>

        <button type="submit" className="btn-primary" disabled={!agree}>
          建立帳號 <IArrow size={15}/>
        </button>

        {/* perks */}
        <div className="grid grid-cols-3 gap-2 pt-1">
          {[
            { i: <IShieldCheck size={13}/>, l: '匿名保護' },
            { i: <ISparkle size={13}/>, l: '進階數據' },
            { i: <ICheck size={13}/>, l: '完全免費' },
          ].map(p => (
            <div key={p.l} className="rounded-lg bg-mist/60 border border-cool/80 p-2 text-center">
              <div className="text-career inline-flex items-center justify-center mx-auto">{p.i}</div>
              <div className="font-tc text-[11px] text-navy-950/70 mt-0.5 font-semibold">{p.l}</div>
            </div>
          ))}
        </div>

        {/* divider */}
        <div className="flex items-center gap-3 pt-1">
          <span className="flex-1 h-px bg-navy-950/8"/>
          <span className="font-mono text-[10.5px] tracking-[0.22em] text-navy-950/40">OR</span>
          <span className="flex-1 h-px bg-navy-950/8"/>
        </div>

        <button type="button" className="btn-oauth">
          <IGoogle size={16}/> 使用 Google 帳號註冊
        </button>
      </form>

      <div className="mt-7 pt-6 border-t border-navy-950/8 text-center text-[13px] font-tc text-navy-950/60">
        已有帳號？ <a href="#login" className="text-career font-bold hover:underline">登入 →</a>
      </div>
    </div>
  );
};

// ─── PAGE LAYOUT ────────────────────────────────────────────
const AuthSection = ({ variant, badge, Card, screenLabel }) => (
  <section className="relative" data-screen-label={screenLabel}>
    {/* version label strip */}
    <div className="max-w-[1320px] mx-auto px-8 pt-12 pb-3 flex items-center gap-4">
      <span className="font-mono text-[11px] tracking-[0.22em] text-career">{badge.en}</span>
      <h3 className="font-tc font-extrabold text-navy-950" style={{ fontSize: 22, letterSpacing: '-0.01em' }}>{badge.tc}</h3>
      <span className="font-mono text-[11px] tracking-[0.18em] text-navy-950/35">/ {variant}</span>
      <span className="flex-1 h-px bg-navy-950/8"/>
      <a href="Career Scope Landing.html" className="text-[13px] font-tc text-navy-950/55 hover:text-career inline-flex items-center gap-1">
        <IArrow size={12} className="rotate-180"/> 回首頁
      </a>
    </div>

    {/* split card */}
    <div className="max-w-[1320px] mx-auto px-8">
      <div className="grid grid-cols-12 rounded-3xl overflow-hidden border border-cool/80 bg-white"
           style={{ boxShadow: '0 40px 100px -40px rgba(3,40,107,0.30)', minHeight: 760 }}>
        <div className="col-span-7 relative">
          <BrandPanel />
        </div>
        <div className="col-span-5 relative bg-gradient-to-br from-white to-mist/40 flex items-center justify-center p-10 dot-grid">
          <Card />
        </div>
      </div>
    </div>
  </section>
);

// Error state preview (login card with red field)
const LoginCardError = () => <LoginCard showError={true} />;

// ─── ERROR + SUCCESS STATE STRIP ────────────────────────────
const FormStates = () => (
  <section className="relative max-w-[1320px] mx-auto px-8 mt-16" data-screen-label="03 Form States">
    <div className="mb-6">
      <div className="font-mono text-[11px] tracking-[0.22em] text-career">FORM STATES · 表單狀態</div>
      <h2 className="font-tc font-extrabold text-navy-950 mt-1.5" style={{ fontSize: 26, letterSpacing: '-0.02em' }}>
        錯誤、載入、成功 — 三種狀態
      </h2>
    </div>
    <div className="grid grid-cols-3 gap-6">
      {/* ERROR */}
      <div className="rounded-2xl border border-rose-200 bg-white p-7">
        <div className="inline-flex items-center gap-1.5 px-2 h-6 rounded-md bg-rose-50 text-rose-700 text-[10.5px] font-mono font-extrabold tracking-wider">
          <IAlertCircle size={11}/>ERROR STATE
        </div>
        <h4 className="font-tc font-extrabold text-navy-950 mt-3 text-[15px]">登入失敗</h4>
        <div className="mt-4 space-y-3">
          <input className="field" defaultValue="alex.chen@gmail.com"/>
          <div>
            <input className="field error" defaultValue="••••••••"/>
            <div className="mt-2 flex items-center gap-1.5 text-rose-600 text-[12px] font-tc">
              <IAlertCircle size={12}/>帳號或密碼錯誤，請重試
            </div>
          </div>
          <button className="btn-primary" disabled style={{ opacity: 0.7 }}>立即登入 <IArrow size={14}/></button>
          <div className="text-[11.5px] font-tc text-rose-600 inline-flex items-center gap-1">
            連續錯誤 2 次 · 還有 3 次嘗試機會
          </div>
        </div>
      </div>

      {/* LOADING */}
      <div className="rounded-2xl border border-cool/80 bg-white p-7">
        <div className="inline-flex items-center gap-1.5 px-2 h-6 rounded-md bg-amber-50 text-amber-700 text-[10.5px] font-mono font-extrabold tracking-wider">
          <IClock size={11}/>LOADING STATE
        </div>
        <h4 className="font-tc font-extrabold text-navy-950 mt-3 text-[15px]">驗證中</h4>
        <div className="mt-4 space-y-3">
          <input className="field" defaultValue="alex.chen@gmail.com" disabled style={{ opacity: 0.6 }}/>
          <input className="field" defaultValue="••••••••" disabled style={{ opacity: 0.6 }}/>
          <button className="btn-primary inline-flex items-center justify-center gap-2" disabled style={{ opacity: 0.85 }}>
            <svg width="16" height="16" viewBox="0 0 50 50">
              <circle cx="25" cy="25" r="20" fill="none" stroke="rgba(255,255,255,0.3)" strokeWidth="4"/>
              <circle cx="25" cy="25" r="20" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round"
                      strokeDasharray="80 50" transform="rotate(-90 25 25)">
                <animateTransform attributeName="transform" type="rotate" from="0 25 25" to="360 25 25" dur="1.2s" repeatCount="indefinite"/>
              </circle>
            </svg>
            驗證中 · 安全握手
          </button>
          <div className="text-[11.5px] font-tc text-navy-950/55 inline-flex items-center gap-1.5">
            <IShieldCheck size={11} className="text-emerald-500"/>TLS 1.3 安全通道
          </div>
        </div>
      </div>

      {/* SUCCESS */}
      <div className="rounded-2xl border border-emerald-200 bg-white p-7">
        <div className="inline-flex items-center gap-1.5 px-2 h-6 rounded-md bg-emerald-50 text-emerald-700 text-[10.5px] font-mono font-extrabold tracking-wider">
          <ICheck size={11}/>SUCCESS STATE
        </div>
        <h4 className="font-tc font-extrabold text-navy-950 mt-3 text-[15px]">登入成功</h4>
        <div className="mt-4 flex flex-col items-center text-center py-3">
          <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 inline-flex items-center justify-center">
            <ICheck size={28} stroke={3}/>
          </div>
          <div className="font-tc font-extrabold text-navy-950 text-[17px] mt-3">歡迎回來，Alex</div>
          <div className="font-tc text-navy-950/55 text-[12px] mt-1">3 秒後導向職涯儀表板…</div>
          <div className="mt-3 w-full bar"><span style={{ width: '78%', background: 'linear-gradient(90deg, #10B981, #0EA5E9)' }}/></div>
          <a href="Career Scope Landing.html" className="mt-4 text-career text-[12.5px] font-tc font-bold hover:underline">立即前往 →</a>
        </div>
      </div>
    </div>
  </section>
);

const Page = () => (
  <main>
    <AuthSection variant="01" badge={{ en: 'AUTH · 01 / LOG IN', tc: '登入頁' }} Card={LoginCard}    screenLabel="01 Login"/>
    <AuthSection variant="02" badge={{ en: 'AUTH · 02 / SIGN UP', tc: '註冊頁' }} Card={RegisterCard} screenLabel="02 Register"/>
    <FormStates />
  </main>
);

Object.assign(window, { Page, LoginCard, RegisterCard, BrandPanel, AuthSection });
