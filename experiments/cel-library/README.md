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


## v0.4 — Le cabinet des reliques

Déploiement : e831c16 sur gh-pages ; source 997ede0 dans PR #9. SHA de blob identique entre les deux fichiers HTML au déploiement.

Carte fixe de préproduction : bibliothèque 7×7, cabinet 5×5, corridor nord gratuit de 11 cases et raccord est d'une case derrière une porte verrouillée. Le cabinet est accessible sans clé. Révélation progressive des zones, caméra accompagnant le joueur, grille optionnelle étendue aux nouvelles cases, mobilier bloquant et relique animée. Le coffre et la clé sont facultatifs. Objectif : prendre la relique depuis une case orthogonalement adjacente, puis rejoindre la sortie sud (1,3) et jouer Interagir avant expiration. Le chronomètre se fige à la victoire, écran de résultat et rejouer.

### Parcours court de test
Est, Nord, Nord, Interagir (coffre), Est, Interagir (porte), Est × 5, Interagir (relique), Ouest × 5, Sud × 3, Ouest × 2, Interagir (sortie). Les déplacements restent d'une case. Attendre la fin de chaque animation. Son optionnel.

### Parcours gratuit
Depuis le départ, Nord × 3, Ouest, Nord × 2 pour atteindre la sortie nord. Nord × 2, Est × 7, Sud × 4 pour atteindre une case adjacente à la relique. Interagir ; retourner par le corridor et rejoindre la sortie sud. Pas de clé obligatoire.

### Contrôle qualité
Le script complet a été analysé syntaxiquement ; 92 assertions ont été exécutées sur les fonctions extraites du code final, y compris les étapes de deux parcours gagnants, collisions, ouverture unique, clé consommée, refus de sortie sans relique, collecte unique, blocage après victoire et calcul temporel. La vérification visuelle WebGL, les transitions de caméra et les performances restent à effectuer en navigateur réel. Aucune génération procédurale, pioche définitive, multijoueur ou migration originale n'est réalisée. L'architecture, les tailles et le lore sont expérimentaux ; la DA cel-shading est retenue.


## v0.5 — Les plans du manoir

Déploiement : 9125045 (gh-pages). Source HTML : d6d249c, même SHA de blob. Générateur déterministe à partir d'une graine 32 bits (paramètre URL seed). Rejouer conserve la graine, Nouveau plan en tire une autre. Bibliothèque initiale 7×7 conservée ; cabinet, corridor, raccord est, mobilier, coffre, relique et dalle varient. La topologie de haut niveau reste fixe (deux salles, corridor gratuit, raccourci à clé). Pas encore de manoir multi-étages généré ni de catalogue de salles arbitraire.

Le générateur produit une carte de cases et de portails et des empreintes d'obstacles ; le rendu et la logique utilisent ce même plan. Contrôle de concordance des empreintes au démarrage. Le générateur rejette les plans dont une case libre est inaccessible sans clé, dont le coffre ou la relique est inaccessible, ou dont le raccourci ne réduit pas le trajet minimal vers la relique en supposant la porte déjà ouverte.

Vérification exécutée sur 300 graines réparties sur les 32 bits : 300 configurations distinctes dans cet échantillon, 87–111 cases, 300 victoires simulées sans clé, 300 avec clé, 27 013 assertions, réduction du trajet minimal aller de 12–20 déplacements lorsque la porte est déjà ouverte (hors coût de récupération de clé). Les simulations ne tiennent pas compte de la vitesse humaine ni du temps réel. Le script HTML complet a été analysé syntaxiquement. Les mêmes scénarios sont transcrits dans test-plan.cjs, exécutable avec Node.js. Aucun test du rendu WebGL ni mesure de performance en navigateur par l'assistant. Vérifier en particulier la caméra, les murs, les collisions visibles et l'interface mobile. Durée du sablier, pioche et topologie globale encore provisoires.
