/* Expression écrite : entraînement par tâche (#ecrire) et examen complet (#examen). */
{
const A = window.App, esc = A.esc, t = A.t;
const ACCENTS = ["é", "è", "ê", "ë", "à", "â", "ç", "ù", "û", "î", "ï", "ô", "œ", "É", "È", "À", "Ç", "«", "»"];
let timer = null;

const sujet = id => SUJETS.find(s => s.id === id);
const byTask = n => SUJETS.filter(s => s.tache === n);
const pick = n => { const l = byTask(n); return l[Math.floor(Math.random() * l.length)]; };
const getSession = () => A.get("session", null);
const setSession = s => s ? A.set("session", s) : A.del("session");
const hist = () => A.get("hist", []);
const saveHist = h => A.set("hist", h);

function consigneHTML(s) {
  let h = `<p class="consigne fr">${esc(s.consigne)}</p>`;
  if (s.doc1) h += `<div class="docs fr">${[s.doc1, s.doc2].map(d => `<div class="doc"><b>${esc(d.titre)}</b>${esc(d.texte)}</div>`).join("")}</div>`;
  return h;
}
function countClass(n, T) { return n < T.min || n > T.max ? "bad" : "ok"; }

/* ===================== ÉCRITURE ===================== */
function renderWriting(root, ses) {
  const multi = ses.items.length > 1;
  root.innerHTML = `
    <div class="bar"><div class="wrap">
      <span class="clock" id="clk">--:--</span>
      <span class="count" id="cnt"></span>
      <span class="spacer"></span>
      <button class="btn red" type="button" id="finBtn">${esc(t(multi ? "ex.terminer" : "ec.terminer"))}</button>
    </div></div>
    <div class="band" style="padding-top:20px"><div class="wrap">
      ${multi ? `<div class="tabs" role="tablist" id="tabs"></div>` : ""}
      <h2 id="wTitle"></h2>
      <div id="wCons"></div>
      <textarea class="paper" id="txt" lang="fr" spellcheck="false" autocomplete="off" autocorrect="off" autocapitalize="sentences" aria-labelledby="wTitle"></textarea>
      <div class="accents ${ses.opts.accents ? "" : "hidden"}" id="acc">${ACCENTS.map(c => `<button type="button" tabindex="-1">${c}</button>`).join("")}</div>
      <p class="small mute" style="margin-top:12px">${esc(t("ec.regles"))}</p>
    </div></div>`;
  const ta = root.querySelector("#txt"), clk = root.querySelector("#clk"), cnt = root.querySelector("#cnt");

  const showItem = () => {
    const it = ses.items[ses.active], s = sujet(it.sujetId), T = TASKS[it.tache];
    root.querySelector("#wTitle").textContent = A.L(T.nom);
    root.querySelector("#wCons").innerHTML = consigneHTML(s);
    ta.value = it.texte || ""; ta.readOnly = !!ses.locked;
    if (multi) root.querySelector("#tabs").innerHTML = ses.items.map((x, i) =>
      `<button type="button" role="tab" aria-selected="${i === ses.active}" data-i="${i}">${esc(A.L(TASKS[x.tache].nom).split("–")[0])}<small class="fr">${A.countWords(x.texte)} / ${TASKS[x.tache].min}–${TASKS[x.tache].max}</small></button>`).join("");
    updCount();
  };
  const updCount = () => {
    const it = ses.items[ses.active], T = TASKS[it.tache], n = A.countWords(ta.value);
    if (ses.opts.compteur) { cnt.className = "count " + countClass(n, T); cnt.textContent = `${n} ${t("ec.mots")} (${T.min}–${T.max})`; }
    else { cnt.className = "count"; cnt.textContent = `${t("ec.mots")} : ${t("ec.cache")} (${T.min}–${T.max})`; }
    if (multi) { const b = root.querySelector(`#tabs [data-i="${ses.active}"] small`); if (b) b.textContent = `${n} / ${T.min}–${T.max}`; }
  };

  ta.addEventListener("input", () => { ses.items[ses.active].texte = ta.value; setSession(ses); updCount(); });
  const block = e => { if (ses.opts.colle) { e.preventDefault(); A.toast(t("ec.colleBloque")); } };
  ta.addEventListener("paste", block); ta.addEventListener("drop", block);
  root.querySelector("#acc").addEventListener("mousedown", e => e.preventDefault());
  root.querySelector("#acc").addEventListener("click", e => {
    const b = e.target.closest("button"); if (!b || ta.readOnly) return;
    ta.focus(); ta.setRangeText(b.textContent, ta.selectionStart, ta.selectionEnd, "end");
    ta.dispatchEvent(new Event("input"));
  });
  if (multi) root.querySelector("#tabs").addEventListener("click", e => {
    const b = e.target.closest("[data-i]"); if (!b) return;
    ses.active = +b.dataset.i; setSession(ses); showItem(); ta.focus();
  });
  root.querySelector("#finBtn").addEventListener("click", async () => {
    if (await A.confirm(t("ec.confirmFin"), t("ec.oui"), t("ec.non"))) finish(root, ses);
  });

  const total = ses.end - ses.start;
  const tick = () => {
    const left = (ses.end - Date.now()) / 1000;
    clk.textContent = A.fmt(left);
    clk.className = "clock" + (left <= total / 1000 * 0.08 ? " end" : left <= total / 1000 * 0.2 ? " warn" : "");
    if (left <= 0) { clearInterval(timer); ses.locked = true; ta.readOnly = true; A.toast(t("ec.fini")); setTimeout(() => finish(root, ses), 1200); }
  };
  clearInterval(timer); timer = setInterval(tick, 250); tick();
  showItem(); ta.focus();
}

function finish(root, ses) {
  clearInterval(timer);
  const used = Math.min(Date.now(), ses.end) - ses.start, h = hist(), ids = [];
  ses.items.forEach(it => {
    const rec = { id: "r" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), date: Date.now(), mode: ses.mode,
      tache: it.tache, sujetId: it.sujetId, texte: it.texte || "", mots: A.countWords(it.texte), duree: Math.round(used / 1000), grille: {} };
    h.unshift(rec); ids.push(rec.id);
  });
  saveHist(h.slice(0, 200)); setSession(null);
  A.set("last." + ses.mode, ids);
  renderResults(root, ids, ses.mode);
}

/* ===================== RÉSULTATS ===================== */
function criteres(n) { return GRILLE.commun.concat(GRILLE[n] || []); }

function renderResults(root, ids, mode) {
  const h = hist(), recs = ids.map(id => h.find(r => r.id === id)).filter(Boolean);
  if (!recs.length) { show(mode); return; }
  root.innerHTML = `<div class="band"><div class="wrap" id="resWrap">
    <h1>${esc(t("res.titre"))}</h1>
    ${recs.map(r => resultBlock(r)).join("")}
    <div class="row" style="margin-top:24px"><button class="btn" type="button" id="again">${esc(t(mode === "examen" ? "ex.commencer" : "res.nouveau"))}</button>
    <a class="btn ghost" href="#progres">${esc(t("nav.progres"))}</a></div>
  </div></div>`;
  root.querySelector("#again").addEventListener("click", () => { A.del("last." + mode); show(mode); });
  root.onchange = e => {
    const c = e.target.closest("input[data-rec]"); if (!c) return;
    const hh = hist(), r = hh.find(x => x.id === c.dataset.rec); if (!r) return;
    r.grille[c.dataset.crit] = c.checked; saveHist(hh); updScore(root, r);
  };
  root.onclick = e => {
    const g = e.target.closest("[data-theme]"); if (g) { A.go("grammaire", { theme: g.dataset.theme }); return; }
    const cp = e.target.closest("[data-copy]"); if (cp) { const r = hist().find(x => x.id === cp.dataset.copy); if (r) A.copy(r.texte, t("res.copie")); return; }
    const ia = e.target.closest("[data-ia]"); if (ia) corrigerIA(ia);
  };
  recs.forEach(r => updScore(root, r));
}

function resultBlock(r) {
  const T = TASKS[r.tache], s = sujet(r.sujetId), crit = criteres(r.tache);
  const st = r.mots < T.min ? ["bad", "res.court"] : r.mots > T.max ? ["bad", "res.long"] : ["ok", "res.ok"];
  return `<section class="panel" style="margin-bottom:20px" id="blk-${r.id}">
    <h2>${esc(A.L(T.nom))}</h2>
    ${s ? consigneHTML(s) : ""}
    <div class="stats">
      <div>${esc(t("res.mots"))}<b>${r.mots}</b><span class="tag ${st[0]}">${esc(t(st[1]))} <span dir="ltr">(${T.min}–${T.max})</span></span></div>
      <div>${esc(t("res.temps"))}<b>${A.fmt(r.duree)}</b></div>
      <div>${esc(t("res.grille"))}<b id="sc-${r.id}">0 / ${crit.length}</b><span class="small mute">${esc(t("res.score"))}</span></div>
    </div>
    ${st[0] === "bad" ? `<p class="tag bad" style="display:block;margin-bottom:14px">${esc(t("res.risque"))}</p>` : ""}
    <div class="copy fr">${esc(r.texte) || "—"}</div>
    <div class="row" style="margin-top:10px"><button class="btn ghost" type="button" data-copy="${r.id}">${esc(t("res.copier"))}</button></div>
    <h3 style="margin-top:22px">${esc(t("res.grille"))}</h3>
    <p class="small mute">${esc(t("res.grilleTxt"))}</p>
    ${crit.map(c => `<label class="check"><input type="checkbox" data-rec="${r.id}" data-crit="${c.id}" ${r.grille[c.id] ? "checked" : ""}><span>${esc(A.L(c))}</span></label>`).join("")}
    <p id="rv-${r.id}" class="small" style="margin-top:8px"></p>
    ${s ? `<details><summary>${esc(t("res.modele"))}</summary><div class="copy fr" style="margin-top:10px">${esc(s.modele)}</div><p class="small mute" style="margin-top:8px">${A.countWords(s.modele)} ${esc(t("ec.mots"))}</p></details>` : ""}
    <div class="ia"><button class="btn ghost" type="button" data-ia="${r.id}">${esc(t("res.ia"))}</button><div id="ia-${r.id}"></div></div>
  </section>`;
}

function updScore(root, r) {
  const crit = criteres(r.tache), n = crit.filter(c => r.grille[c.id]).length;
  const sc = root.querySelector("#sc-" + r.id); if (sc) sc.textContent = `${n} / ${crit.length}`;
  const themes = [...new Set(crit.filter(c => !r.grille[c.id] && c.theme).map(c => c.theme))];
  const rv = root.querySelector("#rv-" + r.id); if (!rv) return;
  rv.innerHTML = themes.length && n > 0 ? `${esc(t("res.revoir"))} ` + themes.map(id => {
    const th = THEMES.find(x => x.id === id); return th ? `<button class="tag" style="border:0;cursor:pointer;font:inherit;margin:2px" type="button" data-theme="${id}">${esc(A.L(th.titre))}</button>` : "";
  }).join("") : "";
}

async function corrigerIA(btn) {
  const r = hist().find(x => x.id === btn.dataset.ia), out = document.getElementById("ia-" + btn.dataset.ia);
  if (!r || !out) return;
  const url = window.CONFIG && CONFIG.aiEndpoint;
  if (!url) { out.innerHTML = `<p class="small mute" style="margin-top:8px">${esc(t("res.iaBientot"))}</p>`; return; }
  const s = sujet(r.sujetId); btn.disabled = true; out.innerHTML = `<p class="small">${esc(t("res.iaEnCours"))}</p>`;
  try {
    const res = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ tache: r.tache, consigne: s ? s.consigne : "", documents: s && s.doc1 ? [s.doc1.texte, s.doc2.texte] : [], texte: r.texte, langue: A.lang }) });
    if (!res.ok) throw new Error(res.status);
    const d = await res.json();
    out.innerHTML = `<div class="stats" style="margin-top:12px"><div>Note<b>${esc(d.note)} / 20</b></div><div>NCLC<b>${esc(d.nclc)}</b></div></div>
      ${d.resume ? `<p>${esc(d.resume)}</p>` : ""}
      ${(d.corrections || []).length ? `<table><tbody>${d.corrections.map(c => `<tr><td class="fr"><del>${esc(c.extrait)}</del><br><ins>${esc(c.correction)}</ins></td><td>${esc(c.explication)}</td></tr>`).join("")}</tbody></table>` : ""}
      <p class="small mute">Estimation automatique, non officielle.</p>`;
  } catch (e) { out.innerHTML = `<p class="tag bad">${esc(t("res.iaErreur"))}</p>`; btn.disabled = false; }
}

/* ===================== ÉCRANS DE DÉPART ===================== */
function optsHTML(o) {
  return ["compteur", "accents", "colle"].map(k => `<label class="check"><input type="checkbox" data-opt="${k}" ${o[k] ? "checked" : ""}><span>${esc(t("ec." + k))}</span></label>`).join("");
}
function readOpts(root) { const o = {}; root.querySelectorAll("[data-opt]").forEach(c => o[c.dataset.opt] = c.checked); A.set("opts", o); return o; }
const defOpts = () => A.get("opts", { compteur: true, accents: true, colle: true });

function resumeBox(root, ses, mode) {
  root.innerHTML = `<div class="band"><div class="wrap"><div class="panel">
    <h2>${esc(t("ec.reprendre"))}</h2>
    <p class="fr">${ses.items.map(i => esc(A.L(TASKS[i.tache].nom))).join(", ")} : ${A.fmt((ses.end - Date.now()) / 1000)}</p>
    <div class="row"><button class="btn" type="button" id="rp">${esc(t("ec.reprendreBtn"))}</button><button class="btn ghost" type="button" id="ab">${esc(t("ec.abandon"))}</button></div>
  </div></div></div>`;
  root.querySelector("#rp").onclick = () => renderWriting(root, ses);
  root.querySelector("#ab").onclick = () => { setSession(null); show(mode); };
}

/* regroupe les sujets d'une tâche par catégorie (types de sujets fréquents) */
function groups(list) {
  const m = new Map(); list.forEach(s => { const c = window.CATS && CATS[s.cat] ? s.cat : ""; if (!m.has(c)) m.set(c, []); m.get(c).push(s); });
  return [...m.entries()];
}

function setupTache(root) {
  const want = A.next || {}; A.next = null;
  let n = want.tache || A.get("lastTache", 1), sid = null;
  const draw = () => {
    const T = TASKS[n], list = byTask(n);
    if (!sid || !list.find(s => s.id === sid)) sid = pick(n).id;
    root.innerHTML = `<div class="band"><div class="wrap">
      <h1>${esc(t("ec.titre"))}</h1>
      <div class="tabs" role="tablist">${[1, 2, 3].map(k => `<button type="button" role="tab" aria-selected="${k === n}" data-t="${k}">${esc(A.L(TASKS[k].nom))}</button>`).join("")}</div>
      <div class="setup">
        <div class="panel">
          <div class="field"><span>${esc(t("ec.sujet"))}</span>
            <div class="row"><select id="sj" style="flex:1">${groups(list).map(([c, l]) => `<optgroup label="${esc(c ? A.L(CATS[c]) : "")}">${l.map(s => `<option value="${s.id}" ${s.id === sid ? "selected" : ""}>${esc(s.consigne.slice(0, 70))}…</option>`).join("")}</optgroup>`).join("")}</select>
            <button class="btn ghost" type="button" id="rnd">${esc(t("ec.aleatoire"))}</button></div></div>
          <div id="prev">${consigneHTML(sujet(sid))}</div>
          <p class="small mute"><span dir="ltr">${T.min} – ${T.max}</span> ${esc(t("ec.mots"))}${A.lang === "ar" ? "،" : ","} ${list.length} ${esc(t("ec.nbSujets"))}</p>
        </div>
        <div class="panel">
          <label class="field"><span>${esc(t("ec.duree"))}</span><input type="number" id="dur" min="1" max="90" value="${T.time}"></label>
          ${optsHTML(defOpts())}
          <p class="small mute">${esc(t("ec.regles"))}</p>
          <button class="btn" type="button" id="go" style="width:100%">${esc(t("ec.commencer"))}</button>
        </div>
      </div></div></div>`;
    root.querySelector(".tabs").onclick = e => { const b = e.target.closest("[data-t]"); if (b) { n = +b.dataset.t; A.set("lastTache", n); sid = null; draw(); } };
    root.querySelector("#sj").onchange = e => { sid = e.target.value; root.querySelector("#prev").innerHTML = consigneHTML(sujet(sid)); };
    root.querySelector("#rnd").onclick = () => { const l = byTask(n).filter(s => s.id !== sid); sid = l[Math.floor(Math.random() * l.length)].id; draw(); };
    root.querySelector("#go").onclick = () => {
      const min = Math.min(90, Math.max(1, +root.querySelector("#dur").value || T.time)), now = Date.now();
      const ses = { mode: "tache", items: [{ tache: n, sujetId: sid, texte: "" }], active: 0, start: now, end: now + min * 60000, opts: readOpts(root) };
      setSession(ses); renderWriting(root, ses);
    };
  };
  draw();
}

function setupExamen(root) {
  root.innerHTML = `<div class="band"><div class="wrap">
    <h1>${esc(t("ex.titre"))}</h1>
    <div class="setup">
      <div class="panel"><p>${esc(t("ex.intro"))}</p><p><b>${esc(t("ex.plan"))}</b></p>
        <table class="mtab stack"><thead><tr><th>${esc(t("choix.tache"))}</th><th>${esc(t("choix.mots"))}</th></tr></thead>
        <tbody>${[1, 2, 3].map(k => `<tr><td>${esc(A.L(TASKS[k].nom))}</td><td><span dir="ltr">${TASKS[k].min} – ${TASKS[k].max}</span></td></tr>`).join("")}</tbody></table></div>
      <div class="panel">${optsHTML(defOpts())}<p class="small mute">${esc(t("ec.regles"))}</p>
        <button class="btn" type="button" id="go" style="width:100%">${esc(t("ex.commencer"))} (60:00)</button></div>
    </div></div></div>`;
  root.querySelector("#go").onclick = () => {
    const now = Date.now();
    const ses = { mode: "examen", items: [1, 2, 3].map(k => ({ tache: k, sujetId: pick(k).id, texte: "" })), active: 0, start: now, end: now + 60 * 60000, opts: readOpts(root) };
    setSession(ses); renderWriting(root, ses);
  };
}

function show(mode) {
  const root = document.getElementById(mode === "examen" ? "v-examen" : "v-ecrire");
  clearInterval(timer);
  const want = A.next;
  if (want && want.voir) { A.next = null; const r = hist().find(x => x.id === want.voir); if (r) return renderResults(root, [r.id], r.mode); }
  const ses = getSession();
  if (ses && ses.mode === mode) {
    if (Date.now() >= ses.end) return finish(root, ses);
    if (root.querySelector("#txt")) return renderWriting(root, ses);
    return resumeBox(root, ses, mode);
  }
  const last = A.get("last." + mode, null);
  if (last && !(want && want.tache)) return renderResults(root, last, mode);
  if (want && want.tache) A.del("last." + mode);
  mode === "examen" ? setupExamen(root) : setupTache(root);
}

A.views.ecrire = { show: () => show("tache"), hide: () => clearInterval(timer) };
A.views.examen = { show: () => show("examen"), hide: () => clearInterval(timer) };
}
