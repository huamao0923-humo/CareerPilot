// Profile app entry

const TWEAK_DEFAULTS = /*EDITMODE-BEGIN*/{
  "showMobile": true
}/*EDITMODE-END*/;

function App() {
  const [t, setTweak] = useTweaks(TWEAK_DEFAULTS);
  return (
    <div>
      <Navbar />
      <Body />
      {t.showMobile && <MobilePreview />}

      <TweaksPanel title="Tweaks · 個人檔案">
        <TweakSection label="Sections" />
        <TweakToggle label="Show mobile preview" value={t.showMobile}
                     onChange={(v) => setTweak('showMobile', v)} />
      </TweaksPanel>
    </div>
  );
}

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<App />);
