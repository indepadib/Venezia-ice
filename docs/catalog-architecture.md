# Venezia — Architecture réseau
## Source de vérité
- `data/catalogs/master.json` : produit (identifiant stable, catégorie, contenu mutualisé). 278 références au démarrage, dont 17 dans Personnel; ne pas les effacer. Les données historiques incomplètes restent à vérifier.
- `data/catalogs/store-pricebooks.json` : établissement × produit; prix MAD indépendant et visibilité locale. Une référence masquée reste dans le référentiel. Aucun prix implicite ou hérité d'un autre magasin. Lors de la création d'un produit, initialiser chaque association avec price=null et visible=false jusqu'à saisie/validation du prix.
- `data/catalogs/maarif/reference-assortment.json` : source historique enrichie, conservée comme référence de migration, jamais comme deuxième catalogue éditable.
- `data/previews/network-menu.json` : projection client générée, jamais éditée à la main. N'inclut ni Personnel, ni prix des références masquées, ni code article.
## Parcours
- `admin/catalog-draft.html` : prototype édition des prix/visibilités, export du brouillon seulement.
- `menus/preview.html?store=maarif` : même moteur de présentation pour les 12 établissements. Les URL historiques ne sont pas remplacées.
## Contrôles avant publication
1. Authentification serveur, droits par magasin, validation du brouillon et historique.
2. Import des photos originales et des fiches techniques exactes; aucune invention d'allergènes.
3. Contrôle du référentiel, des prix et de la visibilité. Utiliser `python3 scripts/build-public-catalog.py --check --check-reference` pour la migration initiale. Après validation des changements futurs, régénérer avec `python3 scripts/build-public-catalog.py` puis vérifier avec `--check`.
4. Tests navigateur mobile/desktop et QR existants; aucun changement de route sans redirection.
5. Publication atomique, versionnée, retour arrière possible.
## Production
La branche de reprise ne change pas la production. Pas de synchronisation planifiée ni de base supplémentaire à ce stade. Le dépôt existant étant public, les fichiers sources internes historiques restent accessibles à qui connaît le chemin : le filtrage de la projection client n'est pas une protection d'accès. Avant mise en production, isoler les données internes et le back-office derrière une autorisation serveur; vérifier l'hébergement et l'usage des fonctions.
