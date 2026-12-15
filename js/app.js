/* Révisions S1 – appli de révision hors ligne (sans framework) */
"use strict";
const APP_VERSION = "1.2.0";
const MATS = {FIN:"Finance", CDG:"Contrôle de gestion", MSI:"Management des SI"};
const FILE_OF = {fin:"FIN", cdg:"CDG", msi:"MSI"};
const $ = (s, el = document) => el.querySelector(s);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const pad = n => String(n).padStart(2, "0");
const isoOf = d => d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
const today = () => isoOf(new Date());
const addDays = (iso, n) => { const d = new Date(iso + "T12:00:00"); d.setDate(d.getDate() + n); return isoOf(d); };
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

/* ---------- stockage local ---------- */
const PREFIX = "rs1.";
const store = {
  get(k, def) { try { const v = localStorage.getItem(PREFIX + k); return v == null ? def : JSON.parse(v); } catch (e) { return def; } },
  set(k, v) { try { localStorage.setItem(PREFIX + k, JSON.stringify(v)); } catch (e) { toast("Mémoire du téléphone pleine ?"); } }
};

/* ---------- données ---------- */
const DB = {agenda:{}, fiches:[], mats:{}};
async function getJSON(url) { const r = await fetch(url); if (!r.ok) throw new Error(url); return r.json(); }
async function loadData() {
  const [idx, agenda, fiches] = await Promise.all([getJSON("data/index.json"), getJSON("data/agenda.json"), getJSON("data/fiches.json")]);
  DB.agenda = agenda; DB.fiches = fiches;
  for (const f of idx.matieres) {
    try { const d = await getJSON("data/" + f + ".json"); DB.mats[d.m] = d; } catch (e) { console.warn(e); }
  }
}
const allCards = () => Object.values(DB.mats).flatMap(m => m.cartes.map(c => ({...c, m:m.m})));
const allQ = () => Object.values(DB.mats).flatMap(m => m.qcm.map(q => ({...q, m:m.m})));
const chapName = (m, ch) => (DB.mats[m]?.chapitres.find(c => c.id === ch) || {}).t || ch;

/* ---------- interface commune ---------- */
let toastT;
function toast(msg) { const t = $("#toast"); t.textContent = msg; t.classList.add("on"); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove("on"), 2400); }
function setTitle(t, back) { $("#title").textContent = t; $("#back").hidden = !back; }
function chips(list, cur, name) {
  return '<div class="chips">' + list.map(([v, l]) => `<button class="chip${v === cur ? " on" : ""}" data-${name}="${esc(v)}">${esc(l)}</button>`).join("") + "</div>";
}
function matChips(cur, name = "mat") {
  return chips([["", "Toutes"], ...Object.keys(DB.mats).map(m => [m, m === "FIN" ? "Finance" : m])], cur, name);
}
const V = () => $("#view");

/* ---------- routeur ---------- */
const routes = {agenda: viewAgenda, fiches: viewFiches, fiche: viewFiche, cartes: viewCartes, qcm: viewQcm, erreurs: viewErreurs, chrono: viewChrono, reglages: viewReglages};
function route() {
  const [r, arg] = (location.hash.slice(1) || "agenda").split("/");
  const fn = routes[r] || viewAgenda;
  document.querySelectorAll("#tabs a").forEach(a => a.classList.toggle("on", a.dataset.r === (r === "fiche" ? "fiches" : r)));
  if (r !== "chrono") stopChronoTick();
  fn(decodeURIComponent(arg || ""));
  window.scrollTo(0, 0);
}
$("#back").onclick = () => history.length > 1 ? history.back() : (location.hash = "#fiches");
$("#gear").onclick = () => location.hash = "#reglages";

/* =========================================================
   1. AGENDA
   ========================================================= */
let agSel = null;
function viewAgenda() {
  setTitle("Agenda");
  const D = DB.agenda, done = store.get("done", {}), t = today();
  if (!agSel) agSel = D[t] ? t : (t < "2026-12-15" ? "2026-12-15" : Object.keys(D).filter(k => k <= t).pop() || "2026-12-15");
  const keys = Object.keys(D).filter(k => D[k].h !== "0"), n = keys.filter(k => done[k]).length, pct = Math.round(n / keys.length * 100);
  const exams = [["2027-01-13", "Finance + CDG"], ["2027-01-15", "MSI"]].map(([d, l]) => {
    const j = Math.round((new Date(d + "T12:00:00") - new Date(t + "T12:00:00")) / 864e5);
    return j >= 0 ? `<b>${j === 0 ? "aujourd'hui" : "J−" + j}</b> ${l}` : "";
  }).filter(Boolean).join(" · ");
  let h = `<div class="box"><div class="row" style="justify-content:space-between"><b>${n} / ${keys.length} séances faites</b><span class="mut small">${pct} %</span></div><div class="bar"><i style="width:${pct}%"></i></div>${exams ? `<p class="small" style="margin:8px 0 0">Partiels : ${exams}</p>` : ""}</div>`;
  if (D[t]) h += `<button class="btn big pri" id="goToday" style="margin-bottom:6px">📍 Aujourd'hui : ${esc(fmtDay(t))}</button>`;
  h += `<div id="detail"></div>`;
  h += `<div class="legend"><span><span class="tag FIN">FIN</span>Finance</span><span><span class="tag CDG">CDG</span>Contrôle de gestion</span><span><span class="tag MSI">MSI</span>Mgt des SI</span><span><span class="tag OFF">OFF</span>Repos</span><span><span class="tag EX">EXAM</span>Partiel</span></div>`;
  h += `<div id="cal"></div>`;
  V().innerHTML = h;
  if ($("#goToday")) $("#goToday").onclick = () => { agSel = t; drawCal(); drawDetail(); };
  drawCal(); drawDetail();
}
const MN = ["janvier","février","mars","avril","mai","juin","juillet","août","septembre","octobre","novembre","décembre"];
const DN = ["dimanche","lundi","mardi","mercredi","jeudi","vendredi","samedi"];
function fmtDay(k) { const d = new Date(k + "T12:00:00"); return DN[d.getDay()] + " " + d.getDate() + " " + MN[d.getMonth()]; }
function drawCal() {
  const D = DB.agenda, done = store.get("done", {}), t = today(), box = $("#cal"); let h = "";
  [[2026, 11], [2027, 0]].forEach(([y, m]) => {
    h += `<div class="month">${MN[m][0].toUpperCase() + MN[m].slice(1)} ${y}</div><div class="cal">`;
    h += ["lun","mar","mer","jeu","ven","sam","dim"].map(x => `<div class="dow">${x}</div>`).join("");
    const off = (new Date(y, m, 1).getDay() + 6) % 7, last = new Date(y, m + 1, 0).getDate();
    for (let i = 0; i < off; i++) h += `<div class="day empty"></div>`;
    for (let d = 1; d <= last; d++) {
      const k = y + "-" + pad(m + 1) + "-" + pad(d), info = D[k];
      const cls = "day" + (info ? "" : " out") + (info && info.ex ? " exam" : "") + (k === t ? " today" : "") + (k === agSel ? " sel" : "") + (done[k] ? " done" : "");
      const dots = info ? [...new Set(info.s.map(s => s[0]))].map(s => `<i class="${s}"></i>`).join("") : "";
      h += info ? `<button class="${cls}" data-k="${k}"><div class="num">${d}</div><div class="dots">${dots}</div></button>` : `<div class="${cls}"><div class="num">${d}</div></div>`;
    }
    h += "</div>";
  });
  box.innerHTML = h;
  box.querySelectorAll("button.day").forEach(b => b.onclick = () => { agSel = b.dataset.k; drawCal(); drawDetail(); $("#detail").scrollIntoView({behavior:"smooth", block:"start"}); });
}
function drawDetail() {
  const info = DB.agenda[agSel], done = store.get("done", {}), t = today();
  if (!info) { $("#detail").innerHTML = ""; return; }
  let h = `<div class="box${agSel === t ? " today-card" : ""}"><h2 style="margin:0">${agSel === t ? "Aujourd'hui · " : ""}${esc(fmtDay(agSel))}</h2><div class="mut small">${esc(info.p)} · ${info.h === "0" ? "repos" : esc(info.h) + " de travail"}</div>`;
  if (info.n) h += `<div class="note">${esc(info.n)}</div>`;
  info.s.forEach(s => {
    h += `<div class="slot ${s[0]}"><span class="tag ${s[0]}">${s[0] === "EX" ? "EXAM" : s[0]}</span><span class="t">${esc(s[1])}</span><div>${esc(s[2])}</div>${s[3] ? `<div class="pg">📖 ${s[3]}</div>` : ""}</div>`;
  });
  h += `<div class="row" style="margin-top:10px">`;
  if (info.f) h += `<a class="btn" href="#fiche/${info.f}">📚 Ouvrir la fiche</a>`;
  if (info.h !== "0") h += `<button class="btn ${done[agSel] ? "ok" : "pri"}" id="tog">${done[agSel] ? "✓ Séance faite" : "Marquer « séance faite »"}</button>`;
  h += `</div></div>`;
  $("#detail").innerHTML = h;
  if ($("#tog")) $("#tog").onclick = () => {
    const d = store.get("done", {}); if (d[agSel]) delete d[agSel]; else d[agSel] = 1; store.set("done", d);
    if (d[agSel]) toast("Bravo, séance cochée !"); viewAgenda();
  };
}

/* =========================================================
   2. FICHES
   ========================================================= */
let fichFilter = "";
function viewFiches() {
  setTitle("Fiches");
  let h = matChips(fichFilter, "fm") + `<div class="list">`;
  DB.fiches.filter(f => !fichFilter || f.m === fichFilter || (f.m === "" && false)).forEach(f => {
    const tags = f.m ? f.m.split(/\s+/).map(m => `<span class="tag ${m}">${m}</span>`).join("") : "";
    h += `<a class="item" href="#fiche/${f.id}"><span class="d">${esc(f.d || "ℹ︎")}</span><span style="flex:1">${tags} ${esc(f.t)}</span><span class="mut">›</span></a>`;
  });
  h += `</div><p class="small mut">Les pages renvoient à tes PDF de cours (n° de page du PDF = n° imprimé). Les fiches des séances suivantes arriveront dans les prochaines mises à jour.</p>`;
  V().innerHTML = h;
  V().querySelectorAll("[data-fm]").forEach(b => b.onclick = () => { fichFilter = b.dataset.fm; viewFiches(); });
}
function viewFiche(id) {
  const f = DB.fiches.find(x => x.id === id);
  if (!f) { location.hash = "#fiches"; return; }
  setTitle(f.t, true);
  const i = DB.fiches.indexOf(f), prev = DB.fiches[i - 1], next = DB.fiches[i + 1];
  V().innerHTML = `<article class="fiche">${f.html}</article><div class="grid2" style="margin-top:16px">${prev ? `<a class="btn" href="#fiche/${prev.id}">‹ ${esc(prev.t)}</a>` : "<span></span>"}${next ? `<a class="btn" href="#fiche/${next.id}">${esc(next.t)} ›</a>` : ""}</div>`;
  V().querySelectorAll("a[href$='.html']").forEach(a => a.removeAttribute("href"));
}

/* =========================================================
   3. CARTES MÉMOIRE (boîtes de Leitner)
   ========================================================= */
// Boîte 1 : chaque jour · 2 : 1 j · 3 : 3 j · 4 : 7 j · 5 : 14 j
const GAP = [0, 0, 1, 3, 7, 14];
const SESSION = 10;
let cf = {m:"", ch:""}, sess = null;
function cardState() { return store.get("leitner", {}); }
function filteredCards() { return allCards().filter(c => (!cf.m || c.m === cf.m) && (!cf.ch || c.ch === cf.ch)); }
function viewCartes() {
  setTitle("Cartes mémoire");
  if (sess) return drawCard();
  const st = cardState(), t = today(), cards = filteredCards();
  const due = cards.filter(c => st[c.id] && st[c.id].d <= t), nouv = cards.filter(c => !st[c.id]);
  const cnt = [0,0,0,0,0,0]; cards.forEach(c => cnt[st[c.id] ? st[c.id].b : 0]++);
  let h = matChips(cf.m, "cm");
  if (cf.m && DB.mats[cf.m]) h += chips([["", "Tous les chapitres"], ...DB.mats[cf.m].chapitres.map(c => [c.id, c.t])], cf.ch, "cc");
  h += `<div class="box"><div class="boxes"><div><b>${cnt[0]}</b>nouv.</div>${[1,2,3,4,5].map(b => `<div><b>${cnt[b]}</b>boîte ${b}</div>`).join("")}</div>
  <p class="small mut" style="margin:10px 0 0">À revoir aujourd'hui : <b>${due.length}</b> · nouvelles : <b>${nouv.length}</b>. Une carte sue monte d'une boîte (revue dans 1, 3, 7 puis 14 jours) ; une carte ratée retourne en boîte 1.</p></div>`;
  h += `<button class="btn big pri" id="start" ${cards.length ? "" : "disabled"}>▶ Session de ${Math.min(SESSION, cards.length)} cartes</button>`;
  h += `<p class="small mut">Priorité : d'abord les cartes à revoir, puis les nouvelles qui tombent le plus souvent aux annales.</p>`;
  if (cards.length) h += `<button class="btn sm" id="reset">Remettre ces cartes à zéro</button>`;
  V().innerHTML = h;
  V().querySelectorAll("[data-cm]").forEach(b => b.onclick = () => { cf = {m:b.dataset.cm, ch:""}; viewCartes(); });
  V().querySelectorAll("[data-cc]").forEach(b => b.onclick = () => { cf.ch = b.dataset.cc; viewCartes(); });
  $("#start") && ($("#start").onclick = () => startSession(due, nouv, cards));
  $("#reset") && ($("#reset").onclick = () => { if (!confirm("Remettre à zéro la progression de ces " + cards.length + " cartes ?")) return; const s = cardState(); cards.forEach(c => delete s[c.id]); store.set("leitner", s); viewCartes(); });
}
function startSession(due, nouv, cards) {
  const st = cardState();
  let pick = shuffle(due).sort((a, b) => st[a.id].b - st[b.id].b);
  if (pick.length < SESSION) pick = pick.concat(shuffle(nouv).sort((a, b) => (a.prio || 2) - (b.prio || 2)).slice(0, SESSION - pick.length));
  if (pick.length < SESSION) { // tout est à jour : on avance les cartes les moins sûres
    const ids = new Set(pick.map(c => c.id));
    pick = pick.concat(shuffle(cards.filter(c => !ids.has(c.id))).sort((a, b) => (st[a.id]?.b || 0) - (st[b.id]?.b || 0)).slice(0, SESSION - pick.length));
  }
  sess = {list: pick.slice(0, SESSION), i: 0, ok: 0};
  drawCard();
}
function drawCard() {
  const c = sess.list[sess.i];
  if (!c) {
    V().innerHTML = `<div class="box" style="text-align:center"><div class="score">${sess.ok} / ${sess.list.length}</div><p>cartes sues dès le premier coup.</p></div><button class="btn big pri" id="again">Nouvelle session</button><button class="btn big" id="stop" style="margin-top:8px">Retour</button>`;
    sess = null;
    $("#again").onclick = () => { viewCartes(); $("#start")?.click(); };
    $("#stop").onclick = viewCartes; return;
  }
  const st = cardState()[c.id];
  V().innerHTML = `<div class="row" style="justify-content:space-between"><span class="mut small">Carte ${sess.i + 1} / ${sess.list.length}</span><button class="btn sm" id="quit">Arrêter</button></div>
  <div class="flash ${c.m}" id="fl"><div class="in">
    <div class="face"><div class="meta"><span class="tag ${c.m}">${c.m}</span>${esc(chapName(c.m, c.ch))} · ${st ? "boîte " + st.b : "nouvelle"}</div><div class="q">${c.r}</div><div class="hint">Touchez pour retourner</div></div>
    <div class="face back"><div class="meta"><span class="tag ${c.m}">${c.m}</span>${esc(chapName(c.m, c.ch))}</div><div class="a">${c.v}</div><div class="pg">📖 ${esc(c.p)}</div></div>
  </div></div>
  <div class="grid2" id="ans" style="visibility:hidden"><button class="btn big ko" id="no">✗ À revoir</button><button class="btn big ok" id="yes">✓ Je savais</button></div>`;
  $("#fl").onclick = () => { $("#fl").classList.toggle("flip"); $("#ans").style.visibility = "visible"; };
  $("#quit").onclick = () => { sess = null; viewCartes(); };
  $("#yes").onclick = () => answerCard(c, true);
  $("#no").onclick = () => answerCard(c, false);
}
function answerCard(c, ok) {
  const s = cardState(), cur = s[c.id] ? s[c.id].b : 0;
  const b = ok ? Math.min(5, Math.max(1, cur) + 1) : 1;
  s[c.id] = {b, d: addDays(today(), GAP[b])};
  store.set("leitner", s);
  if (ok) sess.ok++;
  sess.i++; drawCard();
}

/* =========================================================
   4. QCM
   ========================================================= */
let qf = {m:"", ch:"", n:10, mode:"tout"}, quiz = null;
function viewQcm() {
  setTitle("QCM");
  if (quiz) return drawQ();
  const qs = allQ(), stat = store.get("qstat", {});
  let h = matChips(qf.m, "qm");
  if (qf.m && DB.mats[qf.m]) h += chips([["", "Tous les chapitres"], ...DB.mats[qf.m].chapitres.map(c => [c.id, c.t])], qf.ch, "qc");
  h += chips([["10", "10 questions"], ["20", "20 questions"], ["0", "Toutes"]], String(qf.n), "qn");
  h += chips([["tout", "Toutes les questions"], ["rate", "Celles que j'ai ratées"], ["new", "Jamais faites"]], qf.mode, "qmode");
  const pool = qPool();
  h += `<button class="btn big pri" id="go" ${pool.length ? "" : "disabled"}>▶ Commencer (${qf.n ? Math.min(qf.n, pool.length) : pool.length} questions)</button>`;
  h += `<p class="small mut">Style des annales 2023-2026. Chaque correction donne l'explication et la page du cours. Rappel : pas de calculatrice en Finance, « posez le calcul ».</p>`;
  const hist = store.get("qhist", []);
  if (hist.length) {
    const byM = {}; hist.forEach(x => { (byM[x.m] = byM[x.m] || []).push(x.s / x.n); });
    h += `<h3>Moyennes</h3><div class="row">` + Object.entries(byM).map(([m, a]) => `<span class="box" style="margin:0;padding:8px 12px"><span class="tag ${m}">${m || "Tout"}</span> ${Math.round(a.reduce((p, c) => p + c, 0) / a.length * 100)} % <span class="mut small">(${a.length} quiz)</span></span>`).join("") + `</div>`;
    h += `<h3>Historique</h3><table class="hist"><tr><th>Date</th><th>Matière</th><th>Score</th></tr>` + hist.slice(-25).reverse().map(x => `<tr><td>${esc(x.d)}</td><td>${x.m ? `<span class="tag ${x.m}">${x.m}</span>` : "Tout"} ${esc(x.ch ? chapName(x.m, x.ch) : "")}</td><td><b>${x.s}/${x.n}</b></td></tr>`).join("") + `</table>`;
  }
  V().innerHTML = h;
  const on = (a, f) => V().querySelectorAll(`[data-${a}]`).forEach(b => b.onclick = () => { f(b.dataset[a]); viewQcm(); });
  on("qm", v => { qf.m = v; qf.ch = ""; }); on("qc", v => qf.ch = v); on("qn", v => qf.n = +v); on("qmode", v => qf.mode = v);
  $("#go").onclick = () => {
    let list = shuffle(qPool()); if (qf.n) list = list.slice(0, qf.n);
    quiz = {list: list.map(q => ({...q, order: shuffle(q.o.map((_, i) => i))})), i: 0, s: 0, wrong: [], answered: false};
    drawQ();
  };
}
function qPool() {
  const stat = store.get("qstat", {});
  return allQ().filter(q => (!qf.m || q.m === qf.m) && (!qf.ch || q.ch === qf.ch) &&
    (qf.mode === "tout" || (qf.mode === "rate" && stat[q.id] && stat[q.id].ko > 0 && stat[q.id].last !== 1) || (qf.mode === "new" && !stat[q.id])));
}
function drawQ() {
  const q = quiz.list[quiz.i];
  if (!q) return endQuiz();
  let h = `<div class="row" style="justify-content:space-between"><span class="mut small">Question ${quiz.i + 1} / ${quiz.list.length} · score ${quiz.s}</span><button class="btn sm" id="quit">Arrêter</button></div>
  <div class="bar"><i style="width:${quiz.i / quiz.list.length * 100}%"></i></div>
  <div class="box"><div class="small mut"><span class="tag ${q.m}">${q.m}</span>${esc(chapName(q.m, q.ch))}</div><p style="font-weight:700;font-size:1.08rem;margin:8px 0 0">${esc(q.q)}</p></div>`;
  q.order.forEach((oi, k) => h += `<button class="opt" data-i="${oi}"><b>${"ABCD"[k]}.</b> ${esc(q.o[oi])}</button>`);
  h += `<div id="fb"></div>`;
  V().innerHTML = h;
  $("#quit").onclick = () => { if (quiz.i === 0 || confirm("Arrêter ce quiz ? Le score ne sera pas enregistré.")) { quiz = null; viewQcm(); } };
  V().querySelectorAll(".opt").forEach(b => b.onclick = () => answerQ(q, +b.dataset.i));
}
function answerQ(q, i) {
  if (quiz.answered) return; quiz.answered = true;
  const ok = i === q.a, stat = store.get("qstat", {});
  const s = stat[q.id] || {ok:0, ko:0}; ok ? s.ok++ : s.ko++; s.last = ok ? 1 : 0; stat[q.id] = s; store.set("qstat", stat);
  if (ok) quiz.s++; else quiz.wrong.push(q);
  V().querySelectorAll(".opt").forEach(b => { const v = +b.dataset.i; b.disabled = true; if (v === q.a) b.classList.add("good"); else if (v === i) b.classList.add("bad"); });
  const src = q.src && q.src !== "[proposition personnelle]" ? " · Source : " + esc(q.src) : (q.src ? " · " + esc(q.src) : "");
  $("#fb").innerHTML = `<div class="expl"><b>${ok ? "✓ Bonne réponse" : "✗ Raté"}.</b> ${esc(q.e)}<div class="pg">📖 ${esc(q.p)}${src}</div></div>
  <div class="grid2">${ok ? "<span></span>" : `<button class="btn" id="toErr">📝 Au carnet</button>`}<button class="btn pri" id="next">${quiz.i + 1 < quiz.list.length ? "Suivante ›" : "Voir le score"}</button></div>`;
  $("#next").onclick = () => { quiz.i++; quiz.answered = false; drawQ(); };
  $("#toErr") && ($("#toErr").onclick = () => { addErr({m:q.m, sujet:chapName(q.m, q.ch) + " (QCM)", rate:q.q + " → j'ai répondu : " + q.o[i], bonne:q.o[q.a] + ". " + q.e + " (" + q.p + ")"}); $("#toErr").disabled = true; toast("Ajouté au carnet d'erreurs"); });
  $("#fb").scrollIntoView({behavior:"smooth", block:"nearest"});
}
function endQuiz() {
  const z = quiz; quiz = null;
  const hist = store.get("qhist", []); const d = new Date();
  hist.push({d: pad(d.getDate()) + "/" + pad(d.getMonth() + 1) + " " + pad(d.getHours()) + "h" + pad(d.getMinutes()), m: qf.m, ch: qf.ch, s: z.s, n: z.list.length});
  store.set("qhist", hist.slice(-200));
  let h = `<div class="box" style="text-align:center"><div class="score">${z.s} / ${z.list.length}</div><p>${z.s === z.list.length ? "Parfait !" : z.s / z.list.length >= .7 ? "Très bien, continue." : "Relis les explications ci-dessous et refais un quiz « celles que j'ai ratées »."}</p></div>`;
  if (z.wrong.length) h += `<h3>À retenir</h3>` + z.wrong.map(q => `<div class="box"><b>${esc(q.q)}</b><div class="expl">${esc(q.o[q.a])}. ${esc(q.e)}<div class="pg">📖 ${esc(q.p)}</div></div></div>`).join("");
  h += `<button class="btn big pri" id="back2">Retour aux QCM</button>`;
  V().innerHTML = h; $("#back2").onclick = viewQcm;
}

/* =========================================================
   5. CARNET D'ERREURS
   ========================================================= */
let ef = "";
function addErr(e) { const l = store.get("err", []); l.push({id: Date.now() + "" + Math.random().toString(36).slice(2, 6), d: today(), rev: 0, ...e}); store.set("err", l); }
function viewErreurs() {
  setTitle("Carnet d'erreurs");
  const list = store.get("err", []).filter(e => !ef || e.m === ef).slice().reverse();
  let h = `<details class="box" id="addBox"><summary style="font-weight:700;cursor:pointer;min-height:32px">➕ Ajouter une erreur</summary>
    <label>Matière</label><select id="em">${Object.entries(MATS).map(([k, v]) => `<option value="${k}">${v}</option>`).join("")}</select>
    <label>Sujet</label><input type="text" id="es" placeholder="ex. Sensibilité d'une obligation, annale 2025">
    <label>Ce que j'ai raté</label><textarea id="er"></textarea>
    <label>La bonne réponse</label><textarea id="eb"></textarea>
    <button class="btn big pri" id="esave" style="margin-top:10px">Enregistrer</button></details>`;
  h += matChips(ef, "ef");
  h += `<p class="small mut">${list.length} erreur(s). Relis-les avant l'examen : touche « Voir la bonne réponse », puis « Revue ✓ ».</p>`;
  list.forEach(e => {
    h += `<div class="box err ${e.m}"><div class="row" style="justify-content:space-between"><span><span class="tag ${e.m}">${e.m}</span><b>${esc(e.sujet || "(sans sujet)")}</b></span><span class="mut small">${esc(e.d)}${e.rev ? " · revue " + e.rev + "×" : ""}</span></div>
      <p style="margin:8px 0">❌ ${esc(e.rate)}</p>
      <details><summary class="small" style="cursor:pointer;font-weight:600;min-height:32px">Voir la bonne réponse</summary><div class="ans">✅ ${esc(e.bonne)}</div></details>
      <div class="row" style="margin-top:8px"><button class="btn sm ok" data-rev="${e.id}">Revue ✓</button><button class="btn sm" data-del="${e.id}">Supprimer</button></div></div>`;
  });
  V().innerHTML = h;
  if (ef) $("#em").value = ef;
  $("#esave").onclick = () => {
    const e = {m: $("#em").value, sujet: $("#es").value.trim(), rate: $("#er").value.trim(), bonne: $("#eb").value.trim()};
    if (!e.rate && !e.bonne) { toast("Écris au moins ce que tu as raté"); return; }
    addErr(e); toast("Erreur enregistrée"); viewErreurs();
  };
  V().querySelectorAll("[data-ef]").forEach(b => b.onclick = () => { ef = b.dataset.ef; viewErreurs(); });
  V().querySelectorAll("[data-rev]").forEach(b => b.onclick = () => { const l = store.get("err", []); const x = l.find(e => e.id === b.dataset.rev); if (x) { x.rev = (x.rev || 0) + 1; x.lastRev = today(); } store.set("err", l); toast("Notée comme revue"); viewErreurs(); });
  V().querySelectorAll("[data-del]").forEach(b => b.onclick = () => { if (!confirm("Supprimer cette erreur ?")) return; store.set("err", store.get("err", []).filter(e => e.id !== b.dataset.del)); viewErreurs(); });
}

/* =========================================================
   6. CHRONO D'EXAMEN
   ========================================================= */
let tick = null, wake = null, audio = null;
function stopChronoTick() { clearInterval(tick); tick = null; }
function chronoState() { return store.get("chrono", null); }
function remaining(c) { return c.paused != null ? c.paused : Math.max(0, c.end - Date.now()); }
function fmtT(ms) { const s = Math.ceil(ms / 1000), h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), ss = s % 60; return (h ? h + ":" + pad(m) : m) + ":" + pad(ss); }
function viewChrono() {
  setTitle("Chrono d'examen");
  const c = chronoState();
  if (!c) {
    V().innerHTML = `<p class="mut">Choisis la durée. Une alerte sonne (et vibre) à 15 minutes de la fin.</p>
    <div class="grid2"><button class="btn big pri" data-min="180">3 h<br><span class="small">épreuve entière</span></button><button class="btn big pri" data-min="105">1 h 45<br><span class="small">un gros dossier</span></button>
    <button class="btn big pri" data-min="60">1 h<br><span class="small">un dossier</span></button><button class="btn big" id="free">Durée libre</button></div>
    <div id="freeBox" hidden class="box"><label>Durée en minutes</label><input type="number" id="fmin" min="1" max="600" value="90" inputmode="numeric"><button class="btn big pri" id="fgo" style="margin-top:10px">Démarrer</button></div>
    <p class="small mut">Conseil : laisse l'écran allumé pendant l'épreuve blanche (l'appli essaie de l'empêcher de s'éteindre). Si l'écran se verrouille, le temps continue d'être compté.</p>`;
    V().querySelectorAll("[data-min]").forEach(b => b.onclick = () => startChrono(+b.dataset.min));
    $("#free").onclick = () => { $("#freeBox").hidden = false; $("#fmin").focus(); };
    $("#fgo").onclick = () => { const m = +$("#fmin").value; if (m > 0) startChrono(m); };
    return;
  }
  V().innerHTML = `<div class="box" style="text-align:center"><div class="mut">Épreuve de ${fmtT(c.total)}</div><div class="clock" id="clk"></div><div class="bar"><i id="cbar"></i></div><div id="cmsg" style="margin-top:12px"></div></div>
  <div class="grid2"><button class="btn big pri" id="pp"></button><button class="btn big" id="cstop">Terminer</button></div>`;
  $("#pp").onclick = () => { const c = chronoState(); if (c.paused != null) { c.end = Date.now() + c.paused; c.paused = null; keepAwake(); } else { c.paused = remaining(c); } store.set("chrono", c); drawClock(); };
  $("#cstop").onclick = () => { if (!confirm("Arrêter le chrono ?")) return; store.set("chrono", null); releaseWake(); viewChrono(); };
  drawClock(); stopChronoTick(); tick = setInterval(drawClock, 500); keepAwake();
}
function startChrono(min) {
  try { audio = audio || new (window.AudioContext || window.webkitAudioContext)(); audio.resume(); } catch (e) {}
  if ("Notification" in window && Notification.permission === "default") Notification.requestPermission().catch(() => {});
  store.set("chrono", {total: min * 60000, end: Date.now() + min * 60000, paused: null, a15: min <= 15, a0: false});
  viewChrono();
}
function drawClock() {
  const c = chronoState(); if (!c || !$("#clk")) return;
  const r = remaining(c);
  $("#clk").textContent = fmtT(r);
  $("#clk").classList.toggle("warn", r <= 15 * 60000);
  $("#cbar").style.width = (100 - r / c.total * 100) + "%";
  $("#pp").textContent = c.paused != null ? "▶ Reprendre" : "⏸ Pause";
  if (!c.a15 && r <= 15 * 60000 && r > 0) { c.a15 = true; store.set("chrono", c); ring("Plus que 15 minutes ! Relis-toi et termine les calculs posés."); }
  if (!c.a0 && r <= 0) { c.a0 = true; store.set("chrono", c); ring("Temps écoulé : pose ton stylo."); releaseWake(); }
  $("#cmsg").innerHTML = r <= 0 ? `<div class="alert15">⏰ Temps écoulé</div>` : r <= 15 * 60000 ? `<div class="alert15">⚠️ Moins de 15 minutes</div>` : c.paused != null ? `<span class="mut">En pause</span>` : "";
}
function ring(msg) {
  toast(msg);
  try { navigator.vibrate && navigator.vibrate([600, 250, 600, 250, 900]); } catch (e) {}
  try {
    audio = audio || new (window.AudioContext || window.webkitAudioContext)();
    [0, .5, 1].forEach(t => { const o = audio.createOscillator(), g = audio.createGain(); o.frequency.value = 880; o.connect(g); g.connect(audio.destination); g.gain.setValueAtTime(.25, audio.currentTime + t); g.gain.exponentialRampToValueAtTime(.001, audio.currentTime + t + .4); o.start(audio.currentTime + t); o.stop(audio.currentTime + t + .42); });
  } catch (e) {}
  try { if ("Notification" in window && Notification.permission === "granted") navigator.serviceWorker?.ready.then(r => r.showNotification("Chrono d'examen", {body: msg, icon: "icons/icon-192.png", vibrate: [500, 200, 500]})); } catch (e) {}
}
async function keepAwake() { try { if ("wakeLock" in navigator && !wake) { wake = await navigator.wakeLock.request("screen"); wake.addEventListener("release", () => wake = null); } } catch (e) {} }
function releaseWake() { try { wake && wake.release(); } catch (e) {} wake = null; }
document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible" && location.hash === "#chrono") { const c = chronoState(); if (c && c.paused == null && remaining(c) > 0) keepAwake(); drawClock(); } });

/* =========================================================
   RÉGLAGES : progression, thème, installation
   ========================================================= */
let installEvt = null;
window.addEventListener("beforeinstallprompt", e => { e.preventDefault(); installEvt = e; });
function exportCode() {
  const data = {};
  for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k.startsWith(PREFIX) && !["chrono", "theme"].includes(k.slice(PREFIX.length))) data[k.slice(PREFIX.length)] = JSON.parse(localStorage.getItem(k)); }
  const json = JSON.stringify({v: 1, app: "rs1", date: new Date().toISOString(), data});
  return "RS1-" + btoa(unescape(encodeURIComponent(json)));
}
function importCode(code) {
  code = code.trim().replace(/\s+/g, "");
  if (!code.startsWith("RS1-")) throw new Error("Ce n'est pas un code de l'appli (il doit commencer par RS1-).");
  const obj = JSON.parse(decodeURIComponent(escape(atob(code.slice(4)))));
  if (obj.app !== "rs1" || !obj.data) throw new Error("Code illisible.");
  Object.keys(localStorage).filter(k => k.startsWith(PREFIX) && k !== PREFIX + "theme").forEach(k => localStorage.removeItem(k));
  Object.entries(obj.data).forEach(([k, v]) => localStorage.setItem(PREFIX + k, JSON.stringify(v)));
  return obj.date;
}
function viewReglages() {
  setTitle("Réglages", true);
  const th = localStorage.getItem(PREFIX + "theme") || "auto";
  const standalone = matchMedia("(display-mode: standalone)").matches || navigator.standalone;
  const ios = /iphone|ipad|ipod/i.test(navigator.userAgent);
  const nC = allCards().length, nQ = allQ().length;
  V().innerHTML = `<h2>Ma progression</h2>
  <div class="box"><p style="margin-top:0">Ta progression (séances, cartes, QCM, carnet) est enregistrée <b>sur cet appareil uniquement</b>. Pour la passer du téléphone au PC (ou l'inverse) :</p>
  <ol class="small"><li>sur l'appareil de départ : « Exporter », puis colle le code dans un message à toi-même ;</li><li>sur l'autre appareil : colle le code ci-dessous, puis « Importer ».</li></ol>
  <button class="btn big pri" id="exp">⬆ Exporter ma progression</button>
  <textarea id="code" placeholder="Le code apparaît ici, ou colle ici un code à importer" style="margin-top:10px;font-family:monospace;font-size:.8rem"></textarea>
  <div class="grid2" style="margin-top:8px"><button class="btn" id="copy">Copier</button><button class="btn" id="imp">⬇ Importer</button></div>
  <p class="small mut">L'import remplace la progression de cet appareil.</p></div>
  <h2>Affichage</h2>${chips([["auto", "Automatique"], ["light", "Clair"], ["dark", "Sombre"]], th, "th")}
  <h2>Installer sur le téléphone</h2><div class="box">${standalone ? "✓ L'appli est installée." :
    installEvt ? `<button class="btn big pri" id="inst">📲 Installer l'appli</button>` :
    ios ? "Sur iPhone : ouvre ce site dans <b>Safari</b>, touche le bouton <b>Partager</b> (carré avec une flèche), puis <b>« Sur l'écran d'accueil »</b>." :
    "Sur Android (Chrome) : menu <b>⋮</b> puis <b>« Installer l'application »</b> ou « Ajouter à l'écran d'accueil »."}
  <p class="small mut">Une fois ouverte une première fois, l'appli marche sans connexion.</p></div>
  <h2>À propos</h2><p class="small mut">Version ${APP_VERSION} · ${nC} cartes · ${nQ} questions · ${DB.fiches.length} fiches. Contenu : fiches reformulées à partir des cours et des corrigés, avec les numéros de pages ; ce qui ne vient pas des cours est marqué [proposition personnelle].</p>
  <button class="btn sm" id="upd">Rechercher une mise à jour</button>`;
  $("#exp").onclick = () => { $("#code").value = exportCode(); $("#code").select(); toast("Code prêt : copie-le"); };
  $("#copy").onclick = async () => { const v = $("#code").value || exportCode(); $("#code").value = v; try { await navigator.clipboard.writeText(v); toast("Code copié"); } catch (e) { $("#code").select(); document.execCommand("copy"); toast("Code copié"); } };
  $("#imp").onclick = () => { const v = $("#code").value; if (!v.trim()) { toast("Colle d'abord un code"); return; } if (!confirm("Remplacer la progression de cet appareil par celle du code ?")) return; try { const d = importCode(v); toast("Progression importée (" + (d ? d.slice(0, 10) : "") + ")"); setTimeout(() => location.hash = "#agenda", 600); } catch (e) { alert(e.message || "Code invalide"); } };
  V().querySelectorAll("[data-th]").forEach(b => b.onclick = () => { localStorage.setItem(PREFIX + "theme", b.dataset.th); if (b.dataset.th === "auto") delete document.documentElement.dataset.theme; else document.documentElement.dataset.theme = b.dataset.th; viewReglages(); });
  $("#inst") && ($("#inst").onclick = async () => { installEvt.prompt(); await installEvt.userChoice; installEvt = null; viewReglages(); });
  $("#upd").onclick = async () => { try { const r = await navigator.serviceWorker.getRegistration(); await r?.update(); toast("Vérifié. Si une mise à jour existe, elle s'appliquera au prochain lancement."); } catch (e) { toast("Impossible hors ligne"); } };
}

/* ---------- démarrage ---------- */
function netState() { $("#offline").hidden = navigator.onLine; }
window.addEventListener("online", netState); window.addEventListener("offline", netState);
window.addEventListener("hashchange", route);
(async () => {
  netState();
  try { await loadData(); } catch (e) { V().innerHTML = `<div class="box">Impossible de charger les données. Ouvre l'appli une première fois avec une connexion internet.</div>`; return; }
  route();
  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("sw.js").then(reg => {
      reg.addEventListener("updatefound", () => {
        const w = reg.installing;
        w && w.addEventListener("statechange", () => { if (w.state === "installed" && navigator.serviceWorker.controller) toast("Mise à jour installée : elle s'affichera au prochain lancement."); });
      });
    }).catch(() => {});
  }
})();
