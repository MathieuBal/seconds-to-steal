# Seconds to Steal — design des contrats avancés

Date : 2026-11-29. Proposition à valider, pas une modification des règles déployées.
Base : v0.16 client, moteur règles 10 (engine-v10.mjs, blob 819cef3594fa91a527ff998e8da82bc75d8fc45d), protocole actuel.

## Références
- Magic Maze, livret français, campagne 1–7 et défis 8–17 : https://www.biblio13.fr/sites/default/files/2025-05/R%C3%A8gles%20magic-maze.pdf
- Maximum Security, présentation éditeur (13 modules, 42 objectifs) : https://sitdown-games.com/produit/maximum-security/
- Le texte du livret de base est accessible ; captures de pages indisponibles et livret de l'extension sur le site éditeur non récupéré. L'extension est utilisée au niveau de ses principes documentés, pas comme spécification exhaustive.

## Diagnostic du code
- Manoir déterministe intégralement généré au départ, révélation par entrée dans une salle. Arbre couvrant libre ; portes et passage secret sur arêtes optionnelles. Levier/rune ouvre un raccourci, pas un prérequis pour gagner.
- Tous les voleurs sont identiques ; tout joueur peut tous les contrôler ; 1–4 voleurs en solo, 2–4 joueurs en ligne, autant de voleurs que de joueurs actuellement.
- Un artefact quelconque par voleur, pris successivement ; une sortie commune après collecte complète. Carte Manipulation utilisée pour prendre/sortir.
- 12 types de cartes, deck de 28 en règles 10, main de 5, échanges ciblés coûtant une seconde, recharges BC. Chaque joueur a une main privée et un deck de même composition. Pas de complémentarité structurelle entre decks.
- Cinq difficultés changent principalement les budgets de salles/coffres/dalles/verrous et le temps initial. La difficulté ne doit pas être confondue avec la taille.
- Conserver le drag-and-drop, le cel-shading et le contrôle partagé. Aucun piège ; pas d'ennemis ou de surveillance proposés dans ce lot.

## Proposition : contrats composables, pas de règles imposées à tous
1. **Sceaux de concordance** (priorité 1) : dans un contrat avancé, les voleurs doivent prendre position à proximité des différents autels découverts, puis la dernière Manipulation valide le rituel et attribue les artefacts à chacun. Position simultanée exigée au moment de l'action, pas de gestes simultanés ni seconde de latence punitive. Les emplacements sont explicitement indiqués ; un voleur peut quitter son emplacement avant validation. Solo 1 voleur simplifié, solo multi-voleurs même énigme, chacun peut toujours piloter tous les voleurs.
2. **Évacuation distribuée** (priorité 1, module séparé) : plusieurs issues, une par voleur dans le contrat. Attribution fixe/visible et cohérente, distinctes du départ et des autels si possible. Sorties restent accessibles après le vol ; aucune fermeture aléatoire. Tester petit manoir et tous les comptes avant d'augmenter les objectifs.
3. **Architecture à dépendances** (priorité 2) : certains coffres et mécanismes conditionnent réellement l'accès à un objectif. Clés et commandes accessibles AVANT leur verrou ; plusieurs ordres possibles. Versionner le générateur et fournir un plan de résolution. Défi alternatif, pas modification de tous les manoirs classiques.
4. **Exploration active et divination** (reportée au backlog, décision du 30 novembre 2026) : passages inconnus à révéler, observatoire révèle plusieurs salles, carte ou indice donne information utile. Ne pas exiger une carte supplémentaire devant chaque porte ordinaire. Garder l'exploration fluide.
5. **Connexions magiques** (priorité 3) : miroirs reliés, raccourcis via carte dédiée ; potentiellement utilisables uniquement avant le rituel, avec un chemin de fuite garanti. Cibles explicites et sélection via geste, pas de boutons directionnels.
6. **Complémentarité des mains** (priorité 3) : ping contextuel sur un voleur ou une salle découverte, demande d'action ; cartes d'assistance/expertise limitées, rotation ou transmission de cartes à étudier. Ne pas introduire de classes permanentes sans validation ; garder les voleurs interchangeables et les mains privées. Ne pas prétendre pouvoir interdire le vocal hors jeu.
7. **Contrats et journal** : composition de modules compatibles, progression par découverte, coordination, architecture et maîtrise du deck ; médailles et statistiques locales optionnelles (aucun pouvoir permanent requis). Génération déterministe par graine et modules, défis rejouables ; mesures temps, cartes, retournements, échanges, raccourcis. Pas de FOMO.

## Développement v0.17 proposé
- Premier contrat de concordance, à côté du mode classique inchangé. Commencer avec 2 voleurs, tester ensuite 1–4. Le rituel est l'unique nouvelle condition de collecte ; les sorties distinctes sont une option indépendante à ajouter ensuite.
- Modèle de règles explicite et versionné ; séparation des clients/rooms et autorité serveur sur les nouveaux états. Conserver v0.16 et les salons existants.
- Tests de chaque transition, refus sans perte de carte, deux demandes concurrentes, départ d'un voleur du sceau, activation unique et absence d'artefacts dupliqués, vue découverte, mode solo/online.
- Générateur : vérifier connectivité et accessibilité des emplacements, puis simuler une résolution complète avec collisions, objectifs, cartes et échange. La seule connectivité ne prouve pas qu'une combinaison soit gagnable. Contrôler les temps séparément sur vrais playtests ; pas de promesse d'équilibrage automatique.
- Comparer une même taille/graine et le mode classique, mesurer durée, échanges, temps morts, besoins de coordination et compréhension. Ne pas cumuler les modules tant que le premier n'est pas jugé intéressant.

## Décisions ouvertes
Choix du rituel et des issues ; coût/rythme des actions ; partage des cartes ou asymétrie de decks ; géométrie à plusieurs étages (chantier technique ultérieur). Toutes les nouvelles mécaniques sont des propositions, pas encore validées ni implémentées. 

## Roadmap révisée — 30 novembre 2026
Décision du concepteur : repousser les objets de divination, dont la valeur tactique paraît moins pertinente actuellement. Pas de développement de révélation à distance pour l'instant. L'exploration active reste une piste distincte à réévaluer, sans ajouter systématiquement une action devant chaque porte.

- v0.17–0.19 : concordance, issues individuelles, architecture à dépendances implémentées en alpha ; validation sur appareils et équilibrage temporel ouverts.
- v0.20 : miroirs de passage (prochain chantier proposé). Connexions entre salles découvertes, déplacement par carte spéciale, utilisations avant le vol ou autre limitation à valider. Ne jamais permettre de contourner un sceau obligatoire. Préserver un chemin de fuite sans miroir. Le module doit rester optionnel et compatible avec les contrats existants.
- v0.21 : complémentarité des decks et assistance coopérative.
- v0.22 : manoirs à plusieurs étages.
- v0.23 : configuration des contrats.
- v0.24 : journal de progression et défis.
- Backlog non planifié : divination et exploration active supplémentaire, à réévaluer selon les playtests.

Les nouvelles versions constituent des cibles de développement, pas des fonctionnalités déjà livrées. Aucun piège. Ne pas modifier la v0.19 dans cette étape.

## Révision de la complémentarité des decks — 30 novembre 2026

Décision du concepteur : la v0.21 Équipage, qui réserve strictement les directions aux sièges, ressemble trop à Magic Maze. Ne pas poursuivre cette asymétrie imposée comme direction principale. La v0.21 reste une alpha expérimentale archivable ; aucun changement de production dans cette décision.

Principe : tous les joueurs peuvent déplacer tous les voleurs dans les quatre directions et manipuler les objets. La coopération doit découler de la composition des decks, de leurs synergies et des choix de ressources, non d'une incapacité structurelle à aller dans une direction. Pas de classes permanentes. Conserver appels contextuels, contrôle partagé, drag-and-drop, mains privées, modules de contrats et règle sans pièges.

Proposition à valider avant implémentation :
- Socle commun : 20 cartes (12 bidirectionnelles, 4 Mobilité, 4 Manipulation) et 4 emplacements de spécialisation, soit 24 cartes initiales. Choix libre et combinaison de familles Mobilité, Expertise, Chronomancie, Assistance. Chiffres provisoires ; garantir la disponibilité des quatre directions et des interactions, échanges/recours compris.
- Choix de départ dans un éditeur de deck simple ; aucune attribution automatique par siège. Exemples de cartes existantes et nouvelles : Sprint, Acrobatie, Crochetage, Reflet selon contrat, Sursis, Résonance (réduction recharge alliée), Relais (renouvellement allié), Prévoyance (choix prochaine pioche). Effets et coûts à équilibrer.
- En cours de partie : récompense de carte optionnelle à certains coffres ; choix entre 3 cartes déterministes, ajout en défausse ou remplacement contrôlé, plafond expérimental 28 cartes. Éviter les menus bloquants et toute pause du chronomètre partagé ; le choix doit être rapide ou différable, sans rendre une carte rare nécessaire à la résolution. Préserver les coffres runiques et leur rôle. Prévenir duplication/concurrence côté serveur.
- Après la partie : déblocages latéraux de nouvelles cartes par défis, sans puissance permanente obligatoire, ni achats requis. Progression reportée après le prototype.
- Tests : validation de composition serveur, conservation des cartes, couverture de toutes les actions fondamentales, prévention des effets d'assistance en boucle, règles anciennes intactes, résolutions complètes solo et multi, cas du module miroir et sceaux ; playtests pour rythme et intérêt des choix.

Priorité : v0.22 (cible proposée) deck building réel en lieu et place des directions exclusives. D'abord constructeur et socle commun, puis récompenses de partie et assistance. Les étages, configurateur et journal sont décalés après cette refonte ; divination toujours reportée. Ne pas implémenter les valeurs proposées avant validation de la conception.
