// App root — composes the page + Tweaks panel.

const TWEAK_DEFAULTS = /*EDITMODE-BEGIN*/{
  "heroLine": "職涯方向",
  "palette": "navy",
  "showMobile": true,
  "density": "regular",
  "logoSize": 36,
  "hideTrending": false
}/*EDITMODE-END*/;

const PALETTES = {
  navy:   { bg: '#03286B', accent: '#0034AF', light: '#2DB4FF' },
  midnight: { bg: '#0B1437', accent: '#3D5AFE', light: '#76C7FF' },
  teal:   { bg: '#0A3D4A', accent: '#0E7C86', light: '#34D5C6' },
};

function App() {
  const [t, setTweak] = useTweaks(TWEAK_DEFAULTS);
  // Apply palette by setting CSS custom properties on root
  React.useEffect(() => {
    const p = PALETTES[t.palette] || PALETTES.navy;
    const root = document.documentElement;
    root.style.setProperty('--cs-bg', p.bg);
    root.style.setProperty('--cs-accent', p.accent);
    root.style.setProperty('--cs-light', p.light);
  }, [t.palette]);

  return (
    <div>
      <Navbar />
      <Hero headline={{ gradient: t.heroLine }} />
      <PersonaCards />
      <QuickStart />
      <CompanySpotlight />
      <CuratedCollections />
      {!t.hideTrending && <TrendingTags />}
      <BottomCTA />
      <Footer />
      {t.showMobile && <MobilePreview />}

      <TweaksPanel title="Tweaks · Career Scope">
        <TweakSection label="Hero" />
        <TweakText label="Gradient line" value={t.heroLine}
                   onChange={(v) => setTweak('heroLine', v)} />
        <TweakSection label="Palette" />
        <TweakRadio label="Theme" value={t.palette}
                    options={['navy', 'midnight', 'teal']}
                    onChange={(v) => setTweak('palette', v)} />
        <TweakSection label="Sections" />
        <TweakToggle label="Show mobile preview" value={t.showMobile}
                     onChange={(v) => setTweak('showMobile', v)} />
        <TweakToggle label="Hide trending tags" value={t.hideTrending}
                     onChange={(v) => setTweak('hideTrending', v)} />
      </TweaksPanel>
    </div>
  );
}

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<App />);
