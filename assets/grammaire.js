/* Grammaire : liste des thèmes, quiz avec explication immédiate, révision mixte. */
{
const A = window.App, esc = A.esc, t = A.t;
const root = document.getElementById("v-grammaire");
let quiz = null; /* { id, titre, qs: [{...q, theme}], rep: {} } */

const scores = () => A.get("gram", {});

function list() {
  quiz = null;
  const sc = scores();
  root.innerHTML = `<div class="band"><div class="wrap">
    <h1>${esc(t("gr.titre"))}</h1><p>${esc(t("gr.intro"))}</p>
    <div class="themes">${THEMES.map(th => {
      const b = sc[th.id], pct = b ? Math.round(b.best / b.total * 100) : 0;
      return `<button class="theme" type="button" data-th="${th.id}"><span style="flex:1"><b>${esc(A.L(th.titre))}</b>
        <span class="meter" aria-hidden="true"><i style="width:${pct}%"></i></span>
        <span class="small mute">${b ? `${esc(t("gr.meilleur"))} : ${b.best} / ${b.total}` : esc(t("gr.jamais"))}</span></span></button>`;
    }).join("")}</div>
    <div class="row" style="margin-top:20px"><button class="btn" type="button" id="mix">${esc(t("gr.mixte"))}</button></div>
  </div></div>`;
  root.querySelector(".themes").onclick = e => { const b = e.target.closest("[data-th]"); if (b) start(b.dataset.th); };
  root.querySelector("#mix").onclick = () => start("mixte");
}

function start(id) {
  if (id === "mixte") {
    const all = THEMES.flatMap(th => th.q.map(q => ({ ...q, theme: th.id })));
    quiz = { id, qs: A.shuffle(all).slice(0, 10), rep: {} };
  } else {
    const th = THEMES.find(x => x.id === id); if (!th) return list();
    quiz = { id, qs: A.shuffle(th.q.map(q => ({ ...q, theme: id }))), rep: {} };
  }
  /* mélanger l'ordre des choix en gardant la bonne réponse */
  quiz.qs = quiz.qs.map(q => { const o = A.shuffle(q.o.map((x, i) => ({ x, ok: i === q.r }))); return { ...q, o: o.map(v => v.x), r: o.findIndex(v => v.ok) }; });
  draw(); window.scrollTo(0, 0);
}

function draw() {
  const th = THEMES.find(x => x.id === quiz.id);
  const done = Object.keys(quiz.rep).length, good = quiz.qs.filter((q, i) => quiz.rep[i] === q.r).length;
  root.innerHTML = `<div class="band"><div class="wrap">
    <button class="btn ghost" type="button" id="back">${esc(t("gr.retour"))}</button>
    <h1 style="margin-top:18px">${esc(th ? A.L(th.titre) : t("gr.mixte"))}</h1>
    ${th ? `<div class="panel" style="margin-bottom:18px"><h3>${esc(t("gr.rappel"))}</h3><p class="fr" style="margin:0">${esc(th.rappel.fr)}</p>${A.lang === "ar" ? `<p style="margin:10px 0 0">${esc(th.rappel.ar)}</p>` : ""}</div>` : ""}
    <ol class="qs">${quiz.qs.map((q, i) => {
      const a = quiz.rep[i], answered = a !== undefined;
      return `<li class="q"><div class="phr fr">${i + 1}. ${esc(q.q)}</div>
        <div class="opts fr">${q.o.map((o, j) => `<button type="button" data-q="${i}" data-o="${j}" ${answered ? "disabled" : ""} class="${answered && j === q.r ? "good" : answered && j === a ? "bad" : ""}">${esc(o)}</button>`).join("")}</div>
        ${answered ? `<div class="expl">${esc(A.lang === "ar" ? q.ar : q.fr)}</div>` : ""}</li>`;
    }).join("")}</ol>
    <div class="panel" style="margin-top:18px" aria-live="polite">
      <h3>${esc(t("gr.score"))} : <span class="fr">${good} / ${quiz.qs.length}</span></h3>
      ${done === quiz.qs.length ? `<p>${esc(t(good / quiz.qs.length >= 0.8 ? "gr.bravo" : "gr.encore"))}</p>` : ""}
      <button class="btn" type="button" id="redo">${esc(t("gr.refaire"))}</button>
    </div>
  </div></div>`;
  root.querySelector("#back").onclick = list;
  root.querySelector("#redo").onclick = () => start(quiz.id);
  root.querySelector(".qs").onclick = e => {
    const b = e.target.closest("[data-q]"); if (!b) return;
    const i = +b.dataset.q; if (quiz.rep[i] !== undefined) return;
    quiz.rep[i] = +b.dataset.o;
    if (Object.keys(quiz.rep).length === quiz.qs.length && quiz.id !== "mixte") {
      const sc = scores(), g = quiz.qs.filter((q, k) => quiz.rep[k] === q.r).length, prev = sc[quiz.id];
      sc[quiz.id] = { best: Math.max(g, prev ? prev.best : 0), total: quiz.qs.length, last: g }; A.set("gram", sc);
    }
    const y = window.scrollY; draw(); window.scrollTo(0, y);
    const nb = root.querySelector(`[data-q="${i}"]`); if (nb) nb.closest(".q").querySelector(".expl")?.scrollIntoView({ block: "nearest" });
  };
}

A.views.grammaire = {
  show: () => {
    const want = A.next; A.next = null;
    if (want && want.theme) return start(want.theme);
    quiz ? draw() : list();
  }
};
}
