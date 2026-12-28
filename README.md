# AtlasBNB

Prototype front-end (React + Vite + TypeScript) d'une plateforme de location courte durée.
Données fictives et état stocké dans le navigateur (localStorage, clé `atlasbnb_v1`) ; paiement, connexion et carte simulés.
Aucune réservation ni aucun message n'est envoyé : les hôtels listés sont présentés à titre d'information et ne sont pas réservables.

## Commandes

| Commande | Rôle |
| --- | --- |
| `npm install` puis `npm run dev` | Serveur de développement (http://localhost:5173) |
| `npm test` | Tests de la logique métier (`src/lib.ts`) — Node ≥ 22.18 ou ≥ 23.6 |
| `npm run lint` | Analyse statique (oxlint) |
| `npm run format` | Mise en forme du code (Prettier) ; `npm run format:check` vérifie sans modifier |
| `npm run build` | Build de production dans `dist/` |
| `npm run build:preview` | Aperçu en un seul fichier → `dist/index.html`, à ouvrir directement dans le navigateur |

`npm run build:preview` fonctionne dans tous les terminaux. Équivalent manuel :
`VITE_MEMORY=1 npx vite build` (bash) ou `$env:VITE_MEMORY=1; npx vite build` (PowerShell).

## Déploiement

Le build normal utilise des URL classiques (`/room/l1`, `/trips`…) : l'hébergeur doit renvoyer `index.html`
pour toute route inconnue (règle « SPA fallback »), sinon un rechargement de page donne une 404.
L'aperçu en un seul fichier n'a pas ce besoin (navigation en mémoire, mais l'URL ne change pas).

## Organisation

- `src/data.ts` — logements, hôtels et avis fictifs
- `src/lib.ts` — dates, prix, validation d'un séjour, remboursements (sans React, testé dans `tests/`)
- `src/store.tsx` — état global et sauvegarde locale
- `src/ui.tsx`, `src/Photo.tsx` — composants partagés
- `src/pages_*.tsx` — pages voyageur, hôte et compte
