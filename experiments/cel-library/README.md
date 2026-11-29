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

## v0.3 — Le temps s'écoule

Déploiement : `f1db090` sur gh-pages ; source `d096ee6` dans PR #9. Les blobs source et déploiement sont identiques.

- Sablier véritablement 3D dans un second viewport du même renderer, durée expérimentale 120 s, départ à la première action valide. La dalle (-2,2) se consomme au premier passage et inverse le temps restant et écoulé : un retournement trop tôt est défavorable. Expiration bloquante ; Rejouer relance la scène. Aucun objectif de victoire complet.
- Cartes redessinées : transfert visuel vers défausse, compteur et remplacement par la même carte. Ce cycle est un banc d'essai, pas une pioche définitive.
- Pas synchronisés, effets audio synthétiques facultatifs (Son : off par défaut), poussières, révélation progressive du passage ; contours et grille conservés.
- Test : depuis le départ, Ouest trois fois active la dalle. Attendre suffisamment avant de l'activer ; l'essai de retournement immédiat laisse peu de temps. Le parcours coffre/porte de v0.2 est toujours disponible.
- Contrôle : analyse syntaxique du script et 21 assertions exécutées sur les fonctions extraites du code final (déplacement, obstacles, clés, portes, dalle à usage unique, compte à rebours, inversion et expiration). Aucun test WebGL/audio en navigateur effectué par l'assistant. Vérifier cadrage du HUD, fluidité, animation et audio sur les appareils réels.
