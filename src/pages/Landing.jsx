/* Kirish sahifasi: ilovaga kirishdan oldingi bosh ekran (katta sarlavha, bitta asosiy tugma) */

function Laurel({ flip }) {
  return (
    <svg className="lp-laurel" viewBox="0 0 24 48" width="16" height="34" aria-hidden="true" style={flip ? { transform: "scaleX(-1)" } : null}>
      <g fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
        <path d="M14 46C6 38 5 22 12 4" />
        <path d="M12.6 10c-3-.5-5-2.6-5.4-5.4 2.8.4 4.9 2.4 5.4 5.4zM11.2 17c-3.2-.2-5.6-2-6.4-4.8 3 .1 5.4 2 6.4 4.8zM10.4 24.4c-3.2.2-5.8-1.4-7-4.1 3-.3 5.6 1.3 7 4.1zM10.6 31.8c-3 .7-5.9-.6-7.4-3.1 3-.7 5.8.6 7.4 3.1zM12 38.8c-2.8 1.1-5.9.2-7.7-2.1 2.9-1 5.9-.2 7.7 2.1z" fill="currentColor" stroke="none" />
      </g>
    </svg>
  );
}

function FaceAvatar({ id }) {
  return (
    <span className="lp-av" title={charName(id)}>
      <Character id={id} emotion="happy" playing={false} />
    </span>
  );
}

const LP_FEATS = [
  ["tayyor", "Prognoz va kunlik reja", "Nazoratgacha necha kun qolgani, kutilayotgan natija va bugun nima qilish kerakligi.", "M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2zm-1.2 14.6-4.3-4.3 1.6-1.6 2.7 2.7 5.6-5.6 1.6 1.6z"],
  ["lessons", "Multfilm-darslar", "Murakkab modda Aqlvoy va Afandi ishtirokidagi qisqa videoda tushuntiriladi.", "M4 4h16v12H4zm6 3v6l5-3zM8 19h8v2H8z"],
  ["learn", "Kazuslar", "Voqea videoda ko'rsatiladi, siz yechim berasiz, so'ng 5 bosqichli to'g'ri yechim chiqadi.", "M12 3 1 9l11 6 9-4.9V17h2V9zM5 13.2V17l7 4 7-4v-3.8L12 17z"],
  ["tayyor", "Sinov nazorati", "Haqiqiy nazorat formatida: vaqt cheklovi, to'liq ekran va natijalar tahlili.", "M15 1H9v2h6zm-4 13h2V8h-2zm8-6.6 1.4-1.4c-.4-.5-.9-1-1.4-1.4L17.6 6A9 9 0 1 0 21 13a9 9 0 0 0-2-5.6zM12 20a7 7 0 1 1 0-14 7 7 0 0 1 0 14z"]
];

function Landing({ go, theme, setTheme }) {
  const scrollFeat = () => { const el = document.getElementById("lp-feat"); if (el) el.scrollIntoView({ behavior: "smooth" }); };
  return (
    <div className="lp">
      <header className="lp-nav">
        <a className="lp-logo" href="#kirish" aria-label="TayyorMi? kirish sahifasi"><LogoMark size={40} /><span className="notr">Tayyor<b>Mi?</b></span></a>
        <nav className="lp-links" aria-label="Asosiy bo'limlar">
          <button onClick={scrollFeat}>Imkoniyatlar</button>
          <button onClick={() => go("lessons")}>Video darslar</button>
          <button onClick={() => go("learn")}>Kazuslar</button>
          <button onClick={() => go("tayyor")}>Sinov nazorati</button>
        </nav>
        <div className="lp-right">
          <button className="lp-moon" aria-label={theme === "dark" ? "Kunduzgi rejim" : "Tungi rejim"} onClick={() => setTheme(theme === "dark" ? "light" : "dark")}>
            {theme === "dark"
              ? <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><circle cx="12" cy="12" r="4.5" fill="currentColor" /><g stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></g></svg>
              : <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M20.5 14.6A8.5 8.5 0 0 1 9.4 3.5 8.5 8.5 0 1 0 20.5 14.6z" fill="currentColor" /></svg>}
          </button>
          <button className="lp-btn lp-ghost" onClick={() => go("home")}>Kirish</button>
          <button className="lp-btn lp-main" onClick={() => go("tayyor")}>Boshlash</button>
        </div>
      </header>

      <main className="lp-hero">
        <div className="lp-badge">
          <Laurel />
          <span><b>Ta'lim hakatoni</b> · IIV, FVV, Bojxona, Prokuratura, Milliy gvardiya kursantlari uchun</span>
          <Laurel flip />
        </div>
        <h1 className="lp-title">
          <span>Tezroq o'rgan<i className="d1">.</i></span>
          <span>Nazoratga tayyor bo'l<i className="d2">.</i></span>
        </h1>
        <p className="lp-sub">Test, kazus va multfilm-darslar bilan oraliq nazoratga tizimli tayyorlaning. Sun'iy intellekt zaif mavzularingizni oldindan ko'rsatadi.</p>
        <button className="lp-cta" onClick={() => go("tayyor")}>
          Tayyorgarlikni boshlash
          <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M5 12h13M13 6l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </button>
        <div className="lp-people">
          <div className="lp-avs">{["aqlvoy", "afandi", "talabaqiz", "inspektor", "xodima", "bola"].map((id) => <FaceAvatar key={id} id={id} />)}</div>
          <p><b>Aqlvoy va Afandi</b> har bir mavzuni multfilmda tushuntiradi</p>
        </div>
      </main>

      <section className="lp-feat" id="lp-feat" aria-label="Imkoniyatlar">
        {LP_FEATS.map(([to, t, d, ic], i) => (
          <button key={i} className="lp-card" onClick={() => go(to)}>
            <span className={"lp-ic c" + i}><svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d={ic} fill="currentColor" /></svg></span>
            <b>{t}</b>
            <span>{d}</span>
          </button>
        ))}
      </section>
      <footer className="lp-foot">TayyorMi? · video darslar «OsonQonun» moduli asosida · Bojxona instituti</footer>
    </div>
  );
}
