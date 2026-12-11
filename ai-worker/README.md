# Correction par IA (étape 2, plus tard)

Le site fonctionne déjà sans IA. Quand vous voudrez ajouter la correction automatique :

1. Créez un compte gratuit sur https://dash.cloudflare.com puis ouvrez **Workers & Pages › Create › Create Worker**.
2. Collez le contenu de `worker.js` dans l'éditeur, puis **Deploy**.
3. Dans le Worker : **Settings › Variables and Secrets › Add** → nom `ANTHROPIC_API_KEY`, type *Secret*, valeur = votre clé API (console.anthropic.com).
4. Copiez l'adresse du Worker (ex. `https://tcf-correction.votre-nom.workers.dev`).
5. Dans `config.js` du site, mettez cette adresse dans `aiEndpoint: "..."` et publiez.

Chaque correction coûte quelques centimes de crédit API. Pensez à limiter l'usage (ex. un nombre de corrections par jour) avant d'ouvrir le service au public.
