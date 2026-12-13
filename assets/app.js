/* Noyau du site : stockage, langue, navigation, outils communs, page d'accueil. */
{
const App = window.App = {};

/* ---- stockage local (sur l'appareil du visiteur) ---- */
App.get = (k, d) => { try { const v = localStorage.getItem("tcf." + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } };
App.set = (k, v) => { try { localStorage.setItem("tcf." + k, JSON.stringify(v)); } catch (e) {} };
App.del = k => { try { localStorage.removeItem("tcf." + k); } catch (e) {} };

/* ---- outils ---- */
App.esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
/* Règle officielle : un mot = tout ensemble de signes placé entre deux espaces.
   On ignore les signes de ponctuation isolés (« ! », « ? », « : »). */
App.countWords = t => (t || "").split(/\s+/).filter(w => /[\p{L}\p{N}]/u.test(w)).length;
App.fmt = s => { s = Math.max(0, Math.round(s)); return String(Math.floor(s / 60)).padStart(2, "0") + ":" + String(s % 60).padStart(2, "0"); };
App.shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
App.today = () => { const d = new Date(); return d.toLocaleDateString(App.lang === "ar" ? "ar-MA" : "fr-CA", { day: "numeric", month: "short", year: "numeric" }); };

App.toast = msg => {
  const t = document.createElement("div"); t.className = "toast"; t.setAttribute("role", "status"); t.textContent = msg;
  document.body.appendChild(t); setTimeout(() => t.remove(), 2600);
};
App.confirm = (msg, oui, non) => new Promise(res => {
  const m = document.createElement("div"); m.className = "modal";
  m.innerHTML = `<div class="panel" role="dialog" aria-modal="true"><p></p><div class="row"><button class="btn red" data-r="1"></button><button class="btn ghost" data-r="0"></button></div></div>`;
  m.querySelector("p").textContent = msg; m.querySelector("[data-r='1']").textContent = oui; m.querySelector("[data-r='0']").textContent = non;
  m.addEventListener("click", e => { const b = e.target.closest("[data-r]"); if (b || e.target === m) { m.remove(); res(b && b.dataset.r === "1"); } });
  document.body.appendChild(m); m.querySelector("[data-r='0']").focus();
});
App.copy = async (txt, okMsg) => { try { await navigator.clipboard.writeText(txt); App.toast(okMsg); } catch (e) { App.toast("Ctrl + C"); } };

/* ---- langue ---- */
App.lang = App.get("lang", (window.CONFIG && CONFIG.langueParDefaut) || "ar");
App.t = k => (I18N[App.lang] && I18N[App.lang][k]) || I18N.fr[k] || k;
App.L = o => (o && (o[App.lang] || o.fr)) || "";
App.applyLang = () => {
  const h = document.documentElement; h.lang = App.lang; h.dir = App.lang === "ar" ? "rtl" : "ltr";
  document.querySelectorAll("[data-i18n]").forEach(el => { el.textContent = App.t(el.dataset.i18n); });
  App.renderHome();
  const v = App.current && App.views[App.current]; if (v && v.show) v.show();
};
document.getElementById("langBtn").addEventListener("click", () => {
  App.lang = App.lang === "ar" ? "fr" : "ar"; App.set("lang", App.lang); App.applyLang();
});

/* ---- navigation (#accueil, #ecrire, #examen…) ---- */
App.views = {};
const NAMES = ["accueil", "pourquoi", "ecrire", "examen", "grammaire", "clavier", "methode", "progres"];
App.route = () => {
  let n = (location.hash || "").slice(1); if (!NAMES.includes(n)) n = "accueil";
  if (App.current && App.current !== n) { const old = App.views[App.current]; if (old && old.hide) old.hide(); }
  App.current = n;
  document.querySelectorAll(".view").forEach(v => v.classList.toggle("hidden", v.id !== "v-" + n));
  document.querySelectorAll(".nav a").forEach(a => { if (a.getAttribute("href") === "#" + n) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current"); });
  const v = App.views[n]; if (v && v.show) v.show();
  window.scrollTo(0, 0);
};
App.go = (n, opts) => { App.next = opts || null; if (location.hash === "#" + n) App.route(); else location.hash = n; };
window.addEventListener("hashchange", App.route);

/* liens internes de la page Méthode (sans changer le #) */
document.addEventListener("click", e => {
  const a = e.target.closest("[data-go]"); if (!a) return;
  e.preventDefault(); const t = document.getElementById(a.dataset.go); if (t) t.scrollIntoView({ behavior: "smooth" });
});

/* ---- accueil ---- */
App.renderHome = () => {
  document.getElementById("homeTasks").innerHTML = [1, 2, 3].map(n => {
    const T = TASKS[n];
    return `<tr><td><div class="tn">${App.esc(App.L(T.nom))}</div><div class="td">${App.esc(App.L(T.desc))}</div></td>
      <td class="num"><span dir="ltr">${T.min} – ${T.max}</span></td><td class="num"><span class="fr">${T.time} min</span></td>
      <td class="go"><button class="btn" type="button" data-task="${n}">${App.esc(App.t("choix.go"))}</button></td></tr>`;
  }).join("");
};
document.getElementById("homeTasks").addEventListener("click", e => {
  const b = e.target.closest("[data-task]"); if (b) App.go("ecrire", { tache: +b.dataset.task });
});

/* la copie de démonstration s'écrit toute seule */
{
  const txt = "Le télétravail divise. Pour Laurent, travailler à domicile représente un progrès : il évite les trajets et passe plus de temps avec sa famille. Inès, au contraire, s'est sentie isolée…";
  const el = document.getElementById("demoText"), cnt = document.getElementById("demoCount"), clk = document.getElementById("demoClock");
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let i = 0, sec = 29 * 60 + 41;
  const step = () => {
    if (App.current !== "accueil") return setTimeout(step, 800);
    i = i >= txt.length ? 0 : i + 1;
    el.textContent = txt.slice(0, i); cnt.textContent = App.countWords(txt.slice(0, i));
    setTimeout(step, i === 0 ? 900 : (txt[i - 1] === " " ? 90 : 45) + Math.random() * 60);
  };
  if (still) { el.textContent = txt; cnt.textContent = App.countWords(txt); }
  else { step(); setInterval(() => { if (App.current === "accueil") { sec = sec > 0 ? sec - 1 : 30 * 60; clk.textContent = App.fmt(sec); } }, 1000); }
}

document.getElementById("lienYt").href = (window.CONFIG && CONFIG.youtube) || "#";
document.getElementById("lienSite").href = (window.CONFIG && CONFIG.site) || "#";

/* démarrage après le chargement de tous les modules */
window.addEventListener("DOMContentLoaded", () => { App.applyLang(); App.route(); });
}
