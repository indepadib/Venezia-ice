# Venezia Ice — Menu Platform

Site public et menus digitaux par établissement. Le chemin de chaque menu est un contrat de compatibilité avec les QR codes imprimés : ne pas renommer les dossiers sans redirection permanente et validation.

## Sécurité

Le back-office historique repose sur une protection côté navigateur et un stockage local. Il ne constitue pas une authentification serveur, et ses modifications ne sont pas partagées entre appareils. Ne pas y saisir de données confidentielles ni considérer un code local comme un secret. Les codes historiques exposés doivent être révoqués; les retirer de ce README ne les supprime pas de l'historique Git ni des fichiers clients.

Les données commerciales doivent être isolées du site public et protégées par une autorisation serveur avant toute nouvelle publication. Aucun secret, export commercial ou fichier client ne doit être ajouté au dépôt public.

## Reprise et validation

- `index.html` : accueil public.
- `points-de-vente.html` : annuaire des menus.
- Les dossiers de menus existants gardent leurs chemins.
- Importer la nouvelle version Maârif sur une branche de travail, avec ses ressources et contrôles d'assortiment, sans écraser les autres établissements.
- Vérifier les liens, les images, les tarifs, l'affichage mobile, le cache et les formulaires avant fusion.
- Aucun déploiement de production avant validation.
