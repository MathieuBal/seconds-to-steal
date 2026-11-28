# Atelier 01 — Bibliothèque occulte

Expérience graphique isolée, liée à #3 et #4. Ce n'est ni la migration de Sablier, ni un moteur définitif, ni une vertical slice jouable.

## Lancer
Télécharger `index.html` depuis GitHub, puis l'ouvrir dans un navigateur moderne avec WebGL et une connexion Internet (Three.js 0.160.0 est importé via jsDelivr). En cas de restriction du navigateur, servir le dossier avec `python -m http.server 8000`, puis ouvrir `http://localhost:8000`.

## Comparer
- Contours : activer/désactiver les contours sélectifs.
- Grille : afficher/masquer le quadrillage.
- Vue haute : changer l'élévation de la caméra orthographique.
- Survol : identifier l'état logique d'une case (libre ou bloquante).
- Compteurs FPS/appels de rendu : mesures locales indicatives, pas un benchmark certifié.

## Contenu
Grille 7 × 7, tuiles volumétriques, trois ouvertures, murs avant abaissés, mobilier, coffre, dalle temporelle, voleur statique, cristal animé. Géométries procédurales de préproduction, matériaux toon par paliers, éclairage et ombres portées. Pas de cartes, de déplacement, de sablier fonctionnel ni de réseau.

## Contrôle qualité
- Vérification statique des éléments principaux du fichier et de la présence des contrôles.
- Exécution navigateur et inspection visuelle non réalisées : accès réseau sortant indisponible dans l'environnement de test. À réaliser avant validation ou fusion.
- Vérifier le chargement CDN, la compilation des shaders, le cadrage desktop/mobile, la visibilité du personnage, les contours, les états de survol et la fluidité.

## Décisions provisoires
Three.js uniquement pour ce spike ; aucun choix de moteur définitif. Modèles géométriques temporaires, palette et proportions à revoir après inspection. Aucun changement à la logique de Sablier.
