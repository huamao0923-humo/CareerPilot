// Latest News app entry

const TWEAK_DEFAULTS = /*EDITMODE-BEGIN*/{
  "activeTab": "all",
  "showMobile": true
}/*EDITMODE-END*/;

function App() {
  const [t, setTweak] = useTweaks(TWEAK_DEFAULTS);

  return (
    <div>
      <Navbar />
      <Ticker />
      <Hero />
      <FilterTabs active={t.activeTab} onTab={(v) => setTweak('activeTab', v)} />
      <NewsBody activeTab={t.activeTab} />
      {t.showMobile && <MobilePreview />}

      <TweaksPanel title="Tweaks · 最新情報">
        <TweakSection label="Filter" />
        <TweakRadio label="Active tab" value={t.activeTab}
                    options={['all','interview','workplace']}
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
