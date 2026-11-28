# Référentiel de gameplay — v0.1

Statut : document de reprise, non implémenté dans ce dépôt. Sources : échanges de conception du prototype Sablier du 28 novembre 2026. Les règles explicitement demandées sont séparées des fonctionnalités rapportées par le prototype et des décisions ouvertes.

## 1. Exigences validées par le concepteur

- **G01 — Carte normale :** un déplacement normal parcourt exactement une case. Aucune carte normale ne permet une portée supérieure.
- **G02 — Cartes spéciales :** seules les cartes spéciales peuvent permettre une portée supérieure à une case. Leur catalogue et leurs effets restent à récupérer.
- **G03 — Interaction :** glisser-déposer une carte de déplacement n'importe où sur le terrain déclenche automatiquement le mouvement, sans sélectionner de case cible. La position du dépôt ne détermine pas la destination.
- **G04 — Topologie :** les tuiles peuvent avoir plusieurs sorties ; l'exploration doit proposer des embranchements et des boucles plutôt qu'un parcours linéaire.
- **G05 — Obstacles :** le mobilier et les éléments de décor peuvent bloquer des cases et doivent avoir un effet réel sur les déplacements.
- **G06 — Ambiance :** les salles doivent être habillées, chaleureuses et reconnaissables, sans sacrifier la lisibilité du plateau.

## 2. Fonctionnalités rapportées du prototype à vérifier sur les sources

Jeu en temps réel, sablier central, exploration progressive, dalles temporelles retournant le sablier à usage unique, coffres, relique et fuite, trois étages. Version solo publiée ; serveur multijoueur prototypé mais non hébergé. Une version antérieure aurait été testée sur 300 donjons meublés avec huit tests passants : ce résultat n'a pas été reproduit dans ce dépôt.

## 3. Décisions ouvertes — ne pas inventer lors de la migration

Durée initiale du sablier, comportement exact lors du retournement et à expiration ; constitution et renouvellement de la main ; résolution d'une carte bloquée ; choix automatique de direction et arbitrage des chemins ; effets des cartes spéciales ; conditions exactes de révélation des tuiles, transitions d'étage, coffres, relique et victoire/défaite ; coopération et synchronisation multijoueur.

## 4. Contrats de régression proposés

| ID | Scénario | Résultat attendu |
|---|---|---|
| T01 | Jouer une carte normale sur un mouvement légal | Distance d'une case exactement |
| T02 | Déposer la même carte à différents endroits du terrain, à état identique | Même décision de déplacement, indépendamment du dépôt |
| T03 | Jouer une carte normale avec destination éloignée | Aucun déplacement de plus d'une case |
| T04 | Rencontrer une case occupée par un obstacle bloquant | Le personnage ne traverse ni n'occupe cette case |
| T05 | Générer des plans avec plusieurs sorties | Des choix de chemins existent ; les boucles doivent être possibles |
| T06 | Générer et meubler des plans | Les objectifs obligatoires demeurent atteignables (proposition de garde-fou) |
| T07 | Retourner une dalle temporelle déjà consommée | Aucun second retournement par cette dalle (à confirmer sur les sources) |

Ces scénarios ne sont pas des résultats de tests. Les cas limites restent à préciser.

## 5. Contrat de séparation technique proposé

Le modèle de grille, le graphe de salles, les collisions, les cartes, le temps et les objectifs doivent pouvoir fonctionner sans caméra ni modèle 3D. Le rendu lit l'état du jeu ; une interaction envoie une intention de jeu et ne décide pas directement des collisions. La simulation demeure l'autorité sur la position du personnage. Ce contrat ne fixe ni moteur ni langage avant audit.

## 6. Cible graphique

Vue du dessus plongeante, tuiles en 3D, figurines stylisées ou cel-shading. Le manoir d'un magicien exploré par des voleurs est une piste de lore, pas un choix définitif. La première tranche jouable doit démontrer lisibilité de la grille, mobilier bloquant, plusieurs sorties, mouvement par carte, présence du sablier et ambiance cohérente. Aucun asset ni rendu final n'est validé à ce stade.
