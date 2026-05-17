// Salary Insights app entry

const TWEAK_DEFAULTS = /*EDITMODE-BEGIN*/{
  "selectedCounty": "tpe",
  "tableIndustry": "半導體",
  "showMobile": true
}/*EDITMODE-END*/;

function App() {
  const [t, setTweak] = useTweaks(TWEAK_DEFAULTS);

  return (
    <div>
      <Navbar />
      <Hero />
      <KPI />
      <TaiwanHeatmap selectedId={t.selectedCounty} onSelect={(v) => setTweak('selectedCounty', v)} />
      <IndustryRanking />
      <Scatter />
      <TopCompaniesTable industry={t.tableIndustry} onIndustry={(v) => setTweak('tableIndustry', v)} />
      {t.showMobile && <MobilePreview />}

      <TweaksPanel title="Tweaks · 數據透視">
        <TweakSection label="Map" />
        <TweakSelect label="Selected county" value={t.selectedCounty}
                     options={['tpe','ntc','tyc','hsc','tch','tnn','khh','ila','hua']}
                     onChange={(v) => setTweak('selectedCounty', v)} />
        <TweakSection label="Table" />
        <TweakRadio label="Industry" value={t.tableIndustry}
                    options={['半導體','軟體 / 網路']}
                    onChange={(v) => setTweak('tableIndustry', v)} />
        <TweakSection label="Sections" />
        <TweakToggle label="Show mobile preview" value={t.showMobile}
                     onChange={(v) => setTweak('showMobile', v)} />
      </TweaksPanel>
    </div>
  );
}

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<App />);
