/* TayyorMi? — nazoratga tayyorgarlik mantig'i:
   savollar banki (video darslar testlaridan), mavzu holati (yashil/sariq/qizil), prognoz,
   kunlik reja, xatolar daftari (1-3-7 kun takrorlash) va sinov nazorati natijalari.
   Hamma ma'lumot shu qurilmada (Store) saqlanadi; shaxsiy ma'lumot yig'ilmaydi. */

const DAY = 86400000;
const todayKey = (t = Date.now()) => { const d = new Date(t); d.setHours(0, 0, 0, 0); return d.getTime(); };
const addDays = (n, from = Date.now()) => todayKey(from) + n * DAY;
const fmtDate = (t) => { const d = new Date(t); return String(d.getDate()).padStart(2, "0") + "." + String(d.getMonth() + 1).padStart(2, "0") + "." + d.getFullYear(); };
const toInputDate = (t) => { const d = new Date(t); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };
const fromInputDate = (s) => { const [y, m, d] = String(s).split("-").map(Number); return new Date(y, (m || 1) - 1, d || 1).getTime(); };

/* Mavzular = video darslar; har darsning test savollari bankka kiradi */
const TM_TOPICS = LESSONS.map((l, i) => ({
  id: l.id, n: i + 1, title: l.title, subject: l.script.subject || "Konstitutsiyaviy huquq",
  questions: l.quiz.map((q, qi) => ({ ...q, id: l.id + "#" + qi, topic: l.id }))
}));
const QBANK = TM_TOPICS.flatMap((t) => t.questions);
const qById = (id) => QBANK.find((q) => q.id === id);
const topicById = (id) => TM_TOPICS.find((t) => t.id === id);

/* Oraliqlar: o'qituvchi bir marta kiritadi. Birinchi ochilishda namunaviy sanalar qo'yiladi */
const SRS_STEPS = [1, 3, 7];   // xato qilingan savol 1, 3 va 7 kundan keyin qayta chiqadi

const Tayyor = {
  ensure() {
    const s = Store.get();
    if (s.exams && s.exams.length) return;
    Store.set((st) => ({
      ...st,
      exams: [
        { id: "or1", name: "1-oraliq nazorat", date: addDays(9), upto: Math.min(3, TM_TOPICS.length) },
        { id: "or2", name: "2-oraliq nazorat", date: addDays(30), upto: TM_TOPICS.length },
        { id: "yak", name: "Yakuniy nazorat", date: addDays(55), upto: TM_TOPICS.length }
      ],
      examId: "or1"
    }));
  },

  /* Har bir javob shu yerga yoziladi: video dars testi, mashq, xatolar daftari, sinov */
  record(qid, ok, from) {
    Store.set((s) => {
      const a = { ...(s.answers || {}) };
      const prev = a[qid] || { c: 0, w: 0 };
      a[qid] = { c: prev.c + (ok ? 1 : 0), w: prev.w + (ok ? 0 : 1), last: ok, t: Date.now() };
      const m = { ...(s.mistakes || {}) };
      const cur = m[qid];
      if (!ok) m[qid] = { stage: 0, due: addDays(SRS_STEPS[0]), added: (cur && cur.added) || Date.now() };
      else if (cur && from === "review") {
        const next = cur.stage + 1;
        if (next >= SRS_STEPS.length) delete m[qid];
        else m[qid] = { ...cur, stage: next, due: addDays(SRS_STEPS[next]) };
      }
      return { ...s, answers: a, mistakes: m };
    });
  },

  /* Mavzu holati: oxirgi javoblar bo'yicha ball (0-100) va rang */
  topicState(store, topic) {
    const ans = store.answers || {};
    const tried = topic.questions.filter((q) => ans[q.id]);
    let score = null;
    if (tried.length) {
      const right = tried.filter((q) => ans[q.id].last).length;
      score = Math.round(100 * (right + 0.35 * (topic.questions.length - tried.length)) / topic.questions.length);
    } else if (store.quiz && store.quiz[topic.id]) score = Math.round(store.quiz[topic.id].correct / store.quiz[topic.id].total * 100);
    const coverage = topic.questions.length ? tried.length / topic.questions.length : 0;
    const watched = !!(store.watched && store.watched[topic.id]);
    const th = store.threshold || 70;
    let color = "grey";
    if (score !== null) color = score >= th ? "green" : score >= th - 20 ? "yellow" : "red";
    return { score, coverage, watched, color };
  },

  /* Prognoz: boshlanmagan mavzu 35%, faqat video ko'rilgan mavzu 50% deb olinadi */
  forecast(store, topicIds) {
    const th = store.threshold || 70;
    const rows = topicIds.map((id) => { const t = topicById(id); return { t, st: Tayyor.topicState(store, t) }; });
    if (!rows.length) return null;
    const val = (st) => st.score !== null ? st.score : st.watched ? 50 : 35;
    const est = rows.reduce((a, r) => a + val(r.st), 0) / rows.length;
    const unknown = rows.filter((r) => r.st.score === null).length / rows.length;
    const spread = Math.round(4 + 8 * unknown);
    const weak = rows.filter((r) => r.st.color !== "green");
    const target = Math.max(th, 85);
    const ifClosed = rows.reduce((a, r) => a + (r.st.color === "green" ? val(r.st) : Math.max(val(r.st), target)), 0) / rows.length;
    return {
      low: Math.max(0, Math.round(est - spread)), high: Math.min(100, Math.round(est + spread)), est: Math.round(est),
      weak: weak.map((r) => r.t), ifClosed: Math.floor(ifClosed), rows
    };
  },

  daysLeft(exam) { return Math.round((todayKey(exam.date) - todayKey()) / DAY); },

  dueMistakes(store) {
    const now = todayKey();
    return Object.entries(store.mistakes || {}).filter(([id, m]) => m.due <= now && qById(id)).map(([id, m]) => ({ q: qById(id), m }));
  },

  /* Bugungi reja: muddati kelgan xatolar + zaif mavzular kunlarga bo'lingan + oxirgi kunlarda sinov */
  plan(store, exam, topicIds) {
    const f = Tayyor.forecast(store, topicIds);
    const days = Tayyor.daysLeft(exam);
    const tasks = [];
    const due = Tayyor.dueMistakes(store);
    if (due.length) tasks.push({ kind: "review", text: "Xatolar daftari: " + due.length + " ta savolni takrorlang", n: due.length });
    if (f) {
      const order = { red: 0, grey: 1, yellow: 2, green: 3 };
      const weak = f.rows.filter((r) => r.st.color !== "green").sort((a, b) => order[a.st.color] - order[b.st.color]);
      const perDay = weak.length ? Math.ceil(weak.length / Math.max(1, days - 1)) : 0;
      weak.slice(0, Math.max(1, perDay)).forEach((r) => {
        if (!r.st.watched && r.st.color !== "yellow") tasks.push({ kind: "video", topic: r.t, text: "Video: «" + r.t.title + "»", sub: "Avval qisqa multfilmni ko'ring, keyin test" });
        tasks.push({ kind: "practice", topic: r.t, text: "Mashq: «" + r.t.title + "»", sub: r.st.score === null ? "Hali yechilmagan" : "Hozirgi natija " + r.st.score + "%" });
      });
      if (days <= 2 || !weak.length) tasks.push({ kind: "trial", text: "Sinov nazoratini topshiring", sub: "Haqiqiy nazorat formatida, vaqt bilan" });
    }
    return tasks;
  },

  /* Namoyish uchun: barcha takrorlashlarni bugunga o'tkazish (hakamlar kutib o'tirmasligi uchun) */
  pullDueToToday() {
    Store.set((s) => {
      const m = {};
      Object.entries(s.mistakes || {}).forEach(([id, v]) => { m[id] = { ...v, due: todayKey() }; });
      return { ...s, mistakes: m };
    });
  },

  topicsUpTo(n) { return TM_TOPICS.slice(0, Math.max(1, Math.min(n, TM_TOPICS.length))).map((t) => t.id); }
};
