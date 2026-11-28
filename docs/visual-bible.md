# Bible visuelle v0.1 — Bibliothèque occulte

## Statut
Direction **cel-shading 3D** choisie par le concepteur. Le manoir d'un magicien, la bibliothèque et les paramètres visuels ci-dessous sont des propositions de préproduction à valider sur un rendu réel. Aucun modèle 3D ni shader n'est encore produit.

## Identité
Fantasy de cambriolage, mystérieuse, élégante, malicieuse et chaleureuse. Ni photoréalisme ni diorama de figurines comme direction dominante. Personnages expressifs, masses sculptées lisibles, aplats colorés, ombres par paliers. Le décor sert la tactique plutôt que de la masquer.

## Caméra et grille
- Caméra orthographique plongeante ; commencer les essais à 60° d'élévation et 45° d'azimut, sans imposer ce cadrage définitif.
- Une unité de monde = une case logique (convention proposée). Origine et pivots des assets alignés sur la grille ; empreintes de collision déclarées indépendamment des meshes.
- Les tuiles sont de véritables géométries 3D. Pas de surface dessinée en perspective simulée.
- Les murs proches de la caméra sont abaissés ou masqués ; les obstacles conservent une empreinte lisible. Le joueur, les passages et les objets interactifs restent visibles.
- Le dépôt d'une carte ne sélectionne jamais une destination. Voir [référentiel gameplay](gameplay-reference.md).

## Palette de départ (sRGB, à tester à l'écran)
| Fonction | Couleur | Hex |
|---|---|---|
| Bois sombre | Noyer | #53352D |
| Bois éclairé | Chêne ambré | #A7754C |
| Sol | Pierre fumée | #B4A18C |
| Textile | Bordeaux | #77384A |
| Ombres | Bleu ardoise | #323448 |
| Métal | Laiton | #B99A59 |
| Temps | Turquoise | #46D8CA |
| Magie | Violet | #A88AF5 |
| Trésor | Or | #F0BD61 |
| Alerte | Rouge | #E36C63 |

Les couleurs interactives sont également distinguées par symboles, silhouettes et états ; ne pas dépendre exclusivement de la couleur.

## Matériaux et lumière
Bois à veinage stylisé peu bruité, pierre aux joints visibles, textiles mats, métal patiné, cristal magique. Tester 2–3 niveaux d'ombre, contour léger sélectif et ombres de contact. Éclairage d'ambiance chaud et source principale directionnelle ; émissions turquoise pour le temps, or pour le butin. Limiter le bloom et les lumières dynamiques ; contrôler les performances sur la cible web si confirmée.

## Salle témoin
Bibliothèque occulte : salle rectangulaire avec deux ou trois sorties, table centrale, circulation des deux côtés, bibliothèques en périphérie, coffre, dalle temporelle et artefact test. Proposition initiale : grille 7 × 7, à ajuster selon le gameplay récupéré. Les objets bloquants doivent correspondre à des cases explicites et les objectifs rester accessibles.

## Personnage
Voleur à silhouette agile, cape courte ou manteau asymétrique, tête et épaules lisibles depuis le haut. Palette distincte du décor, proportions stylisées, sans micro-détails. Animations minimales : repos, marche, interaction, retour d'action. Le déplacement animé représente la décision de simulation ; il ne modifie pas la distance logique.

## Catalogue d'assets
| Priorité | Asset | Empreinte indicative | États / variantes |
|---|---|---|---|
| P1 | Tuile de sol | 1×1 | praticable, variation décorative |
| P1 | Mur / angle / ouverture | bord de case | visible, masqué, passage |
| P1 | Voleur | 1×1 | repos, marche, interaction |
| P1 | Bibliothèque | 1×2 | bloquant |
| P1 | Table | 2×1 | bloquant |
| P1 | Coffre | 1×1 | fermé, ouvert |
| P1 | Dalle temporelle | 1×1 | disponible, consommée |
| P2 | Piédestal / relique | 1×1 | disponible, collectée |
| P2 | Sortie / seuil | bord de case | visible, activable selon règles |
| P3 | Tapis, livres, fioles, chandeliers | décor | pas de collision supplémentaire non déclarée |

Les empreintes sont des hypothèses de production, pas des règles historiques. Prévoir format d'échange glTF/GLB si compatible avec le moteur, unités homogènes, pivots stables, matériaux mutualisés et noms explicites. Budget de triangles/textures à fixer après benchmark, pas arbitrairement.

## Interface
Sablier très identifiable, main de cartes lisible, objectif et feedback d'action. Cadres sobres et typographie claire. La zone de dépôt couvre le terrain, conformément au gameplay. Les effets temporels ont un état actif et consommé visuellement distinct.

## Critères de validation de la scène
- [ ] Comparer au moins deux rendus cel-shading du même cadrage (contours légers vs sans contours).
- [ ] À la résolution de jeu, distinguer personnage, cases libres, obstacles, sorties, coffre et dalle temporelle sans zoom.
- [ ] Parcours alternatifs autour du mobilier ; aucun masquage du joueur par les murs.
- [ ] Reconnaître les interactifs sans dépendre uniquement des couleurs.
- [ ] Vérifier les animations, le sablier et les cartes sans altérer les règles existantes.
- [ ] Mesurer temps de chargement, fluidité et coût des ombres sur un appareil de référence à définir.
- [ ] Valider la scène avec le concepteur avant de multiplier les assets.

## Décisions ouvertes
Lore définitif, design final du voleur, angle de caméra, contours, shader, moteur, résolution cible, budget d'assets et design UI final. Le code original reste à récupérer.
