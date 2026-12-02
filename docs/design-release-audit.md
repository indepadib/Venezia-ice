# Venezia — audit de version et critères de recette

## Règle de livraison
Chaque version doit avoir un audit daté, des écarts identifiés et une liste de corrections vérifiables. Ne pas confondre revue du code, build Netlify, tests navigateur et validation visuelle humaine. Aucun passage en production sans validation des contrôles métier, rendu réel mobile, sécurité du périmètre publié et conservation des QR historiques.

## V6 Maison — 2 décembre 2026
### Constats sur la V5.2 (revue du code et retour utilisateur)
- Identité : surfaces ivoire et blanc répétitives, contraste de sections trop faible. Retour utilisateur explicite : trop blanc, manque de matière.
- Parcours : consultation uniquement, photo/nom/prix, fiche au clic ; conserver cette simplicité. Pas de panier, quantité ou commande.
- Photographies : garder les pixels des photos et la charte du logo ; ne pas colorer artificiellement les visuels.
- Mobile : compacité du hero déjà améliorée ; validation sur appareil réel encore requise.
- Qualité : build prêt en recette pour cf51f06 ; pas de résultat de recette navigateur confirmé au moment de l'audit.
- Exploitation : administration et séparation des données internes restent des conditions distinctes avant publication réseau.

### Corrections V6
- Fond crème/rose avec motif géométrique léger SVG embarqué (sans requête supplémentaire pour le motif).
- Hero et en-têtes d'univers bordeaux, texture décorative, textes crème ; variation des surfaces et rythme visuel.
- Cartes et galerie rosées/crème, zone photo blanche volontairement conservée pour fidélité des visuels.
- Glassmorphism limité au header, navigation et légendes, avec fallback opaque et préférence reduced-transparency.
- Styles V6 isolés dans maison.css ; aucune mutation de prix, descriptions, photos ou fichiers catalogue.
- Tests navigateur complétés : présence du style V6, couleur du fond/hero, détails uniquement au clic et absence de commande.

### Grille obligatoire pour chaque itération
| Critère | Preuve requise |
|---|---|
| Direction artistique / cohérence | Captures 390 et 1440 px, revue humaine |
| Lisibilité | Contraste texte ≥ 4.5:1 pour texte normal ; tailles tactiles ≥ 44 px lorsque possible |
| Ergonomie | Recherche, catégories, ouverture/fermeture des fiches ; absence de commandes |
| Responsive | Chromium 320/390/768/1440 px sans débordement horizontal ; compléter avec Safari mobile réel |
| Données | Contrôle projection, liens, Maârif 175 produits et empreintes photos |
| Performance | Budget CSS, pas de nouvelle dépendance d'exécution, lazy-loading ; mesurer le réseau sur appareil |
| Publication | SHA du déploiement exact, statut ready, tests verts, contrôle visuel ; production historique préservée tant que non validée |

### Statut
Revue statique réalisée. Recette navigateur, captures et mesure de performance restent à exécuter/consulter. Le succès du build ne vaut pas validation artistique.

### Audit statique V6 — correction immédiate
- Contraste estimé (couleurs CSS unies, hors composition réelle): texte crème/bordeaux 10.31:1; nom produit/crème 13.42:1; prix/rose 8.72:1; texte secondaire/rose 5.27:1. Point faible détecté: rose du titre sur extrémité claire du gradient 3.74:1 (suffisant pour grand texte mais perfectible). Extrémité assombrie; nouveau rapport 5.18:1. Contraste effectif à contrôler sur capture, notamment sur textures et verre dépoli.
- Fichier maison.css autonome, sans nouveau paquet d'exécution; motif intégré. Contrôles CSS et menu en lecture seule effectués statiquement.
