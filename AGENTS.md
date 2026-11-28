# AGENTS.md — Suivi d'Agathe

PWA statique : `index.html` (UI), `styles.css`, `app.js` (données + export), `sw.js` (hors ligne), `manifest.webmanifest`, deux icônes PNG. Pas de build, pas de dépendances. Lire `README.md` pour le parcours utilisateur.

## Pièges à ne pas introduire

- **Aucun `package.json`, framework, bundler ni suite de tests.** Ne pas en ajouter : l'appli doit rester 100 % statique. Vérifier avec `node --check app.js` et `node --check sw.js`.
- **Tous les chemins sont relatifs (`./...`)** car GitHub Pages sert sous `/agathe/`. Un chemin absolu `/...` casse l'appli.
- **Toute modification d'un fichier mis en cache exige d'incrémenter `CACHE = 'agathe-v1'` dans `sw.js`**, sinon les téléphones gardent l'ancienne version. Un nouvel asset doit aussi être ajouté à `FICHIERS` dans `sw.js`.
- **Schéma `localStorage` `agathe_entries_v1`** : `{id, type, date, time, intensite, duree, note}`. Aucune migration dans `lire()` : changer le format casse les données déjà enregistrées.
- `pipi` n'a volontairement ni intensité ni durée ; ne pas uniformiser le formulaire. Le CSV écrit la valeur brute (`fort`) tandis que l'historique affiche `Fort`.
- Interface, commentaires et messages en français.

## Déploiement et vérification

- Pas de CI : GitHub Pages déploie la branche `main`, dossier `/(root)`. Un push sur `main` = mise en ligne sur `https://bouls631.github.io/agathe/`.
- Le service worker exige HTTPS ou `localhost` : tester en `file://` ne fonctionne pas. Serveur local : `python -m http.server 8000`.
- Test manuel minimal : saisir un `tete`, un `ventre` et un `pipi`, exporter le CSV, puis couper le réseau et recharger. Attendre la fin du `cache.addAll` du service worker avant d'inspecter le cache (un contrôle trop précoce montre un cache vide).
- CSV : séparateur `;`, BOM UTF-8, colonnes `Date;Heure;Type;Intensité;Durée (min);Note` — ne pas passer en virgules, Excel français ne les ouvrirait pas correctement.
