// Companies page app entry

const TWEAK_DEFAULTS = /*EDITMODE-BEGIN*/{
  "activeIndustry": "全部",
  "showMobile": true,
  "showSidebar": true
}/*EDITMODE-END*/;

function App() {
  const [t, setTweak] = useTweaks(TWEAK_DEFAULTS);

  return (
    <div>
      <Navbar />
      <PageHero activeIndustry={t.activeIndustry} onIndustry={(v) => setTweak('activeIndustry', v)} />
      <CompaniesBody activeIndustry={t.activeIndustry} />
      {t.showMobile && <MobilePreview />}

      <TweaksPanel title="Tweaks · 公司檢索">
        <TweakSection label="Hero" />
        <TweakSelect label="Industry" value={t.activeIndustry}
                     options={['全部','科技','金融','製造','醫療','媒體','零售','物流','生技']}
                     onChange={(v) => setTweak('activeIndustry', v)} />
        <TweakSection label="Sections" />
        <TweakToggle label="Show mobile preview" value={t.showMobile}
                     onChange={(v) => setTweak('showMobile', v)} />
      </TweaksPanel>
    </div>
  );
}

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<App />);
