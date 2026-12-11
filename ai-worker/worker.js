/* Service de correction par IA (pour plus tard) – Cloudflare Worker.
   Il reçoit le texte du candidat et renvoie : { note, nclc, resume, corrections: [{ extrait, correction, explication }] }.
   La clé API reste secrète dans Cloudflare (variable ANTHROPIC_API_KEY), jamais dans le site. */

const ORIGINE_AUTORISEE = "*"; // remplacez par l'adresse de votre site, ex. "https://tcf.twinsimmigration.com"

export default {
  async fetch(req, env) {
    const cors = { "Access-Control-Allow-Origin": ORIGINE_AUTORISEE, "Access-Control-Allow-Methods": "POST, OPTIONS", "Access-Control-Allow-Headers": "Content-Type" };
    if (req.method === "OPTIONS") return new Response(null, { headers: cors });
    if (req.method !== "POST") return new Response("POST seulement", { status: 405, headers: cors });

    const { tache, consigne, documents = [], texte = "", langue = "fr" } = await req.json();
    if (!texte || texte.length > 3000) return Response.json({ erreur: "texte vide ou trop long" }, { status: 400, headers: cors });

    const limites = { 1: "60 à 120 mots", 2: "120 à 150 mots", 3: "120 à 180 mots (partie 1 : 40 à 60, partie 2 : 80 à 120)" }[tache] || "";
    const prompt = `Tu es correcteur de l'épreuve d'expression écrite du TCF Canada.
Tâche ${tache} (${limites}). Consigne : ${consigne}
${documents.length ? "Documents : " + documents.join(" / ") : ""}
Texte du candidat :
"""${texte}"""
Évalue selon : respect de la consigne, cohérence, lexique, grammaire, orthographe.
Réponds UNIQUEMENT en JSON : {"note": nombre sur 20, "nclc": "niveau NCLC estimé", "resume": "3 phrases de bilan en ${langue === "ar" ? "arabe simple" : "français"}", "corrections": [{"extrait": "passage fautif exact", "correction": "version corrigée", "explication": "règle en une phrase en ${langue === "ar" ? "arabe simple" : "français"}"}]}. Au maximum 12 corrections.`;

    const r = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: { "x-api-key": env.ANTHROPIC_API_KEY, "anthropic-version": "2023-06-01", "content-type": "application/json" },
      body: JSON.stringify({ model: env.MODEL || "claude-sonnet-5-5", max_tokens: 2000, messages: [{ role: "user", content: prompt }] })
    });
    if (!r.ok) return Response.json({ erreur: "service IA indisponible" }, { status: 502, headers: cors });
    const data = await r.json();
    const txt = (data.content || []).map(c => c.text || "").join("");
    try { return Response.json(JSON.parse(txt.slice(txt.indexOf("{"), txt.lastIndexOf("}") + 1)), { headers: cors }); }
    catch (e) { return Response.json({ erreur: "réponse illisible" }, { status: 502, headers: cors }); }
  }
};
