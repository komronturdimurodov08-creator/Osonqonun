/* App — navigatsiya (hash), sozlamalarni qo'llash, portal karkasi: yon menyu, yuqori panel, breadcrumb, footer, pastki 4 tugma */

const ROUTES = ["kirish", "home", "tayyor", "make", "savol", "learn", "lessons", "recap", "profile"];
const TAB_OF = { home: "home", tayyor: "tayyor", roadmap: "home", make: "make", savol: "make", learn: "learn", lessons: "learn", recap: "learn", profile: "profile" };
const CRUMB = { tayyor: "Tayyorgarlik", make: "Multfilm yasash", savol: "Anonim savol", learn: "Darslar va kazuslar", lessons: "Video darslar", recap: "Takrorlash", roadmap: "Huquqlar yo'l xaritasi", profile: "Profil" };

function NavIcon({ name }) {
  const d = {
    home: "M3 11 12 3l9 8v10h-6v-6H9v6H3z",
    tayyor: "M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2zm-1.2 14.6-4.3-4.3 1.6-1.6 2.7 2.7 5.6-5.6 1.6 1.6z",
    make: "M4 5h12a2 2 0 0 1 2 2v1.5l3-2v11l-3-2V17a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2zm4 3v8l6-4z",
    learn: "M12 3 1 9l11 6 9-4.9V17h2V9zM5 13.2V17l7 4 7-4v-3.8L12 17z",
    lessons: "M4 4h16v12H4zm6 3v6l5-3zM8 19h8v2H8z",
    roadmap: "M9 3 3 5v16l6-2 6 2 6-2V3l-6 2zm1 2.2 4 1.3v12.3l-4-1.3z",
    savol: "M12 2a10 10 0 0 0-8.7 15l-1.3 5 5-1.3A10 10 0 1 0 12 2zm.1 15.5a1.3 1.3 0 1 1 0-2.6 1.3 1.3 0 0 1 0 2.6zm1.4-5.3c-.6.4-.8.7-.8 1.3v.4h-2.2v-.5c0-1.3.5-2 1.5-2.6.8-.5 1.1-.8 1.1-1.4 0-.7-.6-1.1-1.3-1.1-.8 0-1.4.5-1.5 1.3H8.1c.1-2 1.7-3.3 3.9-3.3 2.2 0 3.6 1.2 3.6 3 0 1.3-.7 2.1-2.1 2.9z",
    profile: "M12 12a5 5 0 1 0 0-10 5 5 0 0 0 0 10zm0 2c-5 0-9 2.5-9 5.5V22h18v-2.5C21 16.5 17 14 12 14z"
  }[name];
  return <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d={d} fill="currentColor" /></svg>;
}

function App() {
  const read = () => { const h = (location.hash || "").replace("#", ""); return h === "" ? "kirish" : ROUTES.includes(h) ? h : "home"; };
  const [route, setRoute] = useState(read);
  const store = useStore();
  const steps = useRef(0);
  useEffect(() => {
    const f = () => { steps.current += 1; setRoute(read()); window.scrollTo(0, 0); };
    window.addEventListener("hashchange", f);
    return () => window.removeEventListener("hashchange", f);
  }, []);
  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("big-font", !!store.settings.bigFont);
    root.classList.toggle("hc", !!store.settings.contrast);
    Translit.setMode(store.settings.alphabet, document.body);
  }, [store.settings.bigFont, store.settings.contrast, store.settings.alphabet]);

  // Kunduzgi / tungi rejim (tanlanmagan bo'lsa — tizim sozlamasi)
  const sysDark = () => { try { return window.matchMedia("(prefers-color-scheme: dark)").matches; } catch (e) { return false; } };
  const theme = store.settings.theme || (sysDark() ? "dark" : "light");
  useEffect(() => { document.documentElement.dataset.theme = theme; }, [theme]);
  const setSetting = (k, v) => Store.set((s) => ({ ...s, settings: { ...s.settings, [k]: v } }));

  const go = (r, mode) => {
    const target = mode === "savol" ? "savol" : r;
    if (location.hash.replace("#", "") === target) { setRoute(target); window.scrollTo(0, 0); }
    else location.hash = target;
  };
  const back = () => {
    if (steps.current > 0) { steps.current -= 2; history.back(); }
    else go(route === "recap" || route === "lessons" ? "learn" : "home");
  };
  const tab = TAB_OF[route];
  const nav = [["home", "Bosh sahifa", "Bosh"], ["tayyor", "Tayyorgarlik", "Tayyorlik"], ["make", "Multfilm yasash", "Yasash"], ["learn", "Darslar va kazuslar", "Darslar"], ["profile", "Profil", "Profil"]];
  const side = [["home", "Bosh sahifa"], ["tayyor", "Tayyorgarlik"], ["make", "Multfilm yasash"], ["learn", "Darslar va kazuslar"], ["lessons", "Video darslar"], ["savol", "Anonim savol"], ["profile", "Profil"]];
  const cyr = store.settings.alphabet === "cyr";

  if (route === "kirish") return <Landing go={go} theme={theme} setTheme={(v) => setSetting("theme", v)} />;

  return (
    <div className="app">
      <LawBackground />
      <aside className="sidebar" aria-label="Bo'limlar">
        <a className="logo" href="#home" aria-label="TayyorMi? bosh sahifa"><LogoMark /><span className="notr">Tayyor<b>Mi?</b></span></a>
        <p className="side-label">Xizmatlar</p>
        <nav className="side-nav">
          {side.map(([k, label]) => (
            <a key={k} href={"#" + k} className={cx(route === k && "on")} aria-current={route === k ? "page" : undefined}><NavIcon name={k} /><span>{label}</span></a>
          ))}
        </nav>
        <div className="side-help">
          <b>Yordam kerakmi?</b>
          <span>Savolingizni anonim yozing — javob multfilm bo'lib keladi.</span>
          <a href="#savol">Savol berish</a>
        </div>
      </aside>

      <div className="content">
        <header className="topbar">
          <a className="mob-logo" href="#home" aria-label="TayyorMi? bosh sahifa"><LogoMark size={38} /><span className="notr">Tayyor<b>Mi?</b></span></a>
          <div className="portal-title">Kursantlar uchun nazoratga tayyorgarlik<br />va huquqiy video-ta'lim platformasi</div>
          <div className="top-actions">
            <button className="round-act" onClick={() => setSetting("alphabet", cyr ? "lat" : "cyr")} aria-label="Alifboni almashtirish" title="Alifboni almashtirish">
              <i className="ra-ico notr" aria-hidden="true">{cyr ? "Кир" : "Lot"}</i>
              <span className="ra-txt"><b>Alifbo</b><small className="notr">{cyr ? "Кирилл → Lotin" : "Lotin → Кирилл"}</small></span>
            </button>
            <button className={cx("round-act", store.settings.bigFont && "on")} onClick={() => setSetting("bigFont", !store.settings.bigFont)} aria-pressed={!!store.settings.bigFont}>
              <i className="ra-ico" aria-hidden="true">A+</i>
              <span className="ra-txt"><b>Shrift</b><small>Kattaroq matn</small></span>
            </button>
            <div className="theme-switch" role="group" aria-label="Rejim">
              <button className={cx("theme-btn", theme === "dark" && "on")} onClick={() => setSetting("theme", "dark")} aria-pressed={theme === "dark"} aria-label="Tungi rejim" title="Tungi rejim">
                <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" /></svg>
              </button>
              <button className={cx("theme-btn", theme === "light" && "on")} onClick={() => setSetting("theme", "light")} aria-pressed={theme === "light"} aria-label="Kunduzgi rejim" title="Kunduzgi rejim">
                <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><circle cx="12" cy="12" r="4.5" fill="none" stroke="currentColor" strokeWidth="2" /><path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M4.9 19.1l1.8-1.8M17.3 6.7l1.8-1.8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
              </button>
            </div>
            <a className="glow-btn" href="#make"><i aria-hidden="true"><svg viewBox="0 0 24 24" width="20" height="20"><path d="M8 5v14l11-7z" fill="currentColor" /></svg></i>Multfilm yasash</a>
          </div>
        </header>

        <main className="main">
          {route !== "home" && (
            <div className="page-nav">
              <button className="back-btn" onClick={back}>
                <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M15 5 8 12l7 7" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" /></svg>Orqaga
              </button>
              <nav className="crumbs" aria-label="Siz shu yerdasiz">
                <a href="#home">Bosh sahifa</a><span aria-hidden="true">/</span>
                {(route === "recap" || route === "lessons") && <><a href="#learn">Darslar va kazuslar</a><span aria-hidden="true">/</span></>}
                <span aria-current="page">{CRUMB[route]}</span>
              </nav>
            </div>
          )}
          {route === "home" && <HomePage go={go} />}
          {route === "tayyor" && <TayyorPage go={go} />}
          {tab === "make" && <MakePage initialMode={route === "savol" ? "savol" : undefined} />}
          {tab === "learn" && <LearnPage sub={route} go={go} />}
          {route === "profile" && <ProfilePage />}
        </main>

        <footer className="site-foot">
          <div className="foot-grid">
            <div>
              <div className="foot-logo notr">Tayyor<b>Mi?</b></div>
              <p>Kursantlar uchun nazoratga tayyorgarlik platformasi: test, kazus, prognoz va xatolar daftari. Video darslar «OsonQonun» moduli asosida. Ta'lim hakatoni.</p>
            </div>
            <div>
              <h3>Bo'limlar</h3>
              <a href="#kirish">Kirish sahifasi</a><a href="#tayyor">Tayyorgarlik</a><a href="#make">Multfilm yasash</a><a href="#learn">Darslar va kazuslar</a>
            </div>
            <div>
              <h3>Manbalar</h3>
              <a href="https://lex.uz" target="_blank" rel="noopener">lex.uz — qonun hujjatlari bazasi</a>
              <p className="foot-note">Videolar ta'limiy maqsadda tayyorlangan va yuridik maslahat hisoblanmaydi. Bu platforma davlat organining rasmiy sayti emas.</p>
            </div>
          </div>
        </footer>
      </div>

      <nav className="bottom-nav" aria-label="Asosiy menyu">
        {nav.map(([k, label, short]) => (
          <a key={k} href={"#" + k} className={cx(tab === k && "on")} aria-current={tab === k ? "page" : undefined} aria-label={label}>
            <span className="ni"><NavIcon name={k} /></span><span>{short}</span>
          </a>
        ))}
      </nav>
    </div>
  );
}

ReactDOM.createRoot(document.getElementById("root")).render(<App />);
