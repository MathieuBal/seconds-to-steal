# Recentrage game design — Deck et coopération

Statut : contrôle partagé validé par le concepteur ; piste B privilégiée, combinaison avec C à expérimenter. Les règles détaillées ci-dessous restent des propositions. La v0.6.1 reste disponible.

Le concepteur précise que l'inspiration initiale est Magic Maze (interprétation du nom « mademaze »), avec une adaptation solo et multijoueur par des decks. Référence : https://ap-south-1.ultraboardgames.com/magic-maze/game-rules.php ; ce document n'est pas un projet de reproduction de ses règles.

## Problème observé
v0.6 : renouvellements de main répétés pour obtenir une action élémentaire. v0.6.1 : disponibilité garantie de toute action normale légale, mais le deck peut perdre sa fonction tactique. Ne pas considérer ce correctif comme définitif.

## Hypothèses à comparer
A. Déplacement normal disponible indépendamment du deck ; cartes de capacité pour accélérer, interagir à distance, crocheter, gérer le temps. Plus fluide, mais risque de devenir un jeu de déplacement classique.
B. Deck à cartes flexibles : cartes normales proposant plusieurs directions au choix, toujours une seule case ; cartes spéciales plus puissantes ; renouvellement ciblé et mécanisme de secours plutôt que défausse complète répétée. Conserve le jeu par cartes, mais nécessite de régler les distributions et l'ergonomie. Hypothèse prioritaire de discussion.
C. Actions à recharge, cartes comme capacités consommables temporaires : le temps de recharge remplace une partie du hasard. Risque de temps morts sous le sablier.

## Solo / coopération
À décider : contrôle d'un voleur par joueur ou contrôle partagé de plusieurs voleurs ; mains individuelles complémentaires ou ressources communes. Sablier et objectifs partagés envisagés. Éviter les blocages imposant d'attendre une carte précise chez un coéquipier ; une restriction doit créer une décision de coordination, pas du spam de pioche.

## Protocole
Avant ajout de contenu, comparer les variantes sur le même plan et les mêmes objectifs. Mesurer renouvellements forcés et volontaires, temps sans action utile, fréquence des cartes spéciales, décisions tactiques, plaisir perçu et charge de coordination. Les tests d'accessibilité du plan ne remplacent pas les playtests. Aucune implémentation ni modification de gh-pages pour cette réflexion.


## Décision du concepteur — contrôle partagé
Retour : « Contrôle partagé, et oui j’ai bien l’idée de la piste B et voir si en plus on met pas en place pa piste c ».
Tous les joueurs peuvent agir sur les voleurs communs. Pas d'attribution exclusive d'un voleur à un joueur. Nombre de voleurs, mains et conditions de fuite encore ouverts.

## Proposition B+C — v0.7 à prototyper après arbitrage
- Carte normale : plusieurs directions autorisées, déplacement d'une seule case. Exemples : Progression (N/E), Repli (S/W), Mobilité (N/E/S/W, moins fréquente). Choisir le voleur puis la direction de la carte ; déposer sur le terrain sans ciblage de destination. Une carte ne déplace pas plusieurs voleurs.
- Carte ordinaire : main, action valide, défausse, recyclage ; pas de recharge supplémentaire. Une action refusée ne consomme ni carte ni recharge.
- Carte spéciale : après usage, file de recharge hors main et hors pioche, puis retour dans la pioche éligible. Hypothèses : sprint 5 s, crochetage 8 s, téléportation 15 s, manipulation temporelle 25 s. Les effets spéciaux autres que sprint restent à définir ; ne pas modifier les règles de clés ou de sablier sans validation. Le sablier et les dalles à usage unique restent au cœur du jeu.
- Ne pas imposer simultanément pénalité de temps, attente et hasard pour un déplacement basique. Tester d'abord une main flexible, puis un échange ciblé de carte au lieu de la défausse de toute la main. Secours : si aucune action normale utile/légale n'est possible sur aucun voleur, échange automatique d'une carte vers une action normale légale, sans coût ; vérifier la possibilité de sortie d'un état bloqué. Distinguer ce secours de la main adaptative v0.6.1 qui garantit toutes les actions.
- Coopération proposée : chaque participant a sa main, son deck et sa file de recharge ; tous peuvent sélectionner les mêmes voleurs, le sablier et les objectifs sont partagés. Une action atomique validée sur un voleur à la fois ; possibilité d'agir en parallèle sur des voleurs distincts. Les actions simultanées sur un même voleur sont arbitrées par l'autorité de simulation ; rejet sans consommation si conflit. Le mode solo utilise une seule main et plusieurs voleurs, sans multiplier les interfaces.
- Aucun personnage ne doit être forcé d'attendre une carte détenue uniquement par un coéquipier ; capacités complémentaires proposées, pas de dépendance dure avant test.
- À arbitrer : nombre de voleurs solo/multi, taille et composition du deck, choix de direction tactile, coût/recharge de l'échange ciblé, conditions de victoire pour l'équipe, spécificités des voleurs, effets et durées des cartes spéciales.
- Expérience comparative : conserver la v0.6.1 comme témoin, tester sur une branche et un plan identique B seul puis B+C, d'abord en solo avec deux voleurs proposés. Mesurer renouvellements manuels, temps sans action, diversité des actions, temps de parcours et plaisir perçu ; vérifier conservation des cartes y compris recharge, conflits et collisions, disponibilité du secours. Valider en navigateur avant généralisation multijoueur.
 
Aucune modification de gameplay ni déploiement lors de ce cadrage.

## Décision du concepteur — voleurs et difficulté

Tous les voleurs ont les mêmes capacités pour le moment ; aucune classe ni capacité exclusive. Distinction visuelle uniquement proposée. Contrôle partagé confirmé. Le nombre de tuiles à explorer augmente selon la difficulté, avec une localisation inconnue de l'artefact et de la sortie. Distinguer tuile d'exploration (module de salle ou corridor) et case de déplacement (une case pour une carte normale).

### Hypothèses d'équilibrage, non validées

| Difficulté | Tuiles d'exploration | Coffres | Dalles temporelles | Portes verrouillées |
|---|---:|---:|---:|---:|
| Initiation | 6 | 2 | 2 | 1 |
| Facile | 10 | 3 | 3 | 2 |
| Normal | 16 | 4 | 4 | 3 |
| Difficile | 24 | 6 | 5 | 5 |
| Expert | 32 | 8 | 6 | 7 |

Le nombre de tuiles est le budget total de modules du manoir, pas le nombre obligatoire à révéler. Générer un graphe connecté à partir de modules, avec embranchements et boucles, et révéler les modules au franchissement d'un accès. Une tuile peut comporter plusieurs cases (4×4 illustratif seulement). Ne pas dévoiler l'artefact ni la sortie finale au départ. Placer un artefact et une sortie distincte dans des modules non initiaux ; leurs positions restent indépendantes du thème de salle. Ne pas placer systématiquement ces objectifs au bout du chemin le plus long. Les budgets de ressources sont des hypothèses à calibrer selon les distances, le nombre de joueurs et les essais du deck B+C, et non des ratios définitifs. Les clés doivent être accessibles avant les portes qu'elles ouvrent ; conserver un trajet gratuit vers les objectifs pendant les premiers essais. Vérifier accessibilité, absence de chevauchement, seuils dégagés, boucles, distances utiles, distribution des objectifs, possibilité de retour/fuite et accessibilité des dalles. Tester à graine fixe la progression de la difficulté sur la longueur du chemin, les tuiles révélées et le temps consommé. Ne pas prétendre que la probabilité de découvrir les objectifs est uniforme : elle dépend de la génération, des embranchements et des choix du joueur. La condition de fuite (porteur seul ou tous les voleurs) et la connaissance de la sortie avant le vol restent à arbitrer. Aucune modification de gh-pages lors de ce cadrage.

## Décision du concepteur — collecte collective en multijoueur

Le nombre d'artefacts à récupérer est égal au nombre de joueurs. La phase de fuite ne peut débuter que lorsque tous les voleurs ont récupéré un artefact. Le contrôle des voleurs reste partagé et leurs capacités identiques. Cette règle remplace l'hypothèse précédente d'un unique artefact en multijoueur.

### Proposition de formalisation à valider
- Pour N participants multijoueur, N voleurs communs et N artefacts distincts. Chaque voleur porte au maximum un artefact ; aucun appariement par classe ou couleur. Une collecte atomique ne peut attribuer un même artefact deux fois.
- Exploration et collecte peuvent se chevaucher ; la sortie peut être découverte avant la collecte complète mais l'évacuation reste interdite. La fuite est autorisée automatiquement lorsque chaque voleur porte un artefact. Le sablier commun continue sans remise à zéro. Victoire proposée : tous les voleurs, avec leur artefact, ont franchi la sortie avant expiration. Un voleur évacué ne peut plus agir.
- Générer N positions d'artefacts distinctes, de préférence dans des modules non initiaux différents ; réserver leurs empreintes et accès. Garantir des itinéraires réalisables pour l'équipe vers chaque artefact et la sortie, en tenant compte des collisions entre voleurs. Adapter budgets de modules/ressources au niveau et au nombre de participants sans imposer de clé obligatoire lors des premiers essais. Rejeter les plans avec objectifs inaccessibles ; tester aussi les conflits de collecte simultanés et le verrouillage de fuite avant collecte complète.
- Les modalités solo restent ouvertes : un voleur et un artefact, ou plusieurs voleurs communs et autant d'artefacts pour conserver le défi de coordination. Ne pas décider à la place du concepteur. L'équilibrage des ressources, du temps et du deck selon N reste à expérimenter.

Cadrage uniquement : aucun changement du code jouable ou de gh-pages.
