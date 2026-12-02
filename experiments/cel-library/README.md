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


## v0.6 — Le jeu des ombres

Déploiement gh-pages : 89a5f90. Source : 293317c ; SHA de blob identique.

### Règles expérimentales
- Bibliothèque et cabinet conservés. Une salle bonus 3×3 au nord, accessible par deux ouvertures, choisie entre laboratoire, chambre, chambre forte et observatoire. Mobilier thématique procédural simple. Une seule de ces quatre variantes par plan.
- Placement : aucune superposition de cases bloquées ; départ, sortie, dalles et seuils réservés ; toutes les cases libres doivent être accessibles sans clé. Les empreintes du décor bloquant sont vérifiées au démarrage. Les coffres et la relique sont interactifs depuis une case adjacente. Deux coffres (clé, trésor bonus), deux dalles à usage unique, un raccourci verrouillé et une relique. La clé est consommée et le raccourci facultatif.
- Deck : 24 cartes (4 exemplaires de chaque direction normale, 4 interactions et 1 course par direction). Main initiale garantie : 4 directions et interaction. Pioche mélangée par graine, remplacement après action valide, défausse recyclée lorsque la pioche est vide. Changer toute la main coûte 2 secondes. Une carte invalide ne quitte pas la main. Une course de 2 cases est atomique et vérifie chaque case intermédiaire ; pas de saut d'obstacles. Les dalles traversées sont déclenchées.
- Chronomètre : minimum 180 secondes, budget proposé en fonction de la longueur du trajet libre ; les 300 plans testés utilisent tous 180 s. Une dalle inverse temps restant et temps écoulé. Les deux dalles sont indépendantes. Déclenchement à la première action valide ou renouvellement de main. Le trésor bonus est comptabilisé à la victoire, sans économie permanente.
- Interface : compteurs pioche/défausse/or, cartes spéciales violettes, renouvellement de main, clic ou glisser-déposer. Les touches directionnelles normales nécessitent une carte correspondante en main.

### Vérifications exécutées
Syntaxe JavaScript contrôlée. 300 graines distinctes (96–120 cases), 4 thèmes représentés ; 56 068 assertions réussies sur logique extraite du HTML, 900 parcours gagnants simulés (libre, clé, trésor bonus), 10 500 opérations de deck avec conservation de l'inventaire. Simulation supplémentaire : 300/300 victoires avec trajet à clé évitant les dalles, main réelle, renouvellements payants, temps synthétique de 700 ms par déplacement et 1050 ms par interaction, plus 250 ms par renouvellement. Maximum observé 90,6 s consommées ; 5 585 renouvellements au total. Cette stratégie automatisée connaît la carte et ne simule ni réflexion humaine ni exploration à l'aveugle ; elle ne valide pas la difficulté réelle.
 
Le rendu WebGL, les interactions navigateur et les performances ne sont pas vérifiés par l'assistant. Le temps, les ratios, les thèmes, le coût de renouvellement et le comportement du deck sont à valider par playtest. La topologie est encore un modèle fixe à trois salles et corridors variables, non une génération arbitraire multi-étages. Aucune migration des sources originales. Le système de clés reste expérimental.

## v0.6.1 — Main adaptative

Retour playtest : plan 53008653, victoire à 20 secondes restantes, 35 cartes jouées, aucun trésor bonus. Le joueur signale des renouvellements de main répétés ; les 18 cartes affichées en défausse ne mesurent pas ces renouvellements.

Correction expérimentale : à chaque action valide et renouvellement manuel, la main garantit une copie de chaque déplacement normal actuellement légal et de l'interaction si disponible. Les cartes manquantes sont échangées depuis la pioche ou la défausse, sans pénalité ; les cartes spéciales sont conservées en priorité dans les emplacements libres. Deck de 24, main de 5, coût de renouvellement de 2 s maintenus. Actions non réalisables visuellement atténuées, compteur de renouvellements manuels et bilan de victoire ajoutés. La disponibilité des actions est donc moins aléatoire ; dans un espace où cinq actions de base sont légales, aucun emplacement spécial ne subsiste. À évaluer en playtest.

Tests exécutés sur 301 graines dont 53008653 : 903 parcours gagnants simulés sans renouvellement manuel (libre, clé, bonus), 41 212 actions, 248 175 assertions de disponibilité et conservation du deck. Sur la graine utilisateur, trajet à clé optimisé simulé en 31 cartes, 0 renouvellement, 28 échanges automatiques ; ce n'est pas une reproduction de la partie humaine ni une mesure de temps réel. Syntaxe vérifiée, rendu et sensations à vérifier sur appareil. Source ccab52e ; déploiement 3c1089e3cd33fc6e0fe0ea064af06ff3b8016cd4.
