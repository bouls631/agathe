# Suivi d'Agathe

Petite appli installable (PWA) pour noter sur le téléphone les maux de tête, les maux de ventre et le pipi au lit, **même hors ligne**. Les données ne quittent jamais le téléphone : elles sont stockées dans le `localStorage` du navigateur, aucun serveur, aucun compte.

## Mise en ligne (une seule fois)

1. Créer un repo (déjà fait ici : `bouls631/agathe`) et y pousser les fichiers.
2. Dans le repo, aller dans **Settings → Pages**.
3. **Build and deployment** → Source : **Deploy from a branch**.
4. Branch : `main`, dossier : `/(root)`, puis **Save**.
5. L'appli est alors disponible sur `https://bouls631.github.io/agathe/`.

## Installer sur le téléphone

- **iPhone (Safari)** : ouvrir l'URL → bouton **Partager** → **Sur l'écran d'accueil**.
- **Android (Chrome)** : ouvrir l'URL → menu ⋮ → **Installer l'appli**.

La première ouverture doit se faire avec internet : le service worker met alors tout en cache. Ensuite l'appli fonctionne sans réseau.

## Utilisation

1. Toucher 🤕 **Maux de tête**, 🫃 **Ventre** ou 💧 **Pipi au lit**.
2. Pour tête/ventre : choisir **Faible / Moyen / Fort**, éventuellement une durée en minutes. Pour pipi : seulement la date et l'heure.
3. Vérifier la date et l'heure (pré-remplies à « maintenant »), ajouter une note si besoin, **Enregistrer**.
4. **Exporter vers Excel (CSV)** télécharge `suivi-agathe-AAAA-MM-JJ.csv`, directement ouvrable dans Excel (séparateur `;`, accents conservés).

## Modifier l'appli

Les fichiers sont simples : `index.html` (interface), `styles.css` (couleurs et boutons), `app.js` (données et export), `sw.js` (hors ligne).

Si vous changez `sw.js` ou un fichier mis en cache, incrémentez la version `agathe-v1` dans `sw.js` pour que les téléphones reinstallent la nouvelle version au prochain chargement.

## Attention

Les données sont liées au navigateur/téléphone. Effacer les données du site ou changer de téléphone les supprime. Pensez à exporter régulièrement le CSV.
