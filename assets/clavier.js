/* Entraînement au clavier : 9 niveaux, 3 dispositions, vitesse et précision, déblocage progressif. */
{
const A = window.App, esc = A.esc, t = A.t;
const root = document.getElementById("v-clavier");
let lay = A.get("kbLayout", "azerty"), lvlIdx = 0, run = null;

const prog = () => A.get("kb", {});
const best = (l, id) => (prog()[l] || {})[id];
const unlocked = i => i === 0 || !!best(lay, NIVEAUX[i - 1].id);
const stars = n => "★".repeat(n) + "☆".repeat(3 - n);

/* ---------- position des caractères sur la disposition ---------- */
function direct(ch, L) {
  /* d'abord les touches simples et Maj, AltGr seulement en dernier recours */
  for (const row of L.rows) for (const [code, b] of row) if (b === ch) return { code, ch: b };
  for (const row of L.rows) for (const [code, , s] of row) if (s === ch) return { code, shift: true, ch: s };
  for (const row of L.rows) for (const [code, , , ag] of row) if (ag === ch) return { code, altgr: true, ch: ag };
  return null;
}
function sequence(ch) {
  const L = LAYOUTS[lay];
  if (ch === " ") return [{ code: "Space", ch: " " }];
  if (L.dead.includes(ch)) { const k = direct(ch, L); return k ? [k, { code: "Space", ch: " " }] : []; }
  const d = direct(ch, L); if (d) return [d];
  for (const dk of L.dead) {
    const comp = COMPOSE[dk] || {};
    for (const base in comp) if (comp[base] === ch) { const a = direct(dk, L), b = direct(base, L); if (a && b) return [a, b]; }
  }
  return [];
}

/* ---------- texte d'un niveau ---------- */
function makeText(lv) {
  const L = LAYOUTS[lay];
  if (lv.type === "rang") {
    const letters = lv.rangs.flatMap(r => L.rows[r].map(k => k[1])).filter(c => /^[a-z]$/.test(c));
    const set = new Set(letters);
    if (lv.mots) {
      const ok = MOTS.filter(w => [...w].every(c => set.has(c)));
      if (ok.length >= 8) return Array.from({ length: 12 }, () => ok[Math.floor(Math.random() * ok.length)]).join(" ");
    }
    const home = L.rows[2].slice(0, 4).map(k => k[1]).concat(L.rows[2].slice(6, 9).map(k => k[1]));
    const intro = lv.id === 1 ? home.map(c => c + c + c).join(" ") + " " : "";
    return intro + Array.from({ length: 12 }, () => Array.from({ length: 2 + Math.floor(Math.random() * 3) }, () => letters[Math.floor(Math.random() * letters.length)]).join("")).join(" ");
  }
  if (lv.type === "mots") return A.shuffle(lv.liste).slice(0, 12).join(" ");
  return lv.textes[Math.floor(Math.random() * lv.textes.length)];
}

/* ---------- clavier visuel ---------- */
function kbHTML() {
  const L = LAYOUTS[lay], hasIso = L.rows[3][0][0] === "IntlBackslash";
  const key = ([code, b, s, ag]) => {
    const up = /^\p{Ll}$/u.test(b) && s === b.toUpperCase();
    return `<div class="k${["KeyF", "KeyJ"].includes(code) ? " home" : ""}" data-code="${code}">${!up && s ? `<small>${esc(s)}</small>` : ""}${esc(up ? s : b)}${ag ? `<span class="ag">${esc(ag)}</span>` : ""}</div>`;
  };
  const mod = (code, label, w) => `<div class="k ${w}" data-code="${code}">${label}</div>`;
  return `<div class="kb" aria-hidden="true">
    <div class="r">${L.rows[0].map(key).join("")}${mod("Backspace", "⌫", "w2")}</div>
    <div class="r">${mod("Tab", "⇥", "w15")}${L.rows[1].map(key).join("")}</div>
    <div class="r">${mod("CapsLock", "⇪", "w2")}${L.rows[2].map(key).join("")}</div>
    <div class="r">${mod("ShiftLeft", "⇧", hasIso ? "w15" : "w2")}${L.rows[3].map(key).join("")}${mod("ShiftRight", "⇧", "w2")}</div>
    <div class="r">${mod("ControlLeft", "Ctrl", "w15")}${mod("AltLeft", "Alt", "w15")}${mod("Space", "", "w6")}${mod("AltRight", "AltGr", "w15")}${mod("ControlRight", "Ctrl", "w15")}</div>
  </div>`;
}
function isLeft(code) {
  const L = LAYOUTS[lay];
  for (const row of L.rows) { const i = row.findIndex(k => k[0] === code); if (i >= 0) return i < row.length / 2; }
  return false;
}
function highlight() {
  root.querySelectorAll(".kb .next,.kb .next2").forEach(k => k.classList.remove("next", "next2"));
  const hint = root.querySelector("#hint"); if (!run || !hint) return;
  if (run.pos >= run.text.length) { hint.textContent = ""; return; }
  const seq = sequence(run.text[run.pos]);
  seq.forEach((st, i) => {
    const cls = i === 0 ? "next" : "next2";
    root.querySelector(`.kb [data-code="${st.code}"]`)?.classList.add(cls);
    if (st.shift) root.querySelector(`.kb [data-code="${isLeft(st.code) ? "ShiftRight" : "ShiftLeft"}"]`)?.classList.add(cls);
    if (st.altgr) root.querySelector(`.kb [data-code="AltRight"]`)?.classList.add(cls);
  });
  const lab = st => (st.shift ? `<kbd>${t("kb.maj")}</kbd> + ` : "") + (st.altgr ? `<kbd>${t("kb.altgr")}</kbd> + ` : "") + `<kbd>${st.code === "Space" ? esc(t("kb.espace")) : esc(st.ch)}</kbd>`;
  hint.innerHTML = seq.length ? `${esc(t("kb.suivant"))} : <span class="fr" style="display:inline">${seq.map(lab).join(` ${esc(t("kb.puis"))} `)}</span>` : "";
}

/* ---------- écran ---------- */
function draw() {
  const lv = NIVEAUX[lvlIdx], L = LAYOUTS[lay];
  root.innerHTML = `<div class="band"><div class="wrap">
    <h1>${esc(t("kb.titre"))}</h1><p>${esc(t("kb.intro"))}</p>
    <div class="kbTop">
      <aside>
        <label class="field"><span>${esc(t("kb.disposition"))}</span>
          <select id="lay">${Object.keys(LAYOUTS).map(k => `<option value="${k}" ${k === lay ? "selected" : ""}>${esc(A.L(LAYOUTS[k].nom))}</option>`).join("")}</select></label>
        <ol class="levels">${NIVEAUX.map((n, i) => { const b = best(lay, n.id), u = unlocked(i);
          return `<li><button type="button" data-l="${i}" ${u ? "" : "disabled"} aria-current="${i === lvlIdx}" title="${u ? "" : esc(t("kb.verrou"))}">
            <span class="n">${n.id}</span><span>${esc(A.L(n.nom))}</span><span class="stars">${u ? (b ? stars(b.stars) : "") : "🔒"}</span></button></li>`; }).join("")}</ol>
      </aside>
      <div>
        <h2>${esc(t("kb.niveau"))} ${lv.id} : ${esc(A.L(lv.nom))}</h2>
        <p>${esc(A.L(lv.but))} <b>${esc(t("kb.cible"))} : ${lv.cible} ${esc(t("kb.mpm"))}, ${esc(t("kb.precision"))} ≥ 90 %</b></p>
        <div class="typing" id="box"><div id="tx"></div><span class="ph" id="ph">${esc(t("kb.cliquer"))}</span>
          <input id="inp" type="text" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" lang="fr" aria-label="${esc(t("kb.cliquer"))}"></div>
        <div class="kstats" aria-live="off">
          <div>${esc(t("kb.mpm"))}<b id="sW">0</b></div><div>${esc(t("kb.precision"))}<b id="sA">100 %</b></div>
          <div>${esc(t("kb.erreurs"))}<b id="sE">0</b></div><div>${esc(t("kb.temps"))}<b id="sT">00:00</b></div></div>
        <div id="res"></div>
        <p class="hint" id="hint"></p>
        ${kbHTML()}
        <p class="small mute" style="margin-top:8px">${esc(t("kb.note"))}</p>
        <details open><summary>${esc(t("kb.astuces"))} : ${esc(A.L(L.nom))}</summary><ul>${(L.astuces[A.lang] || L.astuces.fr).map(a => `<li>${esc(a)}</li>`).join("")}</ul></details>
      </div>
    </div></div></div>`;
  root.querySelector("#lay").onchange = e => { lay = e.target.value; A.set("kbLayout", lay); if (!unlocked(lvlIdx)) lvlIdx = 0; draw(); };
  root.querySelector(".levels").onclick = e => { const b = e.target.closest("[data-l]"); if (b && !b.disabled) { lvlIdx = +b.dataset.l; A.set("kbLevel", lvlIdx); draw(); } };
  startRun();
}

function startRun() {
  const text = makeText(NIVEAUX[lvlIdx]);
  run = { text, pos: 0, err: 0, t0: 0, done: false, spans: [] };
  const tx = root.querySelector("#tx");
  tx.innerHTML = [...text].map(c => `<span class="d">${esc(c)}</span>`).join("");
  run.spans = [...tx.querySelectorAll("span")];
  run.spans[0].className = "cur";
  root.querySelector("#res").innerHTML = "";
  const inp = root.querySelector("#inp"), box = root.querySelector("#box");
  const feed = () => { const v = inp.value; if (!v) return; inp.value = ""; for (const ch of v) type(ch); };
  inp.addEventListener("input", e => { if (!e.isComposing) feed(); });
  inp.addEventListener("compositionend", feed);
  inp.addEventListener("focus", () => { box.classList.add("focus"); root.querySelector("#ph").classList.add("hidden"); });
  inp.addEventListener("blur", () => { box.classList.remove("focus"); if (!run.done) root.querySelector("#ph").classList.remove("hidden"); });
  inp.addEventListener("keydown", e => {
    const k = root.querySelector(`.kb [data-code="${e.code}"]`);
    if (k) { k.classList.add("press"); setTimeout(() => k.classList.remove("press"), 140); }
    if (e.key === "Enter") e.preventDefault();
  });
  highlight(); stats();
}

function type(ch) {
  if (!run || run.done) return;
  if (!run.t0) run.t0 = Date.now();
  let exp = run.text[run.pos];
  const same = ch === exp || (exp === "'" && ch === "’") || (exp === " " && ch === " ");
  const sp = run.spans[run.pos];
  if (same) {
    sp.className = "c"; run.pos++;
    if (run.pos >= run.text.length) return end();
    run.spans[run.pos].className = "cur";
  } else {
    run.err++; sp.className = "cur err"; setTimeout(() => { if (sp.className === "cur err") sp.className = "cur"; }, 300);
  }
  highlight(); stats();
}

function nums() {
  const min = run.t0 ? (Date.now() - run.t0) / 60000 : 0;
  return { wpm: min > 0 ? Math.round(run.pos / 5 / min) : 0, acc: run.pos + run.err ? Math.round(run.pos / (run.pos + run.err) * 100) : 100, sec: min * 60 };
}
function stats() {
  if (!run || !root.querySelector("#sW")) return;
  const n = nums();
  root.querySelector("#sW").textContent = n.wpm; root.querySelector("#sA").textContent = n.acc + " %";
  root.querySelector("#sE").textContent = run.err; root.querySelector("#sT").textContent = A.fmt(n.sec);
}
setInterval(() => { if (A.current === "clavier" && run && run.t0 && !run.done) stats(); }, 500);

function end() {
  run.done = true; stats(); highlight();
  const lv = NIVEAUX[lvlIdx], n = nums(), pass = n.acc >= 90 && n.wpm >= lv.cible;
  const st = !pass ? 0 : n.wpm >= lv.cible * 1.5 && n.acc >= 98 ? 3 : n.wpm >= lv.cible * 1.25 && n.acc >= 95 ? 2 : 1;
  if (pass) {
    const p = prog(); p[lay] = p[lay] || {}; const old = p[lay][lv.id];
    p[lay][lv.id] = { wpm: Math.max(n.wpm, old ? old.wpm : 0), acc: Math.max(n.acc, old ? old.acc : 0), stars: Math.max(st, old ? old.stars : 0) };
    A.set("kb", p);
  }
  const hasNext = lvlIdx < NIVEAUX.length - 1;
  root.querySelector("#res").innerHTML = `<div class="panel" style="margin-bottom:12px" role="status">
    <h3>${esc(t(pass ? "kb.reussi" : "kb.rate"))} ${pass ? `<span class="stars">${stars(st)}</span>` : ""}</h3>
    <p class="fr">${n.wpm} ${esc(t("kb.mpm"))}, ${n.acc} %, ${run.err} ${esc(t("kb.erreurs").toLowerCase())}</p>
    <div class="row"><button class="btn ghost" type="button" id="again">${esc(t("kb.refaire"))}</button>
    ${pass && hasNext ? `<button class="btn" type="button" id="nxt">${esc(t("kb.niveauSuivant"))}</button>` : ""}</div></div>`;
  root.querySelector("#again").onclick = () => { draw(); root.querySelector("#inp").focus(); };
  const nx = root.querySelector("#nxt"); if (nx) nx.onclick = () => { lvlIdx++; A.set("kbLevel", lvlIdx); draw(); root.querySelector("#inp").focus(); };
  if (pass) root.querySelectorAll(".levels .stars")[lvlIdx].textContent = stars(best(lay, lv.id).stars);
  (nx || root.querySelector("#again")).focus();
}

A.views.clavier = { show: () => { lvlIdx = Math.min(A.get("kbLevel", 0), NIVEAUX.length - 1); if (!unlocked(lvlIdx)) lvlIdx = 0; draw(); } };
}
