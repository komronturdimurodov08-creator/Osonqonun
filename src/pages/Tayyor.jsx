/* TayyorMi? sahifasi: prognoz va kunlik reja, mavzular xaritasi, xatolar daftari, sinov nazorati, o'qituvchi paneli */

const COLOR_LABEL = { green: "O'zlashtirilgan", yellow: "Takrorlash kerak", red: "Zaif", grey: "Boshlanmagan" };

function openLesson(go, topicId) {
  const i = LESSONS.findIndex((l) => l.id === topicId);
  try { sessionStorage.setItem("oq-lesson", String(Math.max(0, i))); } catch (e) { /* ixtiyoriy */ }
  go("lessons");
}

function useExam(store) {
  const exams = store.exams || [];
  const exam = exams.find((e) => e.id === store.examId) || exams[0];
  const upto = exam ? (store.uptoSel && store.uptoSel[exam.id]) || exam.upto : 1;
  return { exams, exam, upto, topicIds: Tayyor.topicsUpTo(upto) };
}

/* ---------- Bitta-bitta savol: mashq va xatolar daftari uchun ---------- */
function Practice({ questions, mode, title, onClose }) {
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState(null);
  const [right, setRight] = useState(0);
  const q = questions[i];
  if (!q) {
    return (
      <section className="panel tm-practice">
        <div className="panel-head"><h3>{title}</h3></div>
        <p className="overall">Natija: {right} / {questions.length}</p>
        <p className="muted sm">{mode === "review" ? "To'g'ri javob berilgan savollar keyingi bosqichga o'tdi (3 yoki 7 kundan keyin yana chiqadi)." : "Javoblar mavzular xaritasi va prognozga qo'shildi."}</p>
        <button className="btn" onClick={onClose}>Rejaga qaytish</button>
      </section>
    );
  }
  const order = shuffled(q.options, i + 3 + q.id.length);
  const choose = (oi) => {
    if (picked !== null) return;
    setPicked(oi);
    const ok = oi === q.answer;
    if (ok) setRight((r) => r + 1);
    Tayyor.record(q.id, ok, mode);
  };
  const t = topicById(q.topic);
  return (
    <section className="panel tm-practice" aria-live="polite">
      <div className="panel-head">
        <h3>{title}</h3>
        <span className="muted sm">{i + 1} / {questions.length}</span>
      </div>
      <div className="quiz-progress" aria-hidden="true"><div className="meter"><i style={{ width: (i / questions.length) * 100 + "%" }} /></div></div>
      <p className="tm-topic sm muted">{t ? t.n + "-mavzu · " + t.title : ""}</p>
      <div className="quiz-q">
        <p className="q">{q.q}</p>
        <div className="opts">
          {order.map((oi) => (
            <button key={oi} disabled={picked !== null} onClick={() => choose(oi)}
              className={cx("opt", picked !== null && oi === q.answer && "right", picked === oi && oi !== q.answer && "wrong")}>{q.options[oi]}</button>
          ))}
        </div>
        {picked !== null && (
          <div className={cx("explain", picked === q.answer ? "good" : "bad")}>
            <span>{picked === q.answer ? "To'g'ri. " : "Noto'g'ri. Savol xatolar daftariga yozildi — ertaga yana chiqadi. "}{q.why}</span>
          </div>
        )}
      </div>
      <div className="row gap wrap tm-actions">
        <button className="btn" disabled={picked === null} onClick={() => { setI(i + 1); setPicked(null); }}>{i + 1 < questions.length ? "Keyingi savol" : "Yakunlash"}</button>
        <button className="btn ghost" onClick={onClose}>To'xtatish</button>
      </div>
    </section>
  );
}

/* ---------- Prognoz kartasi ---------- */
function ForecastCard({ store, exam, f }) {
  const days = Tayyor.daysLeft(exam);
  const th = store.threshold || 70;
  const ok = f && f.low >= th && !f.weak.length;
  let msg;
  if (days < 0) msg = exam.name + " " + fmtDate(exam.date) + " da o'tgan. O'qituvchi keyingi nazorat sanasini kiritadi.";
  else if (!f) msg = "Mavzular tanlanmagan.";
  else {
    const when = days === 0 ? "Nazorat bugun." : days + " kun qoldi.";
    msg = when + " Hozirgi tempda kutilayotgan natija " + f.low + "–" + f.high + "%.";
    if (f.weak.length) msg += " " + f.weak.length + " ta zaif mavzuni yopsangiz, " + f.ifClosed + "% dan oshadi.";
    else msg += " Barcha mavzular o'zlashtirilgan — sinov nazorati bilan mustahkamlang.";
  }
  return (
    <section className={cx("panel", "tm-forecast", ok && "is-ready")}>
      <div className="tm-fc-top">
        <div className="ring" style={{ "--p": f ? f.est : 0 }}><span className="ready-pct">{f ? f.est + "%" : "–"}</span></div>
        <div>
          <span className="eyebrow">Prognoz · {exam.name}</span>
          <p className="tm-fc-msg">«{msg}»</p>
          <p className="muted sm">Nazorat sanasi: {fmtDate(exam.date)} · o'tish chegarasi {th}%</p>
        </div>
        <div className="tm-days" aria-label={"Nazoratgacha " + Math.max(days, 0) + " kun"}>
          <b>{Math.max(days, 0)}</b><span>kun</span>
        </div>
      </div>
    </section>
  );
}

/* ---------- Mavzular xaritasi ---------- */
function TopicMap({ store, f, go, onPractice }) {
  if (!f) return null;
  return (
    <section className="panel">
      <div className="panel-head">
        <h3>Mavzular xaritasi</h3>
        <div className="tm-legend sm">
          {["green", "yellow", "red", "grey"].map((c) => <span key={c}><i className={"dot " + c} />{COLOR_LABEL[c]}</span>)}
        </div>
      </div>
      <ul className="tm-topics">
        {f.rows.map(({ t, st }) => (
          <li key={t.id} className={"tm-topic-row c-" + st.color}>
            <span className={"tm-chip " + st.color}>{t.n}</span>
            <div className="tm-tt">
              <b>{t.title}</b>
              <small>{COLOR_LABEL[st.color]}{st.score !== null ? " · " + st.score + "%" : ""}{st.watched ? " · video ko'rilgan" : ""}</small>
              <div className="tm-bar"><i className={st.color} style={{ width: (st.score || 0) + "%" }} /></div>
            </div>
            <div className="row gap-sm tm-row-act">
              <button className="btn ghost sm" onClick={() => openLesson(go, t.id)}>Video</button>
              <button className="btn tonal sm" onClick={() => onPractice(t)}>Mashq</button>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

/* ---------- Kunlik reja ---------- */
function PlanCard({ tasks, go, onPractice, onReview, onTrial }) {
  return (
    <section className="panel">
      <div className="panel-head"><h3>Bugungi reja</h3><span className="pill tq">{tasks.length} ta vazifa</span></div>
      {tasks.length === 0 ? <p className="muted">Bugun uchun vazifa yo'q.</p> : (
        <ol className="tm-plan">
          {tasks.map((k, i) => (
            <li key={i}>
              <span className={"tm-kind k-" + k.kind} aria-hidden="true">{{ video: "▶", practice: "✎", review: "↻", trial: "⏱" }[k.kind]}</span>
              <div><b>{k.text}</b>{k.sub && <small className="muted">{k.sub}</small>}</div>
              <button className="btn sm" onClick={() => {
                if (k.kind === "video") openLesson(go, k.topic.id);
                else if (k.kind === "practice") onPractice(k.topic);
                else if (k.kind === "review") onReview();
                else onTrial();
              }}>Boshlash</button>
            </li>
          ))}
        </ol>
      )}
      <div className="tm-make sm">
        Moddani tushunmadingizmi? <button className="link" onClick={() => go("make")}>Uni qisqa multfilmga aylantiring →</button>
      </div>
    </section>
  );
}

/* ---------- Xatolar daftari ---------- */
function MistakesTab({ store, onReview }) {
  const all = Object.entries(store.mistakes || {}).map(([id, m]) => ({ q: qById(id), m })).filter((x) => x.q).sort((a, b) => a.m.due - b.m.due);
  const due = Tayyor.dueMistakes(store);
  const stageTxt = (m) => ["1-kun", "3-kun", "7-kun"][m.stage] + " takrori";
  return (
    <div className="stack">
      <section className="panel">
        <div className="panel-head">
          <h3>Xatolar daftari</h3>
          <span className="pill">{all.length} ta savol</span>
        </div>
        <p className="muted sm">Xato qilingan savol 1, 3 va 7 kundan keyin qayta chiqadi. Uch marta ketma-ket to'g'ri javob berilsa, daftardan chiqadi.</p>
        <div className="row gap wrap">
          <button className="btn" disabled={!due.length} onClick={() => onReview(due.map((x) => x.q))}>Bugungi takrorlash ({due.length})</button>
          {all.length > due.length && <button className="btn ghost sm" onClick={() => Tayyor.pullDueToToday()} title="Namoyish uchun">Hammasini bugunga o'tkazish (namoyish)</button>}
        </div>
      </section>
      {all.length > 0 && (
        <section className="panel">
          <ul className="tm-mistakes">
            {all.map(({ q, m }) => (
              <li key={q.id}>
                <div><b>{q.q}</b><small className="muted">{topicById(q.topic).title} · to'g'ri javob: {q.options[q.answer]}</small></div>
                <span className={cx("pill", m.due <= todayKey() ? "hot" : "")}>{m.due <= todayKey() ? "Bugun" : fmtDate(m.due)} · {stageTxt(m)}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
      {all.length === 0 && <p className="muted">Daftar bo'sh. Mashq yoki sinovda xato qilingan savollar shu yerga tushadi.</p>}
    </div>
  );
}

/* ---------- Sinov nazorati (shaffof rejim) ---------- */
function TrialRun({ exam, questions, minutes, onEnd }) {
  const [ans, setAns] = useState({});
  const [left, setLeft] = useState(minutes * 60);
  const phase = useRef("run");
  const entered = useRef(false);
  const boxRef = useRef(null);

  const cancel = (reason) => {
    if (phase.current !== "run") return;
    phase.current = "cancel";
    try { if (document.fullscreenElement) document.exitFullscreen(); } catch (e) {}
    const rec = { id: uid(), exam: exam.name, at: Date.now(), status: "cancel", reason, total: questions.length };
    Store.set((s) => ({ ...s, trials: [rec, ...(s.trials || [])].slice(0, 20) }));
    onEnd(rec);
  };
  const finish = () => {
    if (phase.current !== "run") return;
    phase.current = "done";
    try { if (document.fullscreenElement) document.exitFullscreen(); } catch (e) {}
    const perTopic = {};
    let right = 0;
    questions.forEach((q, i) => {
      const ok = ans[i] === q.answer;
      if (ok) right++;
      Tayyor.record(q.id, ok, "trial");
      const p = perTopic[q.topic] || { r: 0, n: 0 };
      perTopic[q.topic] = { r: p.r + (ok ? 1 : 0), n: p.n + 1 };
    });
    const rec = { id: uid(), exam: exam.name, at: Date.now(), status: "done", right, total: questions.length, pct: Math.round(right / questions.length * 100), perTopic,
      wrong: questions.map((q, i) => ({ q, a: ans[i] })).filter((x) => x.a !== x.q.answer).map((x) => ({ id: x.q.id, a: x.a })) };
    Store.set((s) => ({ ...s, trials: [rec, ...(s.trials || [])].slice(0, 20) }));
    onEnd(rec);
  };
  const finishRef = useRef(finish); finishRef.current = finish;
  const cancelRef = useRef(cancel); cancelRef.current = cancel;

  useEffect(() => {
    const el = document.documentElement;
    try { const p = el.requestFullscreen && el.requestFullscreen(); if (p && p.then) p.then(() => { entered.current = true; }).catch(() => {}); } catch (e) {}
    const onVis = () => { if (document.hidden) cancelRef.current("Boshqa oyna yoki ilovaga o'tildi"); };
    const onFs = () => { if (document.fullscreenElement) entered.current = true; else if (entered.current) cancelRef.current("To'liq ekran rejimidan chiqildi"); };
    document.addEventListener("visibilitychange", onVis);
    document.addEventListener("fullscreenchange", onFs);
    const tick = setInterval(() => setLeft((x) => {
      if (x <= 1) { clearInterval(tick); setTimeout(() => finishRef.current(), 0); return 0; }
      return x - 1;
    }), 1000);
    return () => { clearInterval(tick); document.removeEventListener("visibilitychange", onVis); document.removeEventListener("fullscreenchange", onFs); };
  }, []);

  const done = Object.keys(ans).length;
  return (
    <section className="panel tm-trial" ref={boxRef}>
      <div className="tm-trial-bar">
        <div><span className="eyebrow">Sinov nazorati · shaffof rejim</span><b>{exam.name}</b></div>
        <div className={cx("tm-timer", left <= 60 && "low")} role="timer" aria-live="off">{fmtTime(left * 1000)}</div>
      </div>
      <p className="note warn sm">Topshiriq davomida bu oynadan chiqsangiz yoki to'liq ekrandan chiqsangiz, urinish darhol yakunlanadi va «bekor qilingan» deb belgilanadi.</p>
      <div className="meter"><i style={{ width: (done / questions.length) * 100 + "%" }} /></div>
      {questions.map((q, qi) => (
        <div key={q.id} className="quiz-q">
          <p className="q"><b>{qi + 1}.</b> {q.q}</p>
          <div className="opts">
            {shuffled(q.options, qi + 11).map((oi) => (
              <button key={oi} className={cx("opt", ans[qi] === oi && "picked")} aria-pressed={ans[qi] === oi} onClick={() => setAns({ ...ans, [qi]: oi })}>{q.options[oi]}</button>
            ))}
          </div>
        </div>
      ))}
      <div className="row gap wrap tm-actions">
        <button className="btn big" onClick={finish}>Yakunlash ({done}/{questions.length})</button>
      </div>
    </section>
  );
}

function TrialResult({ rec, onClose }) {
  if (rec.status === "cancel") {
    return (
      <section className="panel tm-result cancel">
        <h3>Urinish bekor qilindi</h3>
        <p>{rec.reason}. Shaffof nazorat rejimida bu urinish hisobga olinmaydi.</p>
        <button className="btn" onClick={onClose}>Qaytish</button>
      </section>
    );
  }
  return (
    <section className={cx("panel", "tm-result", rec.pct >= (Store.get().threshold || 70) && "good")}>
      <div className="row gap wrap between">
        <div><span className="eyebrow">{rec.exam} · sinov natijasi</span><h3>{rec.right} / {rec.total} · {rec.pct}%</h3></div>
        <button className="btn" onClick={onClose}>Rejaga qaytish</button>
      </div>
      <h4>Mavzular bo'yicha</h4>
      <ul className="tm-break">
        {Object.entries(rec.perTopic).map(([tid, p]) => (
          <li key={tid}><span>{topicById(tid).title}</span><b>{p.r}/{p.n}</b></li>
        ))}
      </ul>
      {rec.wrong.length > 0 && (
        <>
          <h4>Xatolar tahlili</h4>
          <ul className="tm-mistakes">
            {rec.wrong.map((w) => { const q = qById(w.id); return (
              <li key={w.id}><div><b>{q.q}</b><small className="muted">Sizning javobingiz: {w.a === undefined ? "javob berilmagan" : q.options[w.a]} · to'g'ri: {q.options[q.answer]}. {q.why}</small></div></li>
            ); })}
          </ul>
          <p className="muted sm">Xato savollar xatolar daftariga yozildi.</p>
        </>
      )}
    </section>
  );
}

function TrialTab({ store, exam, topicIds, onRunning }) {
  const [run, setRun] = useState(null);
  const [res, setRes] = useState(null);
  const pool = QBANK.filter((q) => topicIds.includes(q.topic));
  const n = Math.min(store.trialCount || 10, pool.length);
  const minutes = Math.max(1, Math.round(n * (store.trialMin || 1)));
  const start = () => {
    const order = shuffled(pool, Date.now() % 997);
    setRes(null);
    setRun(order.slice(0, n).map((i) => pool[i]));
    onRunning(true);
  };
  if (run) return <TrialRun exam={exam} questions={run} minutes={minutes} onEnd={(r) => { setRun(null); setRes(r); onRunning(false); }} />;
  if (res) return <TrialResult rec={res} onClose={() => setRes(null)} />;
  const hist = store.trials || [];
  return (
    <div className="stack">
      <section className="panel">
        <div className="panel-head"><h3>Sinov nazorati</h3><span className="pill">{exam.name}</span></div>
        <ul className="tm-facts">
          <li><b>{n}</b><span>savol</span></li>
          <li><b>{minutes}</b><span>daqiqa</span></li>
          <li><b>{topicIds.length}</b><span>mavzu</span></li>
        </ul>
        <p className="muted sm">Haqiqiy nazorat formatida: vaqt cheklovi, javoblar oxirida tekshiriladi. Test to'liq ekranda o'tadi — boshqa oynaga o'tish urinishni bekor qiladi.</p>
        <button className="btn big" disabled={!n} onClick={start}>Sinovni boshlash</button>
      </section>
      {hist.length > 0 && (
        <section className="panel">
          <div className="panel-head"><h3>Urinishlar tarixi</h3></div>
          <ul className="tm-hist">
            {hist.map((h) => (
              <li key={h.id}>
                <span>{h.exam}<small className="muted"> · {fmtDate(h.at)}</small></span>
                {h.status === "cancel" ? <span className="pill bad">Bekor qilingan</span> : <b>{h.right}/{h.total} · {h.pct}%</b>}
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

/* ---------- O'qituvchi paneli ---------- */
function TeacherTab({ store }) {
  const exams = store.exams || [];
  const setExam = (id, patch) => Store.set((s) => ({ ...s, exams: s.exams.map((e) => (e.id === id ? { ...e, ...patch } : e)) }));
  const add = () => Store.set((s) => ({ ...s, exams: [...s.exams, { id: uid(), name: "Yangi nazorat", date: addDays(14), upto: TM_TOPICS.length }] }));
  const del = (id) => Store.set((s) => ({ ...s, exams: s.exams.filter((e) => e.id !== id), examId: s.examId === id ? (s.exams[0] || {}).id : s.examId }));
  const weakCount = (t) => Tayyor.topicState(store, t).color;
  return (
    <div className="stack">
      <section className="panel">
        <div className="panel-head"><h3>Nazorat sanalari va mavzular</h3><button className="btn ghost sm" onClick={add}>+ Nazorat qo'shish</button></div>
        <p className="muted sm">Oraliq sanalari va mavzular ro'yxatini bir marta kiriting — kursantlar prognozi shu asosda hisoblanadi.</p>
        <div className="tm-exams">
          {exams.map((e) => (
            <div key={e.id} className="tm-exam">
              <label><span className="sm muted">Nomi</span><input value={e.name} onChange={(ev) => setExam(e.id, { name: ev.target.value })} /></label>
              <label><span className="sm muted">Sanasi</span><input type="date" value={toInputDate(e.date)} onChange={(ev) => ev.target.value && setExam(e.id, { date: fromInputDate(ev.target.value) })} /></label>
              <label><span className="sm muted">Qaysi mavzugacha</span>
                <select value={e.upto} onChange={(ev) => setExam(e.id, { upto: +ev.target.value })}>
                  {TM_TOPICS.map((t) => <option key={t.id} value={t.n}>{t.n}. {t.title}</option>)}
                </select>
              </label>
              {exams.length > 1 && <button className="btn ghost sm" onClick={() => del(e.id)} aria-label={e.name + " ni o'chirish"}>O'chirish</button>}
            </div>
          ))}
        </div>
      </section>
      <section className="panel">
        <div className="panel-head"><h3>Baholash sozlamalari</h3></div>
        <div className="tm-settings">
          <label className="sm">O'tish chegarasi: <b>{store.threshold}%</b>
            <input type="range" min="50" max="100" step="5" value={store.threshold} onChange={(e) => Store.set({ threshold: +e.target.value })} />
          </label>
          <label className="sm">Sinovdagi savollar soni: <b>{store.trialCount || 10}</b>
            <input type="range" min="3" max={Math.max(3, QBANK.length)} step="1" value={store.trialCount || 10} onChange={(e) => Store.set({ trialCount: +e.target.value })} />
          </label>
          <label className="sm">Bir savolga vaqt: <b>{store.trialMin || 1} daqiqa</b>
            <input type="range" min="0.5" max="3" step="0.5" value={store.trialMin || 1} onChange={(e) => Store.set({ trialMin: +e.target.value })} />
          </label>
        </div>
      </section>
      <section className="panel">
        <div className="panel-head"><h3>Mavzular holati (shu qurilma)</h3></div>
        <p className="muted sm">Guruh bo'yicha umumiy ko'rinish server ulanganda chiqadi. Kursantning zaif mavzulari baholash va intizomga ta'sir qilmaydi.</p>
        <ul className="tm-break">
          {TM_TOPICS.map((t) => <li key={t.id}><span><i className={"dot " + weakCount(t)} /> {t.title}</span><b>{COLOR_LABEL[weakCount(t)]}</b></li>)}
        </ul>
      </section>
    </div>
  );
}

/* ---------- Sahifa ---------- */
function TayyorPage({ go }) {
  const store = useStore();
  useEffect(() => { Tayyor.ensure(); }, []);
  const [tab, setTab] = useState("reja");
  const [practice, setPractice] = useState(null);
  const [running, setRunning] = useState(false);
  const { exams, exam, upto, topicIds } = useExam(store);
  if (!exam) return <p className="muted">Yuklanmoqda…</p>;
  const f = Tayyor.forecast(store, topicIds);
  const tasks = Tayyor.plan(store, exam, topicIds);
  const startPractice = (t) => { setPractice({ title: "Mashq: " + t.title, questions: t.questions, mode: "practice" }); window.scrollTo(0, 0); };
  const startReview = (qs) => { const list = qs || Tayyor.dueMistakes(store).map((x) => x.q); if (list.length) { setPractice({ title: "Xatolar daftari: takrorlash", questions: list, mode: "review" }); setTab("reja"); window.scrollTo(0, 0); } };

  return (
    <div className="stack-lg tm">
      <div className="page-head">
        <div><h2>Tayyor<span className="tm-q">Mi?</span></h2><p className="muted">Nazoratgacha qancha qoldi, qaysi mavzu zaif va bugun nima qilish kerak.</p></div>
        {!running && (
          <div className="seg" role="tablist">
            {[["reja", "Prognoz va reja"], ["xato", "Xatolar daftari"], ["sinov", "Sinov nazorati"], ["oqituvchi", "O'qituvchi"]].map(([k, l]) => (
              <button key={k} role="tab" aria-selected={tab === k} className={cx(tab === k && "on")} onClick={() => { setTab(k); setPractice(null); }}>{l}</button>
            ))}
          </div>
        )}
      </div>

      {!running && tab !== "oqituvchi" && (
        <section className="tm-pick">
          <label><span className="sm muted">Nazorat</span>
            <select value={exam.id} onChange={(e) => Store.set({ examId: e.target.value })}>
              {exams.map((e) => <option key={e.id} value={e.id}>{e.name} · {fmtDate(e.date)}</option>)}
            </select>
          </label>
          <label><span className="sm muted">Qaysi mavzugacha tayyorlanaman</span>
            <select value={upto} onChange={(e) => Store.set((s) => ({ ...s, uptoSel: { ...(s.uptoSel || {}), [exam.id]: +e.target.value } }))}>
              {TM_TOPICS.map((t) => <option key={t.id} value={t.n}>{t.n}. {t.title}</option>)}
            </select>
          </label>
        </section>
      )}

      {tab === "reja" && (practice ? (
        <Practice key={practice.title + practice.questions.length} {...practice} onClose={() => setPractice(null)} />
      ) : (
        <>
          <ForecastCard store={store} exam={exam} f={f} />
          <div className="tm-grid">
            <PlanCard tasks={tasks} go={go} onPractice={startPractice} onReview={() => startReview()} onTrial={() => setTab("sinov")} />
            <TopicMap store={store} f={f} go={go} onPractice={startPractice} />
          </div>
        </>
      ))}
      {tab === "xato" && <MistakesTab store={store} onReview={startReview} />}
      {tab === "sinov" && <TrialTab store={store} exam={exam} topicIds={topicIds} onRunning={setRunning} />}
      {tab === "oqituvchi" && <TeacherTab store={store} />}
    </div>
  );
}

/* Bosh sahifadagi qisqa ko'rinish */
function TayyorSummary({ go }) {
  const store = useStore();
  useEffect(() => { Tayyor.ensure(); }, []);
  const { exam, topicIds } = useExam(store);
  if (!exam) return null;
  const f = Tayyor.forecast(store, topicIds);
  const days = Tayyor.daysLeft(exam);
  const due = Tayyor.dueMistakes(store).length;
  return (
    <section className="panel tm-summary">
      <div className="ring" style={{ "--p": f ? f.est : 0 }}><span className="ready-pct">{f ? f.est + "%" : "–"}</span></div>
      <div className="tm-sum-txt">
        <span className="eyebrow">TayyorMi? · {exam.name}</span>
        <b>{days >= 0 ? days + " kun qoldi" : "Nazorat o'tgan"}{f ? " · kutilayotgan natija " + f.low + "–" + f.high + "%" : ""}</b>
        <small className="muted">{f && f.weak.length ? f.weak.length + " ta zaif mavzu" : "Zaif mavzu yo'q"}{due ? " · " + due + " ta savol takrorlashni kutyapti" : ""}</small>
      </div>
      <button className="btn" onClick={() => go("tayyor")}>Bugungi reja</button>
    </section>
  );
}
