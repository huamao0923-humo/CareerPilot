// Auth app entry

const TWEAK_DEFAULTS = /*EDITMODE-BEGIN*/{
  "showStates": true,
  "showMobile": true
}/*EDITMODE-END*/;

function App() {
  const [t, setTweak] = useTweaks(TWEAK_DEFAULTS);

  return (
    <div className="pb-12">
      <Page />
      {t.showMobile && <MobilePreview />}

      <TweaksPanel title="Tweaks · 登入註冊">
        <TweakSection label="Sections" />
        <TweakToggle label="Show mobile preview" value={t.showMobile}
                     onChange={(v) => setTweak('showMobile', v)} />
      </TweaksPanel>
    </div>
  );
}

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<App />);
