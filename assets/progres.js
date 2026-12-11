/* Mes progrès : historique des productions, points faibles, grammaire et clavier. */
{
const A = window.App, esc = A.esc, t = A.t;
const root = document.getElementById("v-progres");

function draw() {
  const h = A.get("hist", []), gram = A.get("gram", {}), kb = A.get("kb", {});
  if (!h.length && !Object.keys(gram).length && !Object.keys(kb).length) {
    root.innerHTML = `<div class="band"><div class="wrap"><h1>${esc(t("pr.titre"))}</h1><p>${esc(t("pr.vide"))}</p>
      <a class="btn" href="#ecrire">${esc(t("hero.cta1"))}</a></div></div>`;
    return;
  }
  /* points faibles : critères évalués mais non cochés */
  const miss = {};
  h.filter(r => Object.keys(r.grille || {}).length).forEach(r => {
    GRILLE.commun.concat(GRILLE[r.tache] || []).forEach(c => { miss[c.id] = miss[c.id] || { c, n: 0, tot: 0 }; miss[c.id].tot++; if (!r.grille[c.id]) miss[c.id].n++; });
  });
  const weak = Object.values(miss).filter(m => m.n).sort((a, b) => b.n / b.tot - a.n / a.tot).slice(0, 5);
  const avg = k => { const l = h.filter(r => r.tache === k); return l.length ? Math.round(l.reduce((s, r) => s + r.mots, 0) / l.length) : null; };
  const kbBest = Object.entries(kb).map(([l, lv]) => [l, Math.max(0, ...Object.values(lv).map(v => v.wpm))]);

  root.innerHTML = `<div class="band"><div class="wrap">
    <h1>${esc(t("pr.titre"))}</h1>
    <div class="stats">${[1, 2, 3].map(k => { const n = h.filter(r => r.tache === k).length;
      return `<div>${esc(A.L(TASKS[k].nom))}<b>${n}</b><span class="small mute">${esc(t("pr.productions"))}${avg(k) !== null ? `, ${avg(k)} ${esc(t("pr.moyenne"))}` : ""}</span></div>`; }).join("")}</div>
    <div class="cols2">
      <div>
        <h2>${esc(t("pr.faibles"))}</h2>
        ${weak.length ? `<div class="bars">${weak.map(m => `<div class="b"><span>${esc(A.L(m.c))}<i style="width:${Math.round(m.n / m.tot * 100)}%"></i></span><em>${m.n}/${m.tot}</em></div>`).join("")}</div>` : `<p class="mute">${esc(t("pr.aucun"))}</p>`}
        <h2 style="margin-top:28px">${esc(t("pr.gram"))}</h2>
        <div class="bars">${THEMES.map(th => { const g = gram[th.id];
          return `<div class="b"><span>${esc(A.L(th.titre))}<i style="width:${g ? Math.round(g.best / g.total * 100) : 0}%;background:var(--ok)"></i></span><em>${g ? `${g.best}/${g.total}` : "–"}</em></div>`; }).join("")}</div>
        <h2 style="margin-top:28px">${esc(t("pr.clavier"))}</h2>
        ${kbBest.length ? `<ul>${kbBest.map(([l, w]) => `<li>${esc(A.L(LAYOUTS[l].nom))} : <b>${w}</b> ${esc(t("kb.mpm"))}</li>`).join("")}</ul>` : `<p class="mute">${esc(t("pr.aucun"))}</p>`}
      </div>
      <div>
        <h2>${esc(t("pr.historique"))}</h2>
        ${h.length ? `<ul class="hist">${h.slice(0, 40).map(r => { const T = TASKS[r.tache], ok = r.mots >= T.min && r.mots <= T.max;
          const c = GRILLE.commun.concat(GRILLE[r.tache] || []), n = c.filter(x => r.grille && r.grille[x.id]).length;
          return `<li><span><b>${esc(A.L(T.nom))}</b><br><span class="small mute">${new Date(r.date).toLocaleDateString(A.lang === "ar" ? "ar-MA" : "fr-CA", { day: "numeric", month: "short" })},
            <span class="tag ${ok ? "ok" : "bad"}">${r.mots} ${esc(t("ec.mots"))}</span> ${n}/${c.length}</span></span>
            <button class="btn ghost" type="button" data-voir="${r.id}">${esc(t("pr.voir"))}</button></li>`; }).join("")}</ul>` : `<p class="mute">${esc(t("pr.vide"))}</p>`}
      </div>
    </div>
    <div class="row" style="margin-top:28px">
      <button class="btn ghost" type="button" id="exp">${esc(t("pr.exporter"))}</button>
      <button class="btn ghost" type="button" id="clr" style="color:var(--red);border-color:var(--red)">${esc(t("pr.effacer"))}</button>
    </div>
  </div></div>`;
  root.querySelector("#exp").onclick = () => A.copy(JSON.stringify({ hist: h, gram, kb }), t("res.copie"));
  root.querySelector("#clr").onclick = async () => {
    if (await A.confirm(t("pr.effacerOk"), t("ec.oui"), t("ec.non"))) { ["hist", "gram", "kb", "session", "last.tache", "last.examen"].forEach(A.del); draw(); }
  };
  root.querySelectorAll("[data-voir]").forEach(b => b.onclick = () => {
    const r = h.find(x => x.id === b.dataset.voir); A.go(r && r.mode === "examen" ? "examen" : "ecrire", { voir: b.dataset.voir });
  });
}
A.views.progres = { show: draw };
}
