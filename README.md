# Fiefs et Couronnes

Jeu de stratégie médiéval en temps réel, en solo contre l'ordinateur, conçu pour le smartphone. Il s'installe sur l'écran d'accueil et fonctionne hors connexion.

## Lancer le jeu en local

Aucune compilation ni dépendance :

    python3 -m http.server 8000

Puis ouvrir http://localhost:8000.

## Fichiers

- `index.html` : écrans, panneaux et styles
- `regles.js` : équilibrage (coûts, unités, difficulté), carte, déplacements, combats, adversaire
- `rendu.js` : dessins, affichage, gestes, sauvegarde
- `sw.js` : mode hors connexion
- `manifest.webmanifest` : nom, icônes et mode plein écran

## Publier une modification

Changer `VERSION` dans `sw.js` à chaque mise en ligne (`fiefs-2`, `fiefs-3`…), sinon les joueurs gardent l'ancienne version en mémoire.

Les polices Alegreya Sans et Grenze Gotisch sont sous licence libre, voir `LICENCE-polices.txt`.
