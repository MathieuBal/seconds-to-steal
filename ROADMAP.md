# Plan de production — Seconds to Steal

Ce fichier est la feuille de route de référence. Les issues GitHub suivent les tâches et leurs critères d'acceptation ; les commits matérialisent les changements. Aucun ticket n'est clos sans preuve de réalisation et validation appropriée. Les documents sont en français, les identifiants de code en anglais par défaut.

## Situation de départ
- Dépôt public, branche main. Documentation initiale et référentiel gameplay présents.
- Sources Sablier non récupérées. Ne pas présenter une réimplémentation comme une migration.
- Cel-shading 3D choisi. Lore manoir magique et salle bibliothèque proposés, à valider.
- Aucun build jouable dans ce dépôt. Aucun moteur graphique choisi.

## Jalons et ordre d'exécution
| Jalon | Travail | Livrable / porte de validation | État |
|---|---|---|---|
| M0 | #1 Récupération et audit | Sources, licences, dépendances, lancement reproductible, inventaire du gameplay | Bloqué |
| M1 | #2 Architecture | Décision technique argumentée, contrats simulation/rendu/réseau, stratégie de tests | À faire ; audit requis |
| M2 | #3 Lore et DA | Bible visuelle, références originales, test de rendu, validation du concepteur | En cours ; indépendant de M0 |
| M3 | Prototype technique 3D | Caméra, grille, shader, obstacles et assets modulaires sur une scène d'essai | À faire |
| M4 | Vertical slice | Bibliothèque jouable avec cartes, sablier, coffre, dalle temporelle, sorties, animations et HUD | À faire |
| M5 | Exploration complète | Génération non linéaire, mobilier, étages, objectifs, régressions | À faire |
| M6 | Multijoueur | Synchronisation, autorité, reconnexion et tests de sessions | À faire |
| M7 | Stabilisation | Profilage, accessibilité, équilibrage, tests de build et déploiement | À faire |

## Prochaine action concrète
Deux voies indépendantes :
1. Récupérer les sources originales pour M0. À défaut, décider explicitement avec le concepteur d'une reconstruction ; documenter les règles manquantes comme hypothèses.
2. Faire un test visuel original de la bibliothèque en cel-shading avant de produire une bibliothèque d'assets. Ce test est un concept ou une scène expérimentale, pas une version jouable du jeu.

## Discipline de développement
- Un ticket = objectif, périmètre, dépendances, critères d'acceptation et preuve de validation.
- Privilégier des branches de travail et des pull requests pour le code ; garder main dans un état reproductible. Documentation initiale directement sur main.
- Commits explicites et petits ; ne pas écraser un fichier sans relire son contenu.
- Tests de non-régression sur les mécaniques avant et après chaque refonte.
- Actualiser la feuille de route et les issues à chaque jalon ; noter les décisions non validées.
- Ne jamais publier de secrets, de ressources sans droits, ni de données privées. Si confidentialité souhaitée, passer le dépôt en privé avant import.
- Ne pas confondre image conceptuelle, asset 3D, prototype technique et fonctionnalité intégrée.

## Documents de référence
- [Gameplay et contrats de régression](docs/gameplay-reference.md)
- [Bible visuelle](docs/visual-bible.md)
- [Backlog GitHub](https://github.com/MathieuBal/seconds-to-steal/issues)
