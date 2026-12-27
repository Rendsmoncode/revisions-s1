/* La vidéo « Les obligations » (route #ponce). La version avec quiz et voix du téléphone reste dans #quizponce. */
const FILM = "video/obligations-v1.mp4", FILM_CACHE = "rs1-video";
const FILM_CH = [[0, "1648"], [28, "Prêter"], [67, "Taux et prix"], [103.5, "La valeur"], [136, "Le rendement"], [166, "Le risque de taux"], [216, "Défaut et liquidité"], [256, "À retenir"]];
let filmUrl = null;
async function filmGet() { try { const r = await (await caches.open(FILM_CACHE)).match(FILM); return r ? await r.blob() : null; } catch (e) { return null; } }
function viewFilm() {
  setTitle("Les obligations", false, "Le ponçage");
  V().innerHTML = `<div class="pz"><div class="pzl"><video id="film" class="film" controls playsinline preload="metadata" poster="video/obligations.jpg"></video><p class="film-er" id="filmer" hidden></p>
  <div class="film-a"><button class="btn" id="filmoff" disabled>Garder hors ligne (44 Mo)</button><a class="btn" href="#quizponce">Version avec quiz</a></div>
  <h2 class="pzh">Les obligations, de 1648 à la chute d’une banque</h2><p class="pzd">4 min 48 · 8 chapitres. La page du cours est affichée en bas à droite de l’image ; « Hors cours » = anecdote, à ne pas citer comme du cours. Coupon couru, points de base et formule longue : dans la version avec quiz. Voix générée avec <a href="https://elevenlabs.io" target="_blank" rel="noopener">elevenlabs.io</a>.</p></div>
  <div class="pzch"><h3>Chapitres</h3>${FILM_CH.map(([t, n], i) => `<button data-t="${t}"><span>${pzMn(t)}</span>${i + 1}. ${n}</button>`).join("")}</div></div>`;
  const v = $("#film"), b = $("#filmoff"), er = $("#filmer"), btns = [...V().querySelectorAll(".pzch button")];
  let saved = 0, off = false;
  const lab = () => { b.disabled = false; b.textContent = off ? "Retirer du téléphone" : "Garder hors ligne (44 Mo)"; };
  v.onloadedmetadata = () => { const t = store.get("film", 0); if (t > 5 && t < v.duration - 8 && !v.currentTime) v.currentTime = t; };
  v.ontimeupdate = () => { const t = v.currentTime; btns.forEach((x, i) => x.classList.toggle("on", t >= FILM_CH[i][0] && t < (FILM_CH[i + 1] || [1e9])[0])); if (Math.abs(t - saved) > 4) { saved = t; store.set("film", Math.round(t)); } };
  v.onended = () => store.set("film", 0);
  v.onerror = () => { er.hidden = false; er.textContent = navigator.onLine ? "La vidéo ne se charge pas. Ferme et rouvre l’appli, puis réessaie." : "Pas de connexion : la vidéo n’est pas encore gardée sur ce téléphone."; };
  btns.forEach(x => x.onclick = () => { v.currentTime = +x.dataset.t; v.play().catch(() => {}); });
  filmGet().then(bl => { if (!v.isConnected) return; off = !!bl; if (bl) { filmUrl = filmUrl || URL.createObjectURL(bl); v.src = filmUrl; } else v.src = FILM; lab(); });
  b.onclick = async () => {
    b.disabled = true;
    try {
      const c = await caches.open(FILM_CACHE);
      if (off) { await c.delete(FILM); off = false; toast("Vidéo retirée du téléphone"); return lab(); }
      const r = await fetch(FILM, {cache: "no-store"}); if (!r.ok) throw 0;
      const n = +r.headers.get("content-length") || 0, rd = r.body.getReader(), parts = []; let got = 0;
      for (;;) { const {done, value} = await rd.read(); if (done) break; parts.push(value); got += value.length; b.textContent = n ? `Téléchargement ${Math.min(99, Math.round(got / n * 100))} %` : "Téléchargement…"; }
      if (n && got < n) throw 0;
      await c.put(FILM, new Response(new Blob(parts, {type: "video/mp4"}), {headers: {"content-type": "video/mp4"}}));
      off = true; toast("C’est bon, elle marche sans internet");
    } catch (e) { toast("Échec : vérifie la connexion et la place libre"); }
    lab();
  };
}
