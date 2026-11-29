# Atelier 02 — Bibliothèque occulte interactive (v0.2)

Références : #3, #4, #5. La direction artistique cel-shading a été approuvée lors du retour utilisateur. Cette scène est une expérimentation indépendante, pas une migration des sources Sablier.

## Tester
https://mathieubal.github.io/seconds-to-steal/ — branche gh-pages, même contenu que index.html de cette branche au moment de la publication v0.2. Three.js 0.160.0 via jsDelivr, WebGL requis.

Sur ordinateur, cliquer ou glisser-déposer les cartes sur le terrain ; sur mobile, toucher les cartes. Les flèches du clavier suivent les directions cardinales (E = +x, N = -z), E minuscule permet d'interagir. Les cartes sont réutilisables uniquement pour ce test. Contours, grille et vue haute sont conservés.

Parcours de test depuis le départ : Est, Nord, Nord, Interagir (coffre), Est, Interagir (porte), Est, Est, Nord. La porte est verrouillée jusqu'à obtention de la clé ; la clé est consommée et le passage de trois cases révélé.

## Animation
Respiration et mouvement de cape au repos, marche articulée et interpolée, orientation, geste d'interaction, coffre à charnière, apparition de la clé, porte à pivot, réaction des cartes et de la bougie. Les mouvements logiques sont indépendants de l'interpolation visuelle. Durées et modèles provisoires.

## Validation
13 assertions exécutées sur la fonction pure stepGame avant publication : action distante refusée, déplacement d'une case, collision, passage verrouillé, clé manquante, obtention unique, consommation, accès et limites du passage, retour, action invalide. Le résultat ne couvre pas le rendu WebGL, les interactions navigateur ni les performances. La scène n'a pas été exécutée en navigateur par l'assistant ; retours du concepteur nécessaires. Le contenu source et celui de gh-pages ont été comparés par SHA de blob et sont identiques à la publication.

## Hors périmètre
Sablier fonctionnel, pioche et défausse définitives, règles des cartes spéciales, génération complète, réseau. La mécanique des clés est une proposition expérimentale : type et nombre de clés, consommation, emplacements, raccourcis et équilibrage restent à valider. Le passage actuel est une petite annexe, non un raccourci reliant deux branches. Aucun choix définitif de moteur.
