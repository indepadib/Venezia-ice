# Publication versionnée — configuration de recette
## Ce qui est implémenté
`/.netlify/functions/catalog-release` GET charge la version Git et les données pour un utilisateur authentifié avec le rôle venezia-admin. POST accepte {version, changes:[{store,id,price,visible}]}. Le serveur vérifie l'origine, les droits, le schéma et la version, applique uniquement les changements explicites et génère la projection client en excluant Personnel. Les deux fichiers sont enregistrés dans un même commit sur une nouvelle branche et une pull request brouillon est ouverte. Pas de fusion automatique, pas d'écriture directe sur main. En cas d'échec de création de PR, la branche sauvegardée est indiquée dans la réponse.
## Avant activation
1. Activer Netlify Identity sur https://app.netlify.com/projects/venezia-ice/identity et choisir Invite only; inviter les responsables autorisés. Attribuer venezia-admin aux utilisateurs autorisés; changement effectif au prochain login/rafraîchissement de session.
2. Créer un jeton GitHub à durée limitée, limité au dépôt Venezia-ice, Contents read/write et Pull requests read/write. Configurer VENEZIA_RELEASE_GITHUB_TOKEN dans les variables serveur Netlify (scope Functions, contexte de recette uniquement). Ne jamais communiquer ou commiter sa valeur.
3. Configurer VENEZIA_RELEASE_BASE_BRANCH=venezia/reprise-p0-20261202 en recette. La fonction refuse main/master et toute branche hors venezia/.
4. Avant tout déploiement, séparer le contenu statique publié des fichiers internes et fonctions. Le dépôt actuel est public : une restriction d'API ne protège pas les fichiers Git déjà publics. Ne pas ajouter de secrets ou données privées. Examiner la visibilité du dépôt et les impacts de changement avant de la modifier.
5. Relier le back-office à l'API et à un parcours de connexion Identity, tester 401/403/409/422 et une sauvegarde valide sur un déploiement de recette. Le prototype existant reste export JSON, il ne publie rien.
6. Valider les écarts puis fusionner manuellement une PR de recette. Uniquement après tests visuels, décision explicite de passage en production et transfert des photos originales : choisir la stratégie de déploiement public. Les QR existants doivent rester valides.
## Tests
npm install puis npm test. Les tests purs sont ajoutés au dépôt, leur exécution en runtime reste à faire. Vérification Python de la projection via scripts/build-public-catalog.py --check.
Aucune tâche planifiée. Une publication est déclenchée uniquement par une action autorisée.
