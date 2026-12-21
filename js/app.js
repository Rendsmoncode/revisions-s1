/* Révisions S1 – appli de révision hors ligne (sans framework) – v2 */
"use strict";
const APP_VERSION = "5.3.1";
/* Deux interfaces : « admin » (tout) et « classe » (fiches + ce qui a le plus de chances de tomber) */
const CLASSE = window.RS1_MODE === "classe";
const BASE = CLASSE ? "../" : "";
const PERSO = ["mode", "horaires"];                          // fiches personnelles, jamais montrées à la classe
const PROBA = ["formules-fin", "prio-fin", "prio-cdg", "prio-msi", "v13", "v15"]; // les plus probables à l'examen
const MATS = {FIN:"Finance", CDG:"Contrôle de gestion", MSI:"Management des SI"};
const EXAMS = [["2027-01-13", "Finance + CDG", "FIN"], ["2027-01-15", "MSI", "MSI"]];
const $ = (s, el = document) => el.querySelector(s);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const pad = n => String(n).padStart(2, "0");
const isoOf = d => d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
const today = () => isoOf(new Date());
const addDays = (iso, n) => { const d = new Date(iso + "T12:00:00"); d.setDate(d.getDate() + n); return isoOf(d); };
const daysTo = iso => Math.round((new Date(iso + "T12:00:00") - new Date(today() + "T12:00:00")) / 864e5);
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

/* ---------- icônes ---------- */
const IC = {
  home:'<path d="M3.5 10.2 12 3.5l8.5 6.7V19a2 2 0 0 1-2 2h-4v-6h-5v6h-4a2 2 0 0 1-2-2z"/>',
  cal:'<rect x="3" y="4.5" width="18" height="16.5" rx="4"/><path d="M3 9.5h18M8 2.5v4M16 2.5v4"/><path d="M7.5 13.5h.01M12 13.5h.01M16.5 13.5h.01M7.5 17h.01M12 17h.01"/>',
  book:'<path d="M12 6.5C10 5 7.5 4.5 3.5 4.5v14c4 0 6.5.5 8.5 2 2-1.5 4.5-2 8.5-2v-14c-4 0-6.5.5-8.5 2z"/><path d="M12 6.5v14"/>',
  cards:'<rect x="7.5" y="3" width="13.5" height="15" rx="3"/><path d="M4 7.5V18a3 3 0 0 0 3 3h10"/><path d="M11 8.5h6.5M11 12h4"/>',
  qcm:'<circle cx="12" cy="12" r="9"/><path d="m8.2 12.3 2.6 2.6 5-5.4"/>',
  err:'<path d="M5 4.5A1.5 1.5 0 0 1 6.5 3H15l4 4v12.5a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 5 19.5z"/><path d="M15 3v4h4"/><path d="m9.5 11 5 5M14.5 11l-5 5"/>',
  clock:'<circle cx="12" cy="13.5" r="7.5"/><path d="M12 10v3.5l2.4 1.6M9.5 2.5h5M18.5 6l1.5-1.5"/>',
  gear:'<path d="M4 7h9M17 7h3M4 12h3M11 12h9M4 17h11M19 17h1"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="12" r="2"/><circle cx="17" cy="17" r="2"/>',
  sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M4.6 4.6l1.4 1.4M18 18l1.4 1.4M2.5 12h2M19.5 12h2M4.6 19.4 6 18M18 6l1.4-1.4"/>',
  moon:'<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>',
  back:'<path d="M15 5l-7 7 7 7"/>',
  arrow:'<path d="M5 12h14M13 6l6 6-6 6"/>',
  chev:'<path d="m9 5 7 7-7 7"/>',
  check:'<path d="m5 12.5 4.5 4.5L19 7.5"/>',
  x:'<path d="M6 6l12 12M18 6 6 18"/>',
  search:'<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
  open:'<path d="M2.5 5.5h6A3.5 3.5 0 0 1 12 9v11a2.5 2.5 0 0 0-2.5-2.5h-7zM21.5 5.5h-6A3.5 3.5 0 0 0 12 9v11a2.5 2.5 0 0 1 2.5-2.5h7z"/>',
  info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5.5M12 7.8v.01"/>',
  play:'<path d="M8 5.5v13l10.5-6.5z"/>',
  pause:'<path d="M9 5.5v13M15 5.5v13"/>',
  plus:'<path d="M12 5v14M5 12h14"/>',
  flip:'<path d="M4 12a8 8 0 0 1 14-5.3L20 9M20 4v5h-5M20 12a8 8 0 0 1-14 5.3L4 15M4 20v-5h5"/>',
  cap:'<path d="M2.5 9 12 4.5 21.5 9 12 13.5z"/><path d="M6.5 11v5c3 2.5 8 2.5 11 0v-5M21.5 9v5"/>',
  fin:'<path d="M3.5 17 9 11.5l4 4 7.5-7.5"/><path d="M15 8h5.5v5.5"/>',
  cdg:'<path d="M4 16.5a8 8 0 1 1 16 0"/><path d="m12 16.5 4.5-5"/><circle cx="12" cy="16.5" r="1.4"/>',
  msi:'<rect x="3" y="3.5" width="7" height="7" rx="2"/><rect x="14" y="3.5" width="7" height="7" rx="2"/><rect x="8.5" y="14" width="7" height="7" rx="2"/><path d="M6.5 10.5v2h11v-2M12 12.5V14"/>',
  rest:'<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/><path d="M16 3.5h3l-3 3.5h3"/>',
  flag:'<path d="M5 21V4M5 4.5c5-3 9 3 14 0v9c-5 3-9-3-14 0"/>',
  bolt:'<path d="M13 2.5 4.5 13.5H12l-1 8 8.5-11H12z"/>',
  up:'<path d="M12 19V5M6 11l6-6 6 6"/>', down:'<path d="M12 5v14M6 13l6 6 6-6"/>',
  copy:'<rect x="8" y="8" width="12" height="12" rx="3"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>',
  phone:'<rect x="6.5" y="2.5" width="11" height="19" rx="3"/><path d="M11 18.5h2"/>',
  refresh:'<path d="M20 12a8 8 0 1 1-2.3-5.7L20 8.5M20 3.5v5h-5"/>',
  trophy:'<path d="M8 4h8v5a4 4 0 0 1-8 0zM8 6H4.5a3.5 3.5 0 0 0 3.6 4M16 6h3.5a3.5 3.5 0 0 1-3.6 4M12 13v4M8.5 21h7M9.5 17h5v4h-5z"/>',
  trash:'<path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V4h6v3"/>'
};
const ic = (n, cls = "") => `<svg class="ico${cls ? " " + cls : ""}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[n] || ""}</svg>`;
const MATIC = {FIN:["fin","c-blue"], CDG:["cdg","c-violet"], MSI:["msi","c-green"], EX:["cap","c-pink"], OFF:["rest","c-sky"]};
const bdg = (n, col = "", size = "") => `<span class="bdg ${col} ${size}">${ic(n)}</span>`;
const matB = (m, size = "") => { const x = MATIC[m] || ["info", ""]; return bdg(x[0], x[1], size); };
const PG = html => `<div class="pg">${ic("open")}<span>${html}</span></div>`;
const LOGO = '<svg viewBox="-37 -24 74 48" aria-hidden="true"><path d="M-4.5,-5.5C-12,-13.5 -26,-19 -30.5,-12C-34,-5 -33,6 -29.5,12.5C-25,19.5 -12,13.5 -4.5,5.5L4.5,5.5C12,13.5 25,19.5 29.5,12.5C33,6 34,-5 30.5,-12C26,-19 12,-13.5 4.5,-5.5Z" fill="#d62828" style="stroke:#111;stroke-width:3;stroke-linejoin:round"/><path d="M-8,-1.5Q-16,-3.0 -22,-9.9M-8,1.5Q-16,3.0 -22,9.9M8,-1.5Q16,-3.0 22,-9.9M8,1.5Q16,3.0 22,9.9" fill="none" style="stroke:#111;stroke-width:.8;stroke-linecap:round"/><circle r="6.2" fill="#b51d1d" style="stroke:#111;stroke-width:2"/><text x="-19.5" y="6" text-anchor="middle" font-family="Archivo Black,sans-serif" font-size="17" fill="#fff" style="stroke:#111;stroke-width:3;paint-order:stroke;stroke-linejoin:round">R</text><text x="19.5" y="6" text-anchor="middle" font-family="Archivo Black,sans-serif" font-size="17" fill="#fff" style="stroke:#111;stroke-width:3;paint-order:stroke;stroke-linejoin:round">C</text></svg>';

/* ---------- stockage local ---------- */
let PREFIX = CLASSE ? "rs1c." : "rs1.";
let USER = null, ADMIN = false, PRIV = null;
const store = {
  get(k, def) { try { const v = localStorage.getItem(PREFIX + k); return v == null ? def : JSON.parse(v); } catch (e) { return def; } },
  set(k, v) { try { localStorage.setItem(PREFIX + k, JSON.stringify(v)); } catch (e) { toast("Mémoire du téléphone pleine ?"); } }
};

/* ---------- données ---------- */
const DB = {agenda:{}, fiches:[], mats:{}};
async function getJSON(url) { const r = await fetch(url); if (!r.ok) throw new Error(url); return r.json(); }
async function loadData() {
  const [idx, agenda, fiches] = await Promise.all([getJSON(BASE + "data/index.json"), {}, getJSON(BASE + "data/fiches.json")]);
  if (ADMIN && PRIV) { DB.agenda = PRIV.agenda; DB.fiches = [...PRIV.fiches, ...fiches]; }
  else { DB.agenda = Object.fromEntries(EXAMS.map(([d, l, m]) => [d, {p: "Partiels", h: "journée", ex: 1, n: "Partiels : " + l + ". Bon courage !", s: [["EX", "journée", "Partiels de " + l + "."]]}])); DB.fiches = fiches; }
  for (const f of idx.matieres) {
    try { const d = await getJSON(BASE + "data/" + f + ".json"); if (CLASSE) d.cartes = d.cartes.filter(c => c.prio === 1); DB.mats[d.m] = d; } catch (e) { console.warn(e); }
  }
}
const allCards = () => Object.values(DB.mats).flatMap(m => m.cartes.map(c => ({...c, m:m.m})));
const allQ = () => Object.values(DB.mats).flatMap(m => m.qcm.map(q => ({...q, m:m.m})));
const chapName = (m, ch) => (DB.mats[m]?.chapitres.find(c => c.id === ch) || {}).t || ch;

/* ---------- interface commune ---------- */
let toastT;
function toast(msg) { const t = $("#toast"); t.textContent = msg; t.classList.add("on"); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove("on"), 2400); }
function setTitle(t, back, sub = "") { $("#title").textContent = t; $("#sub").textContent = sub; $("#back").hidden = !back; document.title = t + " · Révisions S1"; }
function chips(list, cur, name) {
  return '<div class="chips">' + list.map(([v, l, c]) => `<button class="chip${v === cur ? " on" : ""}${c ? " " + c : ""}" data-${name}="${esc(v)}">${c ? "<i></i>" : ""}${esc(l)}</button>`).join("") + "</div>";
}
function matChips(cur, name = "mat") {
  return chips([["", "Toutes"], ...Object.keys(DB.mats).map(m => [m, MATS[m] || m, m])], cur, name);
}
const field = (label, inner) => `<div class="field"><span class="lab">${label}</span>${inner}</div>`;
const head = (icon, col, title, sub) => `<div class="head">${bdg(icon, col, "l")}<div><h2>${title}</h2>${sub ? `<p>${sub}</p>` : ""}</div></div>`;
function donut(pct, label, sub, size = 120) {
  const r = 50, c = 2 * Math.PI * r;
  return `<div class="donut" style="--s:${size}px"><svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="${r}" class="trk"/><circle cx="60" cy="60" r="${r}" class="val" stroke-dasharray="${c.toFixed(1)}" stroke-dashoffset="${(c * (1 - Math.max(0, Math.min(100, pct)) / 100)).toFixed(1)}"/></svg><div class="c"><b>${label}</b>${sub ? `<span>${sub}</span>` : ""}</div></div>`;
}
const V = () => $("#view");
const MN = ["janvier","février","mars","avril","mai","juin","juillet","août","septembre","octobre","novembre","décembre"];
const DN = ["dimanche","lundi","mardi","mercredi","jeudi","vendredi","samedi"];
function fmtDay(k) { const d = new Date(k + "T12:00:00"); return DN[d.getDay()] + " " + d.getDate() + " " + MN[d.getMonth()]; }
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
const jLabel = j => j < 0 ? "Passé" : j === 0 ? "Jour J" : "J−" + j;

/* ---------- navigation ---------- */
const NAV = CLASSE ? [["accueil","Accueil","home","c-sky",1],["probables","Probables","flag","c-pink",1],["fiches","Fiches","book","c-violet",1],["cartes","Cartes","cards","c-green",1]] : [["accueil","Accueil","home","c-sky",1],["agenda","Agenda","cal","c-blue",1],["fiches","Fiches","book","c-violet",1],["cartes","Cartes","cards","c-green",1],["qcm","QCM","qcm","c-amber",1],["proba","Probabilités","flag","c-pink",0],["erreurs","Carnet d'erreurs","err","c-pink",0],["chrono","Chrono d'examen","clock","c-sky",0]];
function buildNav() {
  $("#sidenav").innerHTML = NAV.map(([r, l, i, c]) => `<a href="#${r}" data-r="${r}">${bdg(i, c, "s")}<span>${l}</span></a>`).join("") + `<hr><a href="#reglages" data-r="reglages">${bdg("gear", "", "s")}<span>Réglages</span></a>`;
  $("#tabs").innerHTML = NAV.filter(n => n[4]).map(([r, l, i]) => `<a href="#${r}" data-r="${r}">${ic(i)}<span>${l}</span></a>`).join("");
  if (CLASSE) $(".bt small").textContent = "Master CCA · classe";
  $("#logo1").innerHTML = LOGO; $("#logo2").innerHTML = LOGO;
  $("#back").innerHTML = ic("back"); $("#gear").innerHTML = ic("gear");
  const e = EXAMS.find(([d]) => daysTo(d) >= 0);
  $("#sidefoot").innerHTML = e ? `<div class="mini"><span class="lab">Prochain partiel</span><b>${jLabel(daysTo(e[0]))}</b><span>${esc(e[1])} · ${esc(fmtDay(e[0]))}</span></div>` : "";
}
let routes = CLASSE ? {accueil: viewAccueilClasse, probables: viewProbables, fiches: viewFiches, fiche: viewFiche, cartes: viewCartes, reglages: viewReglages} : {accueil: viewAccueil, agenda: viewAgenda, fiches: viewFiches, fiche: viewFiche, cartes: viewCartes, qcm: viewQcm, erreurs: viewErreurs, chrono: viewChrono, reglages: viewReglages};
let enterT;
function route() {
  const [r, arg] = (location.hash.slice(1) || "accueil").split("/");
  const key = routes[r] ? r : "accueil", nav = key === "fiche" ? "fiches" : key;
  document.querySelectorAll("#tabs a, #sidenav a").forEach(a => a.classList.toggle("on", a.dataset.r === nav));
  if (key !== "chrono") stopChronoTick();
  document.body.classList.toggle("home", key === "accueil");
  routes[key](decodeURIComponent(arg || ""));
  const v = V(); v.classList.remove("enter"); void v.offsetWidth; v.classList.add("enter");
  clearTimeout(enterT); enterT = setTimeout(() => v.classList.remove("enter"), 1000);
  window.scrollTo(0, 0);
}
$("#back").onclick = () => history.length > 1 ? history.back() : (location.hash = "#accueil");
$("#gear").onclick = () => location.hash = "#reglages";
function curTheme() { return document.documentElement.dataset.theme || (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"); }
function themeUI() {
  const d = curTheme() === "dark";
  $("#themebtn").innerHTML = ic(d ? "sun" : "moon"); $("#themebtn").title = d ? "Passer en mode clair" : "Passer en mode sombre";
  document.querySelectorAll('meta[name="theme-color"]').forEach(m => m.content = d ? "#14120f" : "#f7f2e9");
}
$("#themebtn").onclick = () => { const n = curTheme() === "dark" ? "light" : "dark"; document.documentElement.dataset.theme = n; localStorage.setItem(PREFIX + "theme", n); themeUI(); if (location.hash === "#reglages") viewReglages(); };
function toggleDone(k) { const d = store.get("done", {}); if (d[k]) delete d[k]; else d[k] = 1; store.set("done", d); if (d[k]) toast("Bravo, séance cochée !"); }
function slotHTML(s) {
  const lbl = s[0] === "EX" ? "Examen" : s[0] === "OFF" ? "Repos" : MATS[s[0]] || s[0];
  return `<div class="slot ${s[0]}"><div class="sh"><span class="tag ${s[0]}">${esc(lbl)}</span><span class="t">${esc(s[1])}</span></div><div class="sx">${esc(s[2])}</div>${s[3] ? PG(s[3]) : ""}</div>`;
}

/* =========================================================
   0. ACCUEIL
   ========================================================= */
function viewAccueil() {
  const D = DB.agenda, t = today(), done = store.get("done", {});
  setTitle("Aujourd'hui", false, cap(fmtDay(t)));
  const focus = D[t] ? t : (Object.keys(D).find(k => k >= t) || t), info = D[focus];
  const st = store.get("leitner", {}), cards = allCards(), due = cards.filter(c => st[c.id] && st[c.id].d <= t).length;
  const hist = store.get("qhist", []), avg = hist.length ? Math.round(hist.reduce((p, x) => p + x.s / x.n, 0) / hist.length * 100) : null;
  const errs = store.get("err", []), ch = store.get("chrono", null);
  const ex = EXAMS.map(([d, l]) => [daysTo(d), l]).filter(([j]) => j >= 0);
  const hr = new Date().getHours();
  let h = `<div class="hello"><div><h1>${hr >= 18 ? "Bonsoir" : "Bonjour"} Ayoub</h1><p>${esc(cap(fmtDay(t)))} · voici ce qui t'attend.</p></div><div class="cds">${ex.length ? ex.map(([j, l]) => `<span class="cd"><b>${j === 0 ? "Jour J" : "J-" + j}</b>${esc(l)}</span>`).join("") : `<span class="cd">Partiels terminés</span>`}</div></div>`;
  // grand panneau : la séance
  const m0 = info && info.s[0] ? info.s[0][0] : "OFF";
  h += `<section class="panel ${m0}"><div class="ph"><div><h2>${focus === t ? "Séance du jour" : "Prochaine séance"}</h2><p>${focus === t ? "Sur quoi te concentrer maintenant" + (info && info.h !== "0" ? " · " + esc(info.h) : "") : esc(cap(fmtDay(focus)))}</p></div>`;
  if (info && info.h !== "0") h += `<button class="btn${done[focus] ? " ok" : ""}" id="tog">${done[focus] ? ic("check") + " Séance faite" : ic("check") + " Marquer comme faite"}</button>`;
  h += `</div>`;
  if (!info) h += `<p class="rest">Rien de prévu.</p>`;
  else if (info.h === "0") h += `<div class="rest">${ic("rest")}<span>Jour de repos. Les cartes mémoire restent là si tu as 5 minutes.</span></div>`;
  else {
    h += `<div class="acts-row">${info.s.map(s => slotHTML(s).replace('class="slot ', 'class="act ')).join("")}</div>`;
    if (info.n) h += `<p class="note">${esc(info.n)}</p>`;
    if (info.f) h += `<div class="go"><a class="btn pri" href="#fiche/${esc(info.f)}">Ouvrir la fiche ${ic("arrow")}</a></div>`;
  }
  h += `</section>`;
  // semaine + programme
  h += `<div class="home-grid"><div><h3 class="sec">Cette semaine</h3><div class="group"><div class="week">`;
  for (let i = 0; i < 7; i++) {
    const k = addDays(t, i), x = D[k], dd = new Date(k + "T12:00:00");
    h += `<button class="wd${i === 0 ? " now" : ""}${x && x.ex ? " exam" : ""}${done[k] ? " done" : ""}" data-k="${k}"${x ? "" : " disabled"} aria-label="${esc(fmtDay(k))}"><span>${DN[dd.getDay()].slice(0, 3)}</span><b>${dd.getDate()}</b><span class="dots">${x ? [...new Set(x.s.map(s => s[0]))].filter(m => m !== "OFF").map(s => `<i class="${s}"></i>`).join("") : ""}</span></button>`;
  }
  h += `</div></div></div><div>`;
  const keys = Object.keys(D).filter(k => D[k].h !== "0");
  h += `<h3 class="sec">Programme</h3><div class="group prog">` + ["FIN", "CDG", "MSI"].map(m => {
    const ks = keys.filter(k => D[k].s.some(s => s[0] === m)), n = ks.filter(k => done[k]).length, p = ks.length ? Math.round(n / ks.length * 100) : 0;
    return `<div class="li ${m}">${matB(m, "s")}<div class="tx"><b>${MATS[m]}</b><div class="bar"><i style="width:${p}%"></i></div></div><span class="val">${n}/${ks.length}</span></div>`;
  }).join("") + `</div></div></div>`;
  // entraînement en cartes
  const tr = (href, i, c, name, sub, val, on) => `<a class="tr ${c}" href="${href}"><div class="top">${bdg(i, c, "s")}<span class="val${on ? " on" : ""}">${val}</span></div><b>${name}</b><span>${sub}</span></a>`;
  h += `<h3 class="sec">S'entraîner</h3><div class="train">`;
  h += tr("#proba", "flag", "c-pink", "Ce qui va tomber", "probabilités par sujet", "", false);
  h += tr("#cartes", "cards", "c-green", "Cartes mémoire", due ? "à revoir aujourd'hui" : `${cards.length} cartes`, due || "", due > 0);
  h += tr("#qcm", "qcm", "c-blue", "QCM", hist.length ? `moyenne sur ${hist.length} quiz` : "style des annales", avg == null ? "" : avg + " %", false);
  h += tr("#erreurs", "err", "c-pink", "Carnet d'erreurs", errs.length ? "à relire avant l'examen" : "vide pour l'instant", errs.length || "", false);
  h += tr("#chrono", "clock", "c-violet", "Chrono d'examen", ch ? (ch.paused != null ? "en pause" : "en cours") : "épreuve blanche", ch ? fmtT(remaining(ch)) : "", !!ch);
  h += `</div>`;
  if (info && info.f && info.h !== "0") h += `<a class="fab" href="#fiche/${esc(info.f)}">${ic("book")} Réviser maintenant</a>`;
  V().innerHTML = h;
  $("#tog") && ($("#tog").onclick = () => { toggleDone(focus); viewAccueil(); });
  V().querySelectorAll(".wd[data-k]").forEach(b => b.onclick = () => { agSel = b.dataset.k; location.hash = "#agenda"; });
}


/* ---------- probabilités (recomptage complet des annales : FIN 8 sujets, CDG 7, MSI 7) ---------- */
// groupes : [titre, sous-titre, [[sujet, nb de sessions, pourquoi / points, pages]]]
const PROBAS = {
  FIN: {n: 8, src: "8 sujets : examens et rattrapages 2023 à 2026", intro: "Toujours 3 dossiers : actifs financiers (42 à 50 pts), projets (21 à 34 pts), évaluation (20 à 34 pts).",
  top: [["Obligations : Trab, valeur, sensibilité", "8 sur 8, et c'est le plus gros dossier (42 à 50 pts)."], ["MEDAF et coût du capital", "8 sur 8, et ça sert aussi dans les dossiers projets et évaluation."], ["CAF, BFRE et flux d'un projet", "8 sur 8, calcul mécanique : des points sûrs."]],
  g: [["Tombe souvent", "4 fois ou plus", [
    ["Obligations : Trab, valeur, sensibilité", 8, "3 à 5 questions chaque année.", "Cours 1 p44-62"],
    ["MEDAF, bêta, alpha de Jensen", 8, "Tombe seul et sert au coût du capital.", "Cours 1 p90-91"],
    ["Flux d'un projet : CAF, taux d'EBE, BFRE", 8, "Le dossier projets est là à chaque session.", ""],
    ["Coût du capital (poser, conditions, prime d'illiquidité)", 8, "À poser, ou à retrouver quand une donnée manque.", ""],
    ["FTDE et valeur terminale", 8, "Le dossier évaluation est là à chaque session.", ""],
    ["Comparables : calcul par les multiples", 8, "Deuxième méthode du dossier évaluation.", ""],
    ["Choix de projets : indépendants, exclusifs, rationnement", 7, "Projets exclusifs : la VAN l'emporte sur le TIR.", ""],
    ["Bêta désendetté / réendetté", 7, "Plus de dette donne un bêta des capitaux propres plus élevé.", ""],
    ["Gordon-Shapiro", 7, "Valeur = D1 / (k − g).", ""],
    ["Placement et valeur acquise", 6, "Intérêts composés, taux équivalent.", ""],
    ["Textes à incohérences sur les obligations", 6, "Coupon couru, pied du coupon, sens taux / prix.", ""],
    ["Risque de taux ou de crédit : quelle obligation choisir", 5, "", ""],
    ["Choisir entre actions : diversification, corrélation, CV", 5, "", ""],
    ["Analyse graphique, fondamentale, arbitrage", 5, "Questions de cours rapides.", ""],
    ["OCA (obligations convertibles)", 5, "", ""],
    ["Notation : investment grade, high yield", 4, "", ""],
    ["Erreurs sur l'écart-type et la variance", 4, "Écart-type en n − 1.", ""],
    ["ETF, gestion passive ou active", 4, "", ""],
    ["Limites des comparables", 4, "2 limites à citer.", ""]]],
  ["Tombe parfois", "1 à 3 fois", [
    ["Deux justifications de l'intérêt", 3, "", ""],
    ["Rendement ou rentabilité d'une action", 3, "", ""],
    ["Textes à incohérences sur les actions", 3, "", ""],
    ["TIR irréaliste, TIR global", 3, "", ""],
    ["Poser une VAN", 3, "", ""],
    ["Inconvénients de la méthode des FTDE", 3, "", ""],
    ["Passer du PER au taux de rentabilité", 3, "", ""],
    ["ANCC (actif net comptable corrigé)", 3, "", ""],
    ["Valeur de marché de la dette, sens des taux", 3, "", ""],
    ["Valeur d'un actif selon la date du 1er revenu", 2, "", ""],
    ["Risques d'une augmentation de capital", 2, "", ""],
    ["Primes et décotes (liquidité, capitalisation)", 2, "", ""],
    ["Courbe des taux", 1, "", ""],
    ["Leviers opérationnel et financier, effet sur le bêta", 1, "", ""],
    ["Méthode mixte, valeur de rendement", 1, "", ""],
    ["Poser un TIR", 1, "", ""]]],
  ["Jamais tombé", "impasse possible", [
    ["Fintechs, crowdfunding, blockchain, cryptoactifs, trading haute fréquence", 0, "", "Cours 1, partie 1, ch. 5"],
    ["Finance comportementale et anomalies boursières", 0, "", "Cours 1, partie 1, ch. 4"],
    ["Droit préférentiel de souscription (valeur du DPS)", 0, "", "Cours 2, partie 2, ch. 2"],
    ["OBSA (bons de souscription)", 0, "", "Cours 2, partie 2, ch. 2"],
    ["Financements internes : autofinancement, dividendes", 0, "", "Cours 2, partie 2, ch. 2"],
    ["Évaluation immobilière et des start-up", 0, "", "Cours 2, partie 3, ch. 5"]]]]},
  CDG: {n: 7, src: "7 sujets : examens 2023 à 2026, rattrapages 2023 à 2025", intro: "Un gros dossier rédigé (60 à 70 % des points) et un dossier de calcul (5 à 15 pts) dont le type change chaque année.",
  top: [["Segmentation stratégique (DAS)", "6 sur 7, et facile à appliquer au cas."], ["Mintzberg : coalitions et configuration", "Configuration 6 sur 7, coalitions 5 sur 7 : souvent dans la même question."], ["PESTEL et RSE / loi Pacte", "6 sur 7 chacun : de la récitation, des points rapides."]],
  g: [["Tombe souvent", "4 fois ou plus", [
    ["Un dossier de calcul", 7, "Toujours là, mais le type tourne (voir « parfois »).", "Cours 1 p62-71"],
    ["Segmentation stratégique (DAS)", 6, "", ""],
    ["PESTEL, opportunités et menaces", 6, "Le PESTEL décrit le contexte, pas l'entreprise.", ""],
    ["Configuration de Mintzberg", 6, "", "Cours 1 p108-114"],
    ["RSE, loi Pacte, entreprise à mission, parties prenantes", 6, "", ""],
    ["Diversification, synergies, croissance, Ansoff", 6, "Liée ou non liée, justifiée par le cas.", ""],
    ["Coalitions interne et externe", 5, "", "Cours 1 p108-114"],
    ["Stratégies génériques de Porter", 5, "Coûts, différenciation, focalisation.", ""],
    ["Chaîne de valeur", 5, "", ""],
    ["Modèle de gouvernance", 5, "Familial, actionnarial, partenarial, managérial.", ""],
    ["5 (+1) forces de Porter et facteurs clés de succès", 4, "", ""]]],
  ["Tombe parfois", "1 à 3 fois", [
    ["Calcul : seuil de rentabilité, marge de sécurité, levier", 3, "Le type de calcul le plus fréquent.", ""],
    ["Canvas / business model", 3, "", ""],
    ["Calcul : coûts complets, répartition, marges", 2, "", "Cours 1 p62-71"],
    ["Calcul : écarts sur matières et main-d'œuvre", 2, "", ""],
    ["Segmentation stratégique ou marketing", 2, "", ""],
    ["Les 5 composantes de Mintzberg", 2, "", ""],
    ["Etzioni (types de pouvoir)", 2, "", ""],
    ["Calcul : ROI, ROE, bénéfice résiduel, CMPC", 1, "", ""],
    ["Goold et Campbell (styles de gestion)", 1, "", ""],
    ["Ressources, compétences, forces et faiblesses", 1, "", ""],
    ["Système de direction", 1, "", ""],
    ["Indicateur extra-financier", 1, "", "Cours 1 p178-181"]]],
  ["Jamais tombé", "impasse possible", [
    ["Modes de contrôle et fonction contrôleur de gestion", 0, "", "Cours 1, partie 1, ch. 1"],
    ["Budgets, tableaux de bord, balanced scorecard", 0, "", "Cours 2, partie 2, ch. 3"],
    ["Contrôle interne (COSO), leviers de Simons", 0, "", "Cours 2, partie 2, ch. 3"],
    ["Contrôle des projets", 0, "", "Cours 2, partie 2, ch. 3"],
    ["Externalisation (faire ou faire faire), coopération", 0, "", "Cours 1, partie 3, ch. 2"],
    ["Gestion par les activités (ABC)", 0, "", "Cours 1, partie 3, ch. 3"],
    ["Fonction RH et sa performance", 0, "", "Cours 1, partie 4"]]]]},
  MSI: {n: 7, src: "7 sujets : examens 2023 à 2026, rattrapages 2023 et 2024, examen blanc 2022", intro: "Un cas d'entreprise en 2 ou 3 dossiers (stratégie, projet, DSI), presque toujours avec un ordonnancement chiffré.",
  top: [["Ordonnancement MPM (chemin critique, marges)", "7 sur 7, 11 à 15 pts, et c'est mécanique."], ["DSI : missions, place, organigramme", "7 sur 7."], ["Désalignement et réalignement (SAM)", "6 sur 7."]],
  g: [["Tombe souvent", "4 fois ou plus", [
    ["Ordonnancement MPM ou Gantt : durée, chemin critique, marges", 7, "11 à 15 pts sur un seul exercice.", ""],
    ["DSI : missions, place, rattachement", 7, "RUN / BUILD / VISION.", "Cours 1 p68-79"],
    ["Désalignement prouvé par le cas, puis réalignement", 6, "Modèle SAM : ancrage, pivot, impact.", "Cours 1 p100-105"],
    ["Acteurs et équipes du projet (MOA, MOE, AMOA, comités)", 6, "", "Cours 2 p9-40"],
    ["PGI / ERP : principes, avantages, limites", 5, "", ""],
    ["Étapes d'un projet PGI", 4, "", ""],
    ["Alternatives au PGI : EAI, middleware", 4, "", ""],
    ["Schéma directeur", 4, "", "Cours 1 p116-124"]]],
  ["Tombe parfois", "1 à 3 fois", [
    ["Gouvernance des SI", 3, "", ""],
    ["Fonctionner sans DSI : avantages, risques, solutions", 3, "", ""],
    ["Rôle de l'intégrateur", 3, "", ""],
    ["Profil de risque du projet", 3, "", ""],
    ["Méthodes agiles", 3, "", ""],
    ["Urbanisation, hétérogénéité, strates", 3, "", "Cours 1 p106-115"],
    ["Processus, workflow, approche processus", 3, "", ""],
    ["La recette", 2, "", ""],
    ["Progiciel ou spécifique, choix de l'éditeur, open source", 2, "", ""],
    ["Causes d'échec, résistance au changement", 2, "", ""],
    ["Écarts de coût et de délai, réévaluation du budget", 2, "Écart de coût = CRTE − CPTE ; écart de délai = CPTE − CPTP.", ""],
    ["Fonctionnalités d'un CRM ou d'un SIRH", 2, "", ""],
    ["Base de données, requête SQL", 2, "", ""],
    ["Apports et retombées d'un projet", 2, "", ""],
    ["Maturité numérique", 1, "", "Cours 2 p37-58"],
    ["Intelligence économique", 1, "", ""],
    ["Maintenance", 1, "", ""],
    ["Cartographie du SI", 1, "", ""],
    ["Critères pour recruter un DSI", 1, "", ""]]],
  ["Jamais tombé", "impasse possible", [
    ["Gestion des connaissances", 0, "", "Cours 2, ch. 5"],
    ["Contrats avec les ESN, externalisation, cloud", 0, "", "Cours 2, ch. 4"],
    ["Mesure de la performance informatique, coûts et budgets", 0, "", "Cours 2, ch. 6"],
    ["Audit informatique", 0, "", "Cours 2, ch. 7"],
    ["Qualité du projet", 0, "", "Cours 2, ch. 2"],
    ["Sécurité informatique (jamais en question directe)", 0, "", ""]]]]}
};
let probaM = "FIN";
function viewProba() {
  setTitle("Probabilités", false, "Ce qui a le plus de chances de tomber");
  const P = PROBAS[probaM];
  let h = head("flag", "c-pink", "Ce qui va tomber", `J'ai relu les ${P.n} sujets d'annales et compté combien de fois chaque sujet est tombé. Ce qui tombe souvent a de fortes chances de retomber, mais rien n'est garanti.`);
  h += chips([["FIN", "Finance", "FIN"], ["CDG", "Contrôle de gestion", "CDG"], ["MSI", "MSI", "MSI"]], probaM, "pm");
  h += `<p class="note">${esc(P.intro)}</p>`;
  h += `<section class="panel top3"><div class="ph"><div><h2>Si tu n'as que 2 h</h2><p>Points en jeu × fréquence × facilité [proposition personnelle]</p></div></div><ol>${P.top.map(([t, w]) => `<li><b>${esc(t)}</b><span>${esc(w)}</span></li>`).join("")}</ol></section>`;
  P.g.forEach(([gt, gs, l], gi) => {
    h += `<h3 class="sec">${esc(gt)} <span class="mut">· ${esc(gs)}</span></h3><div class="group proba g${gi + 1} ${probaM}">`;
    h += l.map(([t, n, why, pg]) => `<div class="pr"><div class="pt"><b>${esc(t)}</b><span class="vd v${gi + 1}">${n ? n + " / " + P.n : "0 / " + P.n}</span></div>${gi < 2 ? `<div class="pb"><div class="bar"><i style="width:${Math.round(n / P.n * 100)}%"></i></div></div>` : ""}${why || pg ? `<p>${esc(why)}${pg ? ` <em>(${esc(pg)})</em>` : ""}</p>` : ""}</div>`).join("");
    h += `</div>`;
    if (gi === 2) h += `<p class="small mut">Impasse possible sur ces chapitres, et aussi sur ceux tombés une seule fois, si le temps manque [proposition personnelle]. Une impasse reste un pari : un sujet jamais tombé peut tomber un jour.</p>`;
  });
  h += `<p class="small mut">Source : ${esc(P.src)} (dossier Drive, fichiers « Sujets »), et sommaires des cours pour les chapitres jamais tombés.</p>`;
  V().innerHTML = h;
  V().querySelectorAll("[data-pm]").forEach(b => b.onclick = () => { probaM = b.dataset.pm; viewProba(); });
}

function viewAccueilAmi() {
  const t = today(); setTitle("Accueil", false, cap(fmtDay(t)));
  const st = store.get("leitner", {}), cards = allCards(), due = cards.filter(c => st[c.id] && st[c.id].d <= t).length;
  const hist = store.get("qhist", []), avg = hist.length ? Math.round(hist.reduce((p, x) => p + x.s / x.n, 0) / hist.length * 100) : null;
  const errs = store.get("err", []), ch = store.get("chrono", null), hr = new Date().getHours();
  const ex = EXAMS.map(([d, l]) => [daysTo(d), l]).filter(([j]) => j >= 0);
  let h = `<div class="hello"><div><h1>${hr >= 18 ? "Bonsoir" : "Bonjour"} ${esc(USER)}</h1><p>${esc(cap(fmtDay(t)))} · bonnes révisions.</p></div><div class="cds">${ex.length ? ex.map(([j, l]) => `<span class="cd"><b>${j === 0 ? "Jour J" : "J-" + j}</b>${esc(l)}</span>`).join("") : `<span class="cd">Partiels terminés</span>`}</div></div>`;
  const pick = ["fin", "cdg", "msi", "formules-fin", "prio-fin", "prio-cdg", "prio-msi"].map(id => DB.fiches.find(f => f.id === id)).filter(Boolean);
  h += `<section class="panel"><div class="ph"><div><h2>Par où commencer</h2><p>Les fiches générales et ce qui tombe le plus souvent aux annales</p></div><a class="btn" href="#fiches">Toutes les fiches</a></div><div class="acts-row">`;
  h += pick.map(f => { const m = (f.m || "").split(/\s+/)[0]; return `<a class="act ${m}" href="#fiche/${esc(f.id)}" style="text-decoration:none;color:inherit;min-height:0"><div class="sh"><span class="tag ${m}">${esc(MATS[m] || m)}</span></div><div class="sx"><b>${esc(f.t)}</b></div></a>`; }).join("");
  h += `</div></section>`;
  const tr = (href, i, c, name, sub, val, on) => `<a class="tr ${c}" href="${href}"><div class="top">${bdg(i, c, "s")}<span class="val${on ? " on" : ""}">${val}</span></div><b>${name}</b><span>${sub}</span></a>`;
  h += `<h3 class="sec">S'entraîner</h3><div class="train">`;
  h += tr("#proba", "flag", "c-pink", "Ce qui va tomber", "probabilités par sujet", "", false);
  h += tr("#cartes", "cards", "c-green", "Cartes mémoire", due ? "à revoir aujourd'hui" : `${cards.length} cartes`, due || "", due > 0);
  h += tr("#qcm", "qcm", "c-blue", "QCM", hist.length ? `moyenne sur ${hist.length} quiz` : "style des annales", avg == null ? "" : avg + " %", false);
  h += tr("#erreurs", "err", "c-pink", "Carnet d'erreurs", errs.length ? "à relire avant l'examen" : "vide pour l'instant", errs.length || "", false);
  h += tr("#chrono", "clock", "c-violet", "Chrono d'examen", ch ? (ch.paused != null ? "en pause" : "en cours") : "épreuve blanche", ch ? fmtT(remaining(ch)) : "", !!ch);
  h += `</div><h3 class="sec">Calendrier</h3><a class="tr" href="#agenda" style="max-width:420px"><b>Dates des partiels</b><span>Finance + CDG le mercredi 13 janvier, MSI le vendredi 15 janvier</span></a>`;
  V().innerHTML = h;
}

/* ---------- comptes ---------- */
const USERS = ["Ayoub", "Amine", "Mehdi", "Yanny"];
const sub = globalThis.crypto && crypto.subtle;
const b64e = u => btoa(String.fromCharCode(...new Uint8Array(u))), b64d = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
async function pbkdf(pw, salt, iter) { return sub.importKey("raw", new TextEncoder().encode(pw), "PBKDF2", false, ["deriveKey", "deriveBits"]).then(k => ({k, salt, iter})); }
async function aesKey(pw, salt, iter) { const {k} = await pbkdf(pw); return sub.deriveKey({name: "PBKDF2", salt, iterations: iter, hash: "SHA-256"}, k, {name: "AES-GCM", length: 256}, true, ["decrypt"]); }
async function hashPw(pw, salt) { const {k} = await pbkdf(pw); return b64e(await sub.deriveBits({name: "PBKDF2", salt, iterations: 150000, hash: "SHA-256"}, k, 256)); }
async function openPriv(key) {
  const e = await getJSON("data/prive.enc");
  const pt = await sub.decrypt({name: "AES-GCM", iv: b64d(e.iv)}, key, b64d(e.ct));
  return JSON.parse(new TextDecoder().decode(pt));
}
function asUser(u) { USER = u; ADMIN = u === "Ayoub"; PREFIX = ADMIN ? "rs1." : "rs1.u." + u + "."; }
function logout() { localStorage.removeItem("rs1.user"); localStorage.removeItem("rs1.key"); location.hash = ""; location.reload(); }
async function login() {
  const u = localStorage.getItem("rs1.user");
  if (u === "Ayoub") {
    try { const raw = localStorage.getItem("rs1.key"); const key = await sub.importKey("raw", b64d(raw), "AES-GCM", false, ["decrypt"]); PRIV = await openPriv(key); asUser(u); return; }
    catch (e) { if (!navigator.onLine && localStorage.getItem("rs1.key")) { toast("Hors ligne : ouvre l'appli une fois avec internet"); } localStorage.removeItem("rs1.user"); localStorage.removeItem("rs1.key"); }
  } else if (USERS.includes(u)) { asUser(u); return; }
  return new Promise(done => {
    const box = document.createElement("div"); box.id = "login"; document.body.appendChild(box);
    const names = () => {
      box.innerHTML = `<div class="lg"><span class="logo">${LOGO}</span><h1>Révisions S1</h1><p>Qui es-tu ?</p><div class="who">${USERS.map(n => `<button class="btn" data-u="${n}">${n}</button>`).join("")}</div></div>`;
      box.querySelector(".logo svg path") && 0;
      box.querySelectorAll("[data-u]").forEach(b => b.onclick = () => pw(b.dataset.u));
    };
    const pw = name => {
      const rec = JSON.parse(localStorage.getItem("rs1.pw." + name) || "null"), create = name !== "Ayoub" && !rec;
      box.innerHTML = `<form class="lg"><button type="button" class="lnk" id="lgb">${ic("back")} Changer de nom</button><h1>${esc(name)}</h1><p>${create ? "Première connexion : choisis ton mot de passe." : "Entre ton mot de passe."}</p>
        <input type="password" id="p1" placeholder="Mot de passe" autocomplete="${create ? "new-password" : "current-password"}" required>
        ${create ? `<input type="password" id="p2" placeholder="Retape-le" autocomplete="new-password" required>` : ""}
        <p class="err" id="lge"></p><button class="btn pri big" id="lgo">${create ? "Créer mon compte" : "Se connecter"}</button></form>`;
      const f = box.querySelector("form"), err = m => { box.querySelector("#lge").textContent = m; box.querySelector("#lgo").disabled = false; };
      box.querySelector("#lgb").onclick = names; box.querySelector("#p1").focus();
      f.onsubmit = async ev => {
        ev.preventDefault(); const p = box.querySelector("#p1").value; box.querySelector("#lgo").disabled = true;
        if (!sub) return err("Ouvre le site en https pour te connecter.");
        try {
          if (name === "Ayoub") {
            const e = await getJSON("data/prive.enc"), key = await aesKey(p, b64d(e.salt), e.iter);
            try { PRIV = await openPriv(key); } catch (x) { return err("Mot de passe incorrect."); }
            localStorage.setItem("rs1.key", b64e(await sub.exportKey("raw", key)));
          } else if (create) {
            if (p.length < 4) return err("Au moins 4 caractères.");
            if (p !== box.querySelector("#p2").value) return err("Les deux mots de passe sont différents.");
            const salt = crypto.getRandomValues(new Uint8Array(16));
            localStorage.setItem("rs1.pw." + name, JSON.stringify({s: b64e(salt), h: await hashPw(p, salt)}));
          } else if (await hashPw(p, b64d(rec.s)) !== rec.h) return err("Mot de passe incorrect.");
        } catch (x) { return err("Connexion impossible : vérifie ta connexion internet."); }
        localStorage.setItem("rs1.user", name); asUser(name); box.remove(); done();
      };
    };
    names();
  });
}

/* ---------- interface « classe » ---------- */
const fcard = f => { const ms = f.m ? f.m.split(/\s+/) : [];
  return `<a class="fcard ${ms[0] || ""}" href="#fiche/${esc(f.id)}">${ms.length ? matB(ms[0]) : bdg("info", "c-sky")}<div class="ft">${ms.length ? `<span>${ms.map(m => `<span class="tag ${m}">${m}</span>`).join("")}</span>` : ""}<b>${esc(f.t)}</b><small>${PROBA.includes(f.id) ? "Le plus probable à l'examen" : f.d ? "Séance du " + esc(f.d) : "Fiche générale"}</small></div>${ic("arrow")}</a>`; };
function viewAccueilClasse() {
  const t = today(); setTitle("Accueil", false, cap(fmtDay(t)));
  const next = EXAMS.find(([d]) => daysTo(d) >= 0), j = next ? daysTo(next[0]) : -1;
  const st = store.get("leitner", {}), cards = allCards(), due = cards.filter(c => st[c.id] && st[c.id].d <= t).length, seen = cards.filter(c => st[c.id]).length;
  const prob = PROBA.map(id => DB.fiches.find(f => f.id === id)).filter(Boolean);
  let h = `<section class="hero"><span class="eyebrow"><i></i>Master CCA · révisions du S1</span>`;
  h += next ? (j === 0 ? `<h1 class="display">C'est le <span class="grad">jour J</span>.<br>Bon courage !</h1>` : `<h1 class="display">Plus que <span class="grad">${j} jour${j > 1 ? "s" : ""}</span><br>avant les partiels.</h1>`) : `<h1 class="display">Partiels <span class="grad">terminés</span>.</h1>`;
  h += `<p class="lead">Les fiches de révision et ce qui a le plus de chances de tomber, d'après les annales 2023-2026.</p></section><div class="bento">`;
  h += `<section class="tile t-exams"><div class="th"><span class="lab">Partiels</span></div>` + EXAMS.map(([d, l, m]) => `<div class="ex ${m}">${bdg("cap", m === "FIN" ? "c-blue" : "c-green", "s")}<div><b>${esc(l)}</b><span>${esc(cap(fmtDay(d)))}</span></div><strong>${jLabel(daysTo(d))}</strong></div>`).join("") + `</section>`;
  const tl = (href, i, c, name, num, sub) => `<a class="tile t-link" href="${href}">${bdg(i, c)}<span class="nm">${name}</span><b class="num">${num}</b><span class="mut">${sub}</span><span class="go">${ic("arrow")}</span></a>`;
  h += tl("#probables", "flag", "c-pink", "Les plus probables", prob.length, "fiches priorités");
  h += tl("#fiches", "book", "c-violet", "Fiches", DB.fiches.length, "toutes les fiches");
  h += tl("#cartes", "cards", "c-green", "Cartes mémoire", due || cards.length, due ? "à revoir aujourd'hui" : `essentielles · ${seen} vues`);
  h += `</div><h3 class="sec">À voir en priorité</h3><div class="fgrid">${prob.map(fcard).join("")}</div>`;
  V().innerHTML = h;
}
function viewProbables() {
  setTitle("Les plus probables", false, "D'après les annales 2023-2026");
  const prob = PROBA.map(id => DB.fiches.find(f => f.id === id)).filter(Boolean);
  const ann = DB.fiches.filter(f => /^a\d/.test(f.id));
  V().innerHTML = head("flag", "c-pink", "Les plus probables", "Les sujets qui reviennent le plus souvent aux examens, et ce qu'il faut revoir la veille.")
    + `<div class="fgrid">${prob.map(fcard).join("")}</div>`
    + `<a class="tile t-link" href="#cartes" style="min-height:0">${bdg("cards", "c-green")}<span class="nm">Cartes mémoire essentielles</span><span class="mut">${allCards().length} cartes sur les notions qui tombent le plus</span><span class="go">${ic("arrow")}</span></a>`
    + (ann.length ? `<h3 class="sec">Annales corrigées</h3><div class="fgrid">${ann.map(fcard).join("")}</div>` : "");
}

/* =========================================================
   1. AGENDA
   ========================================================= */
let agSel = null;
function viewAgenda() {
  setTitle("Agenda", false, "Du 15 décembre au 15 janvier");
  const D = DB.agenda, done = store.get("done", {}), t = today();
  if (!agSel || !D[agSel]) agSel = D[t] ? t : (t < "2026-12-15" ? "2026-12-15" : Object.keys(D).filter(k => k <= t).pop() || "2026-12-15");
  if (!D[agSel]) agSel = Object.keys(D)[0];
  const keys = Object.keys(D).filter(k => D[k].h !== "0"), n = keys.filter(k => done[k]).length, pct = keys.length ? Math.round(n / keys.length * 100) : 0;
  let h = `<div class="ag"><div class="ag-cal"><section class="tile ag-head"${ADMIN ? "" : " hidden"}>${bdg("flag", "c-blue")}<div><span class="lab">Avancement</span><b class="num-s">${n} / ${keys.length} séances</b></div><div class="pct grad">${pct} %</div><div class="bar"><i style="width:${pct}%"></i></div></section>`;
  h += `<div class="legend"><span class="tag FIN">Finance</span><span class="tag CDG">Contrôle de gestion</span><span class="tag MSI">MSI</span><span class="tag OFF">Repos</span><span class="tag EX">Partiel</span></div>`;
  h += `<div id="cal"></div></div><div class="ag-side"><div id="detail"></div></div></div>`;
  V().innerHTML = h;
  drawCal(); drawDetail();
}
function drawCal() {
  const D = DB.agenda, done = store.get("done", {}), t = today(); let h = "";
  [[2026, 11], [2027, 0]].forEach(([y, m]) => {
    h += `<section class="tile mon"><div class="th"><h3>${cap(MN[m])} ${y}</h3>${y === 2026 && D[t] ? `<button class="btn sm" id="goToday">Aujourd'hui</button>` : ""}</div><div class="cal">`;
    h += ["lun","mar","mer","jeu","ven","sam","dim"].map(x => `<div class="dow">${x}</div>`).join("");
    const off = (new Date(y, m, 1).getDay() + 6) % 7, last = new Date(y, m + 1, 0).getDate();
    for (let i = 0; i < off; i++) h += `<div class="day empty"></div>`;
    for (let d = 1; d <= last; d++) {
      const k = y + "-" + pad(m + 1) + "-" + pad(d), info = D[k];
      const cls = "day" + (info ? "" : " out") + (info && info.ex ? " exam" : "") + (k === t ? " today" : "") + (k === agSel ? " sel" : "") + (done[k] ? " done" : "");
      const dots = info ? [...new Set(info.s.map(s => s[0]))].map(s => `<i class="${s}"></i>`).join("") : "";
      h += info ? `<button class="${cls}" data-k="${k}"><span class="num">${d}</span><span class="dots">${dots}</span></button>` : `<div class="${cls}"><span class="num">${d}</span></div>`;
    }
    h += "</div></section>";
  });
  $("#cal").innerHTML = h;
  $("#goToday") && ($("#goToday").onclick = () => { agSel = t; drawCal(); drawDetail(); scrollDetail(); });
  $("#cal").querySelectorAll("button.day").forEach(b => b.onclick = () => { agSel = b.dataset.k; drawCal(); drawDetail(); scrollDetail(); });
}
function scrollDetail() { if (innerWidth < 980) $("#detail").scrollIntoView({behavior:"smooth", block:"start"}); }
function drawDetail() {
  const info = DB.agenda[agSel], done = store.get("done", {}), t = today();
  if (!info) { $("#detail").innerHTML = ""; return; }
  const m0 = info.ex ? "EX" : info.h === "0" ? "OFF" : (info.s[0] || ["OFF"])[0];
  let h = `<section class="tile det"><div class="tt">${matB(m0)}<div><h2>${agSel === t ? "Aujourd'hui" : esc(cap(fmtDay(agSel)))}</h2><span>${agSel === t ? esc(cap(fmtDay(agSel))) + " · " : ""}${esc(info.p)} · ${info.h === "0" ? "repos" : esc(info.h) + " de travail"}</span></div></div>`;
  if (info.n) h += `<div class="note">${esc(info.n)}</div>`;
  h += info.s.map(slotHTML).join("");
  h += `<div class="acts">`;
  if (info.f) h += `<a class="btn pri" href="#fiche/${esc(info.f)}">Ouvrir la fiche ${ic("arrow")}</a>`;
  if (ADMIN && info.h !== "0") h += `<button class="btn${done[agSel] ? " ok" : ""}" id="tog">${done[agSel] ? ic("check") + " Séance faite" : "Marquer comme faite"}</button>`;
  h += `</div></section>`;
  $("#detail").innerHTML = h;
  $("#tog") && ($("#tog").onclick = () => { toggleDone(agSel); viewAgenda(); });
}

/* =========================================================
   2. FICHES
   ========================================================= */
let fichFilter = "", fichQ = "";
function viewFiches() {
  setTitle("Fiches", false, DB.fiches.length + " fiches de révision");
  V().innerHTML = head("book", "c-violet", "Fiches de révision", "Une fiche par séance, avec les pages de tes PDF de cours.")
    + `<div class="search">${ic("search")}<input type="search" id="fq" placeholder="Chercher une fiche…" value="${esc(fichQ)}" autocomplete="off"></div>`
    + matChips(fichFilter, "fm") + `<div class="fgrid" id="fl"></div><p class="small mut">N° de page du PDF = n° imprimé en bas de page.</p>`;
  drawFiches();
  $("#fq").oninput = e => { fichQ = e.target.value; drawFiches(); };
  V().querySelectorAll("[data-fm]").forEach(b => b.onclick = () => { fichFilter = b.dataset.fm; viewFiches(); });
}
function drawFiches() {
  const q = fichQ.trim().toLowerCase();
  const l = DB.fiches.filter(f => (!fichFilter || (f.m || "").split(/\s+/).includes(fichFilter)) && (!q || f.t.toLowerCase().includes(q)));
  $("#fl").innerHTML = l.map(f => {
    const ms = f.m ? f.m.split(/\s+/) : [];
    return `<a class="fcard ${ms[0] || ""}" href="#fiche/${esc(f.id)}">${ms.length ? matB(ms[0]) : bdg("info", "c-sky")}<div class="ft">${ms.length ? `<span>${ms.map(m => `<span class="tag ${m}">${m}</span>`).join("")}</span>` : ""}<b>${esc(f.t)}</b><small>${f.d ? "Séance du " + esc(f.d) : "Méthode"}</small></div>${ic("arrow")}</a>`;
  }).join("") || `<div class="tile nothing">${bdg("search", "c-violet")}<span>Aucune fiche ne correspond.</span></div>`;
}
function viewFiche(id) {
  const f = DB.fiches.find(x => x.id === id);
  if (!f) { location.hash = "#fiches"; return; }
  setTitle(f.t, true, f.d ? "Séance du " + f.d : "Fiche");
  const i = DB.fiches.indexOf(f), prev = DB.fiches[i - 1], next = DB.fiches[i + 1], ms = f.m ? f.m.split(/\s+/) : [];
  V().innerHTML = `<div class="fhero">${ms.length ? matB(ms[0]) : bdg("info", "c-sky")}<div><b>${esc(ms.map(m => MATS[m] || m).join(" · ") || "Méthode")}</b><span>${f.d ? "Séance du " + esc(f.d) : "Fiche générale"}</span></div></div>`
    + `<article class="fiche">${f.html}</article>`
    + `<nav class="pn">${prev ? `<a class="tile" href="#fiche/${esc(prev.id)}"><span class="lab">${ic("back")} Précédente</span><b>${esc(prev.t)}</b></a>` : "<span></span>"}${next ? `<a class="tile r" href="#fiche/${esc(next.id)}"><span class="lab">Suivante ${ic("arrow")}</span><b>${esc(next.t)}</b></a>` : ""}</nav>`;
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
  setTitle("Cartes mémoire", false, "Répétition espacée");
  if (sess) return drawCard();
  const st = cardState(), t = today(), cards = filteredCards();
  const due = cards.filter(c => st[c.id] && st[c.id].d <= t), nouv = cards.filter(c => !st[c.id]);
  const cnt = [0,0,0,0,0,0]; cards.forEach(c => cnt[st[c.id] ? st[c.id].b : 0]++);
  const mx = Math.max(1, ...cnt);
  let h = head("cards", "c-green", "Cartes mémoire", "Une carte sue monte d'une boîte (revue dans 1, 3, 7 puis 14 jours). Ratée, elle retourne en boîte 1.");
  h += matChips(cf.m, "cm");
  if (cf.m && DB.mats[cf.m]) h += chips([["", "Tous les chapitres"], ...DB.mats[cf.m].chapitres.map(c => [c.id, c.t])], cf.ch, "cc");
  h += `<section class="tile"><div class="kpi">${bdg("refresh", "c-green", "l")}<div class="big">${due.length}<small>à revoir aujourd'hui</small></div></div>`;
  h += `<div class="boxes">${cnt.map((v, b) => `<div><b>${v}</b><i style="height:${Math.round(v / mx * 85)}%"></i>${b ? "boîte " + b : "nouv."}</div>`).join("")}</div>`;
  h += `<p class="small mut" style="margin:10px 0 0">${nouv.length} nouvelle${nouv.length > 1 ? "s" : ""} · ${cards.length} carte${cards.length > 1 ? "s" : ""} en tout</p></section>`;
  h += `<button class="btn big pri" id="start" ${cards.length ? "" : "disabled"}>${ic("play")} Session de ${Math.min(SESSION, cards.length)} cartes</button>`;
  h += `<p class="small mut center">D'abord les cartes à revoir, puis les nouvelles qui tombent le plus aux annales.</p>`;
  if (cards.length) h += `<div class="center"><button class="btn sm" id="reset">${ic("refresh")} Remettre ces cartes à zéro</button></div>`;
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
  if (pick.length < SESSION) {
    const ids = new Set(pick.map(c => c.id));
    pick = pick.concat(shuffle(cards.filter(c => !ids.has(c.id))).sort((a, b) => (st[a.id]?.b || 0) - (st[b.id]?.b || 0)).slice(0, SESSION - pick.length));
  }
  sess = {list: pick.slice(0, SESSION), i: 0, ok: 0};
  drawCard();
}
function drawCard() {
  const c = sess.list[sess.i];
  if (!c) {
    const pct = sess.list.length ? Math.round(sess.ok / sess.list.length * 100) : 0;
    V().innerHTML = `<section class="tile center">${bdg("trophy", "g", "l")}<div class="score">${sess.ok} / ${sess.list.length}</div><p class="mut">${pct === 100 ? "Sans faute !" : "cartes sues dès le premier coup."}</p></section><button class="btn big pri" id="again">${ic("play")} Nouvelle session</button><button class="btn big" id="stop" style="margin-top:8px">Retour</button>`;
    sess = null;
    $("#again").onclick = () => { viewCartes(); $("#start")?.click(); };
    $("#stop").onclick = viewCartes; return;
  }
  const st = cardState()[c.id];
  V().innerHTML = `<div class="prog-top"><span>${sess.i + 1} / ${sess.list.length}</span><div class="bar"><i style="width:${sess.i / sess.list.length * 100}%"></i></div><button class="btn sm" id="quit">${ic("x")} Arrêter</button></div>
  <div class="flash ${c.m}" id="fl"><div class="in">
    <div class="face"><div class="meta">${matB(c.m, "s")}<span>${esc(chapName(c.m, c.ch))} · ${st ? "boîte " + st.b : "nouvelle"}</span></div><div class="q">${c.r}</div><div class="hint">${ic("flip")} Touche pour retourner</div></div>
    <div class="face back"><div class="meta">${matB(c.m, "s")}<span>${esc(chapName(c.m, c.ch))}</span></div><div class="a">${c.v}</div>${PG(esc(c.p))}</div>
  </div></div>
  <div class="grid2" id="ans" style="visibility:hidden"><button class="btn big ko" id="no">${ic("x")} À revoir</button><button class="btn big ok" id="yes">${ic("check")} Je savais</button></div>`;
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
  setTitle("QCM", false, "Style des annales 2023-2026");
  if (quiz) return drawQ();
  let h = head("qcm", "c-amber", "QCM", "Chaque correction donne l'explication et la page du cours. Pas de calculatrice en Finance : pose le calcul.");
  h += `<section class="tile setup">` + field("Matière", matChips(qf.m, "qm"));
  if (qf.m && DB.mats[qf.m]) h += field("Chapitre", chips([["", "Tous les chapitres"], ...DB.mats[qf.m].chapitres.map(c => [c.id, c.t])], qf.ch, "qc"));
  h += field("Nombre", chips([["10", "10 questions"], ["20", "20 questions"], ["0", "Toutes"]], String(qf.n), "qn"));
  h += field("Questions", chips([["tout", "Toutes"], ["rate", "Celles que j'ai ratées"], ["new", "Jamais faites"]], qf.mode, "qmode"));
  const pool = qPool();
  h += `<button class="btn big pri" id="go" ${pool.length ? "" : "disabled"}>${ic("play")} Commencer · ${qf.n ? Math.min(qf.n, pool.length) : pool.length} questions</button></section>`;
  const hist = store.get("qhist", []);
  if (hist.length) {
    const byM = {}; hist.forEach(x => { (byM[x.m] = byM[x.m] || []).push(x.s / x.n); });
    h += `<h3 class="sec">Mes moyennes</h3><div class="avgs">` + Object.entries(byM).map(([m, a]) => { const p = Math.round(a.reduce((s, c) => s + c, 0) / a.length * 100); return `<div class="tile"><span class="pc">${p} %</span><span class="small mut">${a.length} quiz</span><span class="tag ${m || "OFF"}">${m ? MATS[m] || m : "Toutes"}</span></div>`; }).join("") + `</div>`;
    h += `<h3 class="sec">Historique</h3><section class="tile"><table class="hist"><tr><th>Date</th><th>Matière</th><th>Score</th></tr>` + hist.slice(-25).reverse().map(x => `<tr><td>${esc(x.d)}</td><td>${x.m ? `<span class="tag ${x.m}">${x.m}</span>` : "Toutes"} ${esc(x.ch ? chapName(x.m, x.ch) : "")}</td><td><b>${x.s}/${x.n}</b></td></tr>`).join("") + `</table></section>`;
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
  let h = `<div class="prog-top"><span>${quiz.i + 1} / ${quiz.list.length}</span><div class="bar"><i style="width:${quiz.i / quiz.list.length * 100}%"></i></div><button class="btn sm" id="quit">${ic("x")} Arrêter</button></div>
  <section class="tile qcard" style="margin-top:14px"><div class="row">${matB(q.m, "s")}<span class="small mut">${esc(chapName(q.m, q.ch))} · score ${quiz.s}</span></div><p>${esc(q.q)}</p></section>`;
  q.order.forEach((oi, k) => h += `<button class="opt" data-i="${oi}"><span class="k">${"ABCD"[k]}</span><span>${esc(q.o[oi])}</span></button>`);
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
  $("#fb").innerHTML = `<div class="expl"><b>${ok ? "Bonne réponse." : "Raté."}</b> ${esc(q.e)}${PG(esc(q.p) + src)}</div>
  <div class="grid2">${ok ? "<span></span>" : `<button class="btn" id="toErr">${ic("plus")} Au carnet</button>`}<button class="btn pri" id="next">${quiz.i + 1 < quiz.list.length ? "Suivante" : "Voir le score"} ${ic("arrow")}</button></div>`;
  $("#next").onclick = () => { quiz.i++; quiz.answered = false; drawQ(); window.scrollTo(0, 0); };
  $("#toErr") && ($("#toErr").onclick = () => { addErr({m:q.m, sujet:chapName(q.m, q.ch) + " (QCM)", rate:q.q + " → j'ai répondu : " + q.o[i], bonne:q.o[q.a] + ". " + q.e + " (" + q.p + ")"}); $("#toErr").disabled = true; toast("Ajouté au carnet d'erreurs"); });
  $("#fb").scrollIntoView({behavior:"smooth", block:"nearest"});
}
function endQuiz() {
  const z = quiz; quiz = null;
  const hist = store.get("qhist", []); const d = new Date();
  hist.push({d: pad(d.getDate()) + "/" + pad(d.getMonth() + 1) + " " + pad(d.getHours()) + "h" + pad(d.getMinutes()), m: qf.m, ch: qf.ch, s: z.s, n: z.list.length});
  store.set("qhist", hist.slice(-200));
  let h = `<section class="tile center">${bdg("trophy", "g", "l")}<div class="score">${z.s} / ${z.list.length}</div><p class="mut">${z.s === z.list.length ? "Parfait !" : z.s / z.list.length >= .7 ? "Très bien, continue." : "Relis les explications ci-dessous puis refais un quiz « celles que j'ai ratées »."}</p></section>`;
  if (z.wrong.length) h += `<h3 class="sec">À retenir</h3>` + z.wrong.map(q => `<section class="tile"><div class="row">${matB(q.m, "s")}<b>${esc(q.q)}</b></div><div class="expl">${esc(q.o[q.a])}. ${esc(q.e)}${PG(esc(q.p))}</div></section>`).join("");
  h += `<button class="btn big pri" id="back2">Retour aux QCM</button>`;
  V().innerHTML = h; $("#back2").onclick = viewQcm;
}

/* =========================================================
   5. CARNET D'ERREURS
   ========================================================= */
let ef = "";
function addErr(e) { const l = store.get("err", []); l.push({id: Date.now() + "" + Math.random().toString(36).slice(2, 6), d: today(), rev: 0, ...e}); store.set("err", l); }
function viewErreurs() {
  setTitle("Carnet d'erreurs", false, "Relis-les avant l'examen");
  const all = store.get("err", []), list = all.filter(e => !ef || e.m === ef).slice().reverse();
  let h = head("err", "c-pink", "Carnet d'erreurs", `${all.length} erreur${all.length > 1 ? "s" : ""} notée${all.length > 1 ? "s" : ""}. Touche « Voir la bonne réponse », puis « Revue ».`);
  h += `<details class="tile addbox" id="addBox"><summary>${bdg("plus", "g", "s")}Ajouter une erreur</summary>
    <label>Matière</label><select id="em">${Object.entries(MATS).map(([k, v]) => `<option value="${k}">${v}</option>`).join("")}</select>
    <label>Sujet</label><input type="text" id="es" placeholder="ex. Sensibilité d'une obligation, annale 2025">
    <label>Ce que j'ai raté</label><textarea id="er"></textarea>
    <label>La bonne réponse</label><textarea id="eb"></textarea>
    <button class="btn big pri" id="esave" style="margin-top:14px">Enregistrer</button></details>`;
  h += matChips(ef, "ef");
  if (!list.length) h += `<section class="tile nothing">${bdg("check", "c-green", "l")}<span>Aucune erreur ici. Les questions ratées en QCM peuvent être ajoutées d'un geste.</span></section>`;
  h += `<div class="egrid">` + list.map(e => `<section class="tile err ${e.m}"><div class="eh"><div class="row">${matB(e.m, "s")}<b>${esc(e.sujet || "(sans sujet)")}</b></div><span class="small mut">${esc(e.d)}${e.rev ? " · revue " + e.rev + "×" : ""}</span></div>
      <p style="margin:10px 0 0">${esc(e.rate)}</p>
      <details><summary>Voir la bonne réponse</summary><div class="ans">${esc(e.bonne)}</div></details>
      <div class="row" style="margin-top:10px"><button class="btn sm ok" data-rev="${e.id}">${ic("check")} Revue</button><button class="btn sm" data-del="${e.id}">${ic("trash")} Supprimer</button></div></section>`).join("") + `</div>`;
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
const RING = 2 * Math.PI * 54;
function stopChronoTick() { clearInterval(tick); tick = null; }
function chronoState() { return store.get("chrono", null); }
function remaining(c) { return c.paused != null ? c.paused : Math.max(0, c.end - Date.now()); }
function fmtT(ms) { const s = Math.ceil(ms / 1000), h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), ss = s % 60; return (h ? h + ":" + pad(m) : m) + ":" + pad(ss); }
function viewChrono() {
  setTitle("Chrono d'examen", false, "Épreuve blanche");
  const c = chronoState();
  if (!c) {
    V().innerHTML = head("clock", "c-sky", "Chrono d'examen", "Une alerte sonne et vibre à 15 minutes de la fin.")
    + `<div class="presets"><button class="preset main" data-min="180">${bdg("cap", "g")}<b>3 h</b><span>Épreuve entière, en conditions réelles</span></button>
    <button class="preset" data-min="105">${bdg("bolt", "c-violet", "s")}<b>1 h 45</b><span>Un gros dossier</span></button>
    <button class="preset" data-min="60">${bdg("clock", "c-green", "s")}<b>1 h</b><span>Un dossier</span></button></div>
    <section class="tile" style="margin-top:12px"><label style="margin-top:0">Durée libre, en minutes</label><div class="row" style="flex-wrap:nowrap"><input type="number" id="fmin" min="1" max="600" value="90" inputmode="numeric"><button class="btn pri" id="fgo">${ic("play")} Go</button></div></section>
    <p class="small mut center">Laisse l'écran allumé pendant l'épreuve blanche. Si l'écran se verrouille, le temps continue d'être compté.</p>`;
    V().querySelectorAll("[data-min]").forEach(b => b.onclick = () => startChrono(+b.dataset.min));
    $("#fgo").onclick = () => { const m = +$("#fmin").value; if (m > 0) startChrono(m); };
    return;
  }
  V().innerHTML = `<section class="tile center"><span class="lab">Épreuve de ${fmtT(c.total)}</span>
    <div class="clockwrap" id="cw"><svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="54" class="trk"/><circle cx="60" cy="60" r="54" class="val" id="cring" stroke-dasharray="${RING.toFixed(1)}"/></svg><div class="c"><div class="clock" id="clk"></div><span class="small mut" id="cstate"></span></div></div>
    <div id="cmsg"></div></section>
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
  const r = remaining(c), warn = r <= 15 * 60000;
  $("#clk").textContent = fmtT(r);
  $("#clk").classList.toggle("warn", warn); $("#cw").classList.toggle("warn", warn);
  $("#cring").style.strokeDashoffset = (RING * (1 - r / c.total)).toFixed(1);
  $("#pp").innerHTML = c.paused != null ? ic("play") + " Reprendre" : ic("pause") + " Pause";
  $("#cstate").textContent = r <= 0 ? "terminé" : c.paused != null ? "en pause" : "restant";
  if (!c.a15 && warn && r > 0) { c.a15 = true; store.set("chrono", c); ring("Plus que 15 minutes ! Relis-toi et termine les calculs posés."); }
  if (!c.a0 && r <= 0) { c.a0 = true; store.set("chrono", c); ring("Temps écoulé : pose ton stylo."); releaseWake(); }
  $("#cmsg").innerHTML = r <= 0 ? `<div class="alert15">Temps écoulé</div>` : warn ? `<div class="alert15">Moins de 15 minutes</div>` : "";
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
  setTitle("Réglages", true, "Progression, affichage, installation");
  const th = localStorage.getItem(PREFIX + "theme") || "auto";
  const standalone = matchMedia("(display-mode: standalone)").matches || navigator.standalone;
  const ios = /iphone|ipad|ipod/i.test(navigator.userAgent);
  const nC = allCards().length, nQ = allQ().length;
  V().innerHTML = head("gear", "", "Réglages", "")
  + `<section class="tile set"><div class="th">${bdg("refresh", "c-blue", "s")}<h3>Ma progression</h3></div>
  <p style="margin-top:0">${CLASSE ? "Tes cartes mémoire sont enregistrées" : "Séances, cartes, QCM et carnet sont enregistrés"} <b>sur cet appareil uniquement</b>. Pour passer du téléphone au PC (ou l'inverse) :</p>
  <ol class="small mut"><li>sur l'appareil de départ : « Exporter », puis envoie-toi le code par message ;</li><li>sur l'autre appareil : colle le code ci-dessous, puis « Importer ».</li></ol>
  <button class="btn big pri" id="exp">${ic("up")} Exporter ma progression</button>
  <textarea id="code" placeholder="Le code apparaît ici, ou colle ici un code à importer" style="margin-top:10px;font-family:var(--mono);font-size:.78rem"></textarea>
  <div class="grid2" style="margin-top:8px"><button class="btn" id="copy">${ic("copy")} Copier</button><button class="btn" id="imp">${ic("down")} Importer</button></div>
  <p class="small mut" style="margin-bottom:0">L'import remplace la progression de cet appareil.</p></section>
  <section class="tile set"><div class="th">${bdg("moon", "c-violet", "s")}<h3>Affichage</h3></div><div class="seg">${[["auto", "Automatique"], ["light", "Clair"], ["dark", "Sombre"]].map(([v, l]) => `<button class="chip${v === th ? " on" : ""}" data-th="${v}">${l}</button>`).join("")}</div></section>
  <section class="tile set"><div class="th">${bdg("phone", "c-green", "s")}<h3>Installer sur le téléphone</h3></div>${standalone ? "L'appli est installée." :
    installEvt ? `<button class="btn big pri" id="inst">${ic("down")} Installer l'appli</button>` :
    ios ? "Sur iPhone : ouvre ce site dans <b>Safari</b>, touche <b>Partager</b> (carré avec une flèche), puis <b>« Sur l'écran d'accueil »</b>." :
    "Sur Android (Chrome) : menu <b>⋮</b> puis <b>« Installer l'application »</b>."}
  <p class="small mut" style="margin-bottom:0">Une fois ouverte une première fois, l'appli marche sans connexion.</p></section>
  <section class="tile set"><div class="th">${bdg("info", "c-sky", "s")}<h3>À propos</h3></div><p class="small mut" style="margin-top:0">Version ${APP_VERSION}${CLASSE ? " (classe)" : ""} · ${nC} cartes${CLASSE ? "" : " · " + nQ + " questions"} · ${DB.fiches.length} fiches. Fiches reformulées à partir des cours et des corrigés, avec les numéros de pages ; ce qui ne vient pas des cours est marqué [proposition personnelle].</p>
  <button class="btn sm" id="out">${ic("back")} Changer de compte (${esc(USER)})</button> <button class="btn sm" id="upd">${ic("refresh")} Rechercher une mise à jour</button></section>`;
  $("#exp").onclick = () => { $("#code").value = exportCode(); $("#code").select(); toast("Code prêt : copie-le"); };
  $("#copy").onclick = async () => { const v = $("#code").value || exportCode(); $("#code").value = v; try { await navigator.clipboard.writeText(v); toast("Code copié"); } catch (e) { $("#code").select(); document.execCommand("copy"); toast("Code copié"); } };
  $("#imp").onclick = () => { const v = $("#code").value; if (!v.trim()) { toast("Colle d'abord un code"); return; } if (!confirm("Remplacer la progression de cet appareil par celle du code ?")) return; try { const d = importCode(v); toast("Progression importée (" + (d ? d.slice(0, 10) : "") + ")"); setTimeout(() => location.hash = "#accueil", 600); } catch (e) { alert(e.message || "Code invalide"); } };
  V().querySelectorAll("[data-th]").forEach(b => b.onclick = () => { localStorage.setItem(PREFIX + "theme", b.dataset.th); if (b.dataset.th === "auto") delete document.documentElement.dataset.theme; else document.documentElement.dataset.theme = b.dataset.th; themeUI(); viewReglages(); });
  $("#inst") && ($("#inst").onclick = async () => { installEvt.prompt(); await installEvt.userChoice; installEvt = null; viewReglages(); });
  $("#out").onclick = () => { if (confirm("Te déconnecter ? Ta progression reste enregistrée sur cet appareil.")) logout(); };
  $("#upd").onclick = async () => { try { const r = await navigator.serviceWorker.getRegistration(); await r?.update(); toast("Vérifié. Une mise à jour éventuelle s'appliquera au prochain lancement."); } catch (e) { toast("Impossible hors ligne"); } };
}

/* ---------- démarrage ---------- */
function netState() { $("#offline").hidden = navigator.onLine; }
window.addEventListener("online", netState); window.addEventListener("offline", netState);
window.addEventListener("hashchange", route);
/* barre latérale déplaçable : on la tire vers un bord, elle s'y accroche */
function setDock(d) { document.body.classList.remove("dock-left", "dock-right", "dock-top", "dock-bottom"); document.body.classList.add("dock-" + d); }
setDock(store.get("dock", "left"));
(() => {
  const side = $("#side"); if (!side) return;
  side.title = "Fais glisser la barre vers un bord de l'écran pour la déplacer";
  let st = null, moved = false;
  side.addEventListener("pointerdown", e => { if (e.button !== 0 || innerWidth < 980) return; st = {x: e.clientX, y: e.clientY}; moved = false; });
  addEventListener("pointermove", e => {
    if (!st) return;
    const dx = e.clientX - st.x, dy = e.clientY - st.y;
    if (!moved && Math.hypot(dx, dy) < 8) return;
    if (!moved) { moved = true; side.classList.add("drag"); side.setPointerCapture?.(e.pointerId); }
    side.style.translate = dx + "px " + dy + "px";
  });
  addEventListener("pointerup", e => {
    if (!st) return; st = null;
    if (!moved) return;
    side.classList.remove("drag"); side.style.translate = "";
    const x = e.clientX, y = e.clientY, W = innerWidth, H = innerHeight;
    const d = [["left", x], ["right", W - x], ["top", y], ["bottom", H - y]].sort((a, b) => a[1] - b[1])[0][0];
    setDock(d); store.set("dock", d);
  });
  side.addEventListener("click", e => { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } }, true);
})();
window.addEventListener("scroll", () => document.body.classList.toggle("scrolled", scrollY > 4), {passive: true});
matchMedia("(prefers-color-scheme: dark)").addEventListener?.("change", themeUI);
(async () => {
  themeUI(); netState();
  await login();
  routes.proba = viewProba;
  if (!ADMIN) { routes.accueil = viewAccueilAmi; }
  buildNav();
  $(".bt small").textContent = USER;
  try { await loadData(); } catch (e) { V().innerHTML = `<section class="tile">Impossible de charger les données. Ouvre l'appli une première fois avec une connexion internet.</section>`; return; }
  route();
  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register(BASE + "sw.js").then(reg => {
      reg.addEventListener("updatefound", () => {
        const w = reg.installing;
        w && w.addEventListener("statechange", () => { if (w.state === "installed" && navigator.serviceWorker.controller) toast("Mise à jour installée : elle s'affichera au prochain lancement."); });
      });
    }).catch(() => {});
  }
})();
