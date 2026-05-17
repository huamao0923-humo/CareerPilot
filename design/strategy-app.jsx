// Strategy app entry

const TWEAK_DEFAULTS = /*EDITMODE-BEGIN*/{
  "activeRole": "軟體工程師",
  "showMobile": true
}/*EDITMODE-END*/;

function App() {
  const [t, setTweak] = useTweaks(TWEAK_DEFAULTS);

  return (
    <div>
      <Navbar />
      <Hero />
      <OfferMatrix />
      <PathNavigator activeRole={t.activeRole} onRole={(v) => setTweak('activeRole', v)} />
      <AICoach />
      <StrategyTips />
      {t.showMobile && <MobilePreview />}

      <TweaksPanel title="Tweaks · 戰情室">
        <TweakSection label="Path Navigator" />
        <TweakRadio label="Starting role" value={t.activeRole}
                    options={['軟體工程師','行銷專員']}
                    onChange={(v) => setTweak('activeRole', v)} />
        <TweakSection label="Sections" />
        <TweakToggle label="Show mobile preview" value={t.showMobile}
                     onChange={(v) => setTweak('showMobile', v)} />
      </TweaksPanel>
    </div>
  );
}

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<App />);
