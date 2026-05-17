// Company Detail app entry

const TWEAK_DEFAULTS = /*EDITMODE-BEGIN*/{
  "activeTab": "overview",
  "showMobile": true,
  "showCompare": "vs. 半導體業 平均"
}/*EDITMODE-END*/;

function App() {
  const [t, setTweak] = useTweaks(TWEAK_DEFAULTS);

  return (
    <div>
      <Navbar />
      <CompanyHeader c={{
        name: '台積電',
        en: 'Taiwan Semiconductor Manufacturing Co., Ltd.',
        initials: 'TSMC',
        industry: '半導體 · 晶圓代工',
        founded: '1987',
        employees: '50,000+ 人',
        location: '新竹科學園區',
        website: 'tsmc.com',
        rating: 4.8,
        reviews: 1284,
        openings: 386,
      }}/>
      <TabNav active={t.activeTab} onTab={(v) => setTweak('activeTab', v)} />
      <OverviewBody />
      {t.showMobile && <MobilePreview />}

      <TweaksPanel title="Tweaks · 公司詳情">
        <TweakSection label="Tabs" />
        <TweakSelect label="Active tab" value={t.activeTab}
                     options={['overview','salary','interview','reviews','jobs']}
                     onChange={(v) => setTweak('activeTab', v)} />
        <TweakSection label="Sections" />
        <TweakToggle label="Show mobile preview" value={t.showMobile}
                     onChange={(v) => setTweak('showMobile', v)} />
      </TweaksPanel>
    </div>
  );
}

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<App />);
