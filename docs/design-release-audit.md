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

## V6.1 — accueil de marque et pilotage réseau
- Retour utilisateur: direction V6 appréciée, produit dans le hero injustifié. Suppression complète du visuel produit et du choix automatique. Accueil textuel avec motif architectural SVG décoratif et un seul accès à la carte; pas de requête image pour le hero.
- Audit des données: 278 références dont 17 internes, 261 publiques. Maârif: 175 visibles, 175 photos approuvées et 175 compositions renseignées. 11 autres établissements: 261 visibles chacun, 175 photos et compositions, 86 références à enrichir. Aucun tarif public manquant constaté dans le référentiel actuel; présence d'une composition ≠ validation des allergènes.
- Management Center: couverture documentaire par établissement, liens vers les références à compléter, filtres photo/contenu. Fonctionnalités limitées à la lecture de la qualité et à la navigation; édition des contenus produits non encore implémentée.
- Tests adaptés au hero sans produit. Validation du rendu navigateur, login Identity, sauvegarde authentifiée et séparation des fichiers internes encore nécessaires. Ne pas confondre couverture documentaire et autorisation de publication.

## V6.2 — Management Center, édition de contenu
- Fiches réseau éditables: nom, description, composition, ingrédients mentionnés, allergènes et source. Prévisualisation locale, annulation, export/import de brouillon, revue des changements et sauvegarde serveur versionnée.
- Validation serveur: champs autorisés uniquement, longueur et types, références internes interdites, doublons et no-op rejetés, source technique requise. Projection et référentiel sauvegardés dans le même commit de brouillon. Aucune écriture directe en production.
- Photos existantes préservées; upload et remplacement non implémentés. Ne pas inventer des recettes ni des allergènes.
- Tests unitaires ajoutés; exécution et authentification réelle à confirmer. CI étendue aux PR vers les branches venezia. Aucun changement des données existantes ou du hero.

### Audit V6.2 — corrections
- Les données incomplètes contiennent un objet tech vide, pas nécessairement absent : test adapté aux données réelles. Les modifications de fiche sont désormais incluses dans le filtre Modifiés et l'indicateur de ligne. Les données initiales n'ont pas été changées.
- Vérification Netlify : les clés VENEZIA_RELEASE_GITHUB_TOKEN et VENEZIA_RELEASE_BASE_BRANCH ne sont pas présentes. L'accès et la publication authentifiés ne sont donc pas validés.

## V7 — production de test demandée par le responsable
- Les liens Identity reçus à la racine sont redirigés vers /admin/login.html avec le fragment préservé. Activation/invitation traitée par le widget Netlify seulement lorsqu'un jeton est présent; connexion habituelle par la fonction serveur.
- Sans jeton GitHub, GET authentifié renvoie le catalogue embarqué dans la fonction; modifications de brouillon et export disponibles, publication serveur désactivée. Aucun contournement de la vérification du rôle.
- Build Netlify vers dist: exclusion des sources internes, scripts, documentation et fichiers data sauf projection client. Le dépôt Git historique reste public; cette mesure ne change pas sa visibilité ni ne supprime les anciennes versions publiques.
- Mise en production de test explicitement demandée; vérifier le déploiement, les QR, l'activation réelle et les fonctions avant toute exploitation.

## V7.1 — autorisation administrateur
- La connexion réussie suivie d'un refus ne permettait pas de distinguer session absente et rôle absent. Messages séparés.
- Une seule politique serveur commune au contrôle de session et à l'API catalogue : rôle Identity venezia-admin ou adresse exacte présente dans VENEZIA_ADMIN_EMAILS (configuration Functions). Une session Identity authentifiée reste obligatoire, aucun accès anonyme ou par domaine générique. Tests de refus des utilisateurs non autorisés ajoutés.

## V7.2 — photographie produit
- Ajout/remplacement depuis la fiche réseau, formats JPG/PNG/WebP convertis et comprimés en WebP sans recadrage. Prévisualisation, annulation, export/import de brouillon, contrôle des écarts. Les photos approuvées restent inchangées jusqu'à validation.
- Serveur: validation structure RIFF/WebP et tailles, noms de fichiers dérivés de SHA-256, écriture des blobs et de la projection dans un commit de brouillon unique. Aucun chargement d'URL arbitraire. Limite 450 ko par fichier, budget de requête contrôlé. Pas de nouvelle dépendance ou tâche planifiée.
- Sans les paramètres GitHub de publication, l'export de brouillon demeure le mode disponible; la sauvegarde serveur et le rendu sur navigateur restent à tester. Un contrôle visuel humain du contenu de chaque photo est requis avant fusion.

## V7.3 — stockage persistant et publication explicite
- Remplacement du circuit GitHub obligatoire par Netlify Blobs (stockage site, lecture forte, écriture conditionnelle ETag). Brouillons individuels restaurés après reconnexion; sauvegarde distincte de publication. Ancien brouillon incompatible conservé et exportable. Publication sur domaine canonique uniquement, session et autorisation serveur obligatoires; aucune publication automatique.
- Snapshot actif unique, sauvegarde du snapshot précédent, images WebP adressées par hash, lecture publique filtrée. Les QR historiques ne changent pas encore de cible; seul /menus/preview.html sur domaine canonique lit le catalogue publié. Cache CDN 15 secondes pour limiter les lectures, sans synchronisation ou build par modification. Nouveau coût d'invocation/stockage possible.
- Tests stockage simulé ajoutés (pas de modification de données réelles). Validation service Blobs, sauvegarde, publication et consultation sur appareil réel à confirmer. Le déploiement seul ne prouve pas la recette fonctionnelle.

### Audit V7.3 — corrections
- Cache-busting du moteur client corrigé; brouillon déjà publié ignoré à la reconnexion, abandon explicite avec contrôle ETag, blocage des interactions pendant la publication pour éviter une perte d'éditions locales. Les fichiers de référence n'ont pas été modifiés.

## V7.4 — diffusion QR et raccordement des anciens menus
- 12 entrées historiques vérifiées dans le dépôt. 12 adresses stables /m/{id}, redirections exactes 302 forcées vers le moteur commun (36 règles), sans capture des images. Les HTML historiques restent dans Git et le retour arrière consiste à retirer les règles. Les anciens QR utilisant d'autres domaines ne sont pas couverts.
- Génération PNG 768 px et SVG avec marge de 4 modules, sans service QR externe. Écran administrateur avec recherche, lien, copie, téléchargements et impression A4. Pas d'invocation ou stockage supplémentaire à chaque QR créé.
- Raccordement de production de test sur demande du responsable; 11 assortiments hors Maârif restent non validés métier. Contrôle des URLs réelles et scan physique nécessaires avant impression en série.

## V7.5 — affiche Maison Venezia A6
- Reprise stricte des assets du menu : même SVG officiel, bordeaux #682145 / vert #002919, crème #f4e5d6, rose #e9bdcc, motif papier et arches du hero, Georgia pour la hiérarchie éditoriale. Aucun logo recréé ni photographie générée.
- Affiche vectorielle 105 × 148 mm, une composition par établissement, QR réel généré avec marge blanche et adresse stable /m/{id}. Prévisualisation identique au téléchargement SVG et à la page d'impression PDF. Impression groupée A4 ajustée à la feuille; A6 exact via page individuelle. Aucun changement de tarif ou URL QR. Validation visuelle et scan physique avant diffusion.

## V7.5.1 — finition de l'affiche validée
- Retour utilisateur positif sur l'identité. Ajustements limités : logo officiel légèrement agrandi, arches plus discrètes, accroche préservée, appel à scanner raccourci et agrandi, QR plus grand (50,5 mm avec zone de silence), footer séparé. Dimensions A6 et adresses stables inchangées.
- Aucun nouvel asset graphique ou service. Contrôle statique des 12 compositions, du logo et des marges du QR; rendu et scan physique à valider avant impression en série.

## V7.6 — affiche gourmande, direction validée
- Adaptation vectorielle du visuel approuvé : accroche et logo original conservés, angles arrondis, invitation crème, deux petites gravures (coupe glacée et macaron) aux côtés du QR. Dessins vectoriels redessinés pour le générateur, pas une reproduction pixel à pixel du concept.
- QR générés vert officiel #002919 sur crème #f4e5d6, marge de quatre modules conservée. Aucun cadre blanc. Tous les téléchargements PNG/SVG et affiches A6 utilisent les mêmes destinations stables. Zone de scan sans illustration. Contrôles statiques de géométrie et d'identité ; scan physique avant impression en série.

## V7.7 — avis client réseau
- Source: formulaire historique index.html#avis, Netlify Forms `avis-venezia` avec mêmes champs et 13 choix de point de vente (Morocco Mall RDC/étage distincts). Pas de nouvelle base ni formulaire enregistré en doublon. /avis/ est une page dédiée, affiche A6 générale avec QR vert/crème vers cette adresse, disponible dans le centre QR en plus des 12 cartes.
- Menu: bouton d'avis permanent au bas de la carte, dialogue après 90 secondes visibles au plus une fois par session, différé si recherche, contrôle actif ou autre dialogue ouvert. Fermeture et lien manuel. Préselection exacte pour 11 menus, Morocco Mall reste à choisir car le menu fusionne deux niveaux. Note et établissement obligatoires, commentaire et nom facultatifs; aucun filtrage sur la note. Confirmation uniquement après réponse HTTP positive; pas de soumission de test dans les données réelles.
- Audit statique de parité du formulaire et de l'affiche. Recette navigateur, envoi réel Netlify Forms et scan physique restent nécessaires; aucun changement au catalogue ou aux 12 liens historiques. À envisager ensuite: suivi des avis par établissement, export et traitement des retours, sans nouvelle collecte inutile.

## V7.8 — menu officiel et merchandising
- /menus/ est la nouvelle entrée canonique générée depuis la même source que preview.html; 36 redirections historiques vers /menus/?store=... et liens /m/ inchangés. Aucun QR à réimprimer pour changer le moteur, sous réserve de conserver le domaine et les routes.
- Photos de consultation carrées et object-fit cover, sans espace ajouté ni modification des fichiers source; les photos intégrales restent dans les détails. Les bordures intégrées aux pixels ne sont pas supprimées automatiquement. Hero éditorial selon l'heure locale du téléphone, sans article imposé; suggestions selon le moment, uniquement produits visibles de l'établissement, pas de classement commercial inventé.
- Badges réseau pilotables (Coup de cœur, Nouveau, Signature, Top vente); source de ventes obligatoire pour Top vente, non publiée. Pas d'attribution automatique de best-sellers sans données, ni de collecte personnelle. Les données tarifaires et référentiels de départ restent intacts.
- Affiches menu et avis générique vectorielles recomposées en 100 × 200 mm, même logo/QR, marge 4 modules, illustrations à l'extérieur. Impression individuelle exacte; groupée A4 ajustée. Contrôles statiques, rendu et scans réels à valider.

## V7.9 — audit opérationnel
- Netlify Forms: métadonnées du formulaire historique `avis-venezia` (5 réponses) incompatibles avec les nouveaux champs note/point_de_vente/commentaire; `avis-menu-maarif` contient 1 réponse. Migration des trois parcours actifs vers `avis-venezia-menu-v2`, même champs et source site/page-avis/menu. Aucun effacement ni fusion des avis historiques. Vérifier enregistrement du nouveau formulaire après déploiement et soumission réelle avant exploitation.
- Popup: 90 s visibles et 6 s sans interaction, pas de blocage permanent lié au focus d'un bouton, pas de reset du choix manuel d'établissement à la réouverture. Délai réseau 15 s. Suggestions par heure marocaine et rotation quotidienne déterministe par établissement, priorité aux badges éditoriaux et aux catégories pertinentes; pas de classement de ventes fictif.
- Admin: filtre Modifiés (était absent de la liste), filtre Mise en avant, badge dans la table, accès au menu officiel et au tableau Netlify Forms (droits Netlify requis). Impression groupée 100 × 200 mm sur A4 paysage, impression individuelle inchangée. Données et URLs QR non modifiées. Vérifier scans, formulaires et impression réelle.

## V8.0 — Venezia Analytics
- Mesures de consultation agrégées par jour (heure Maroc), établissement, univers, produit et suggestion. Client : déduplication par chargement de page, lots de 40 événements max et 3 envois max, pas de requête périodique si rien à envoyer. Serveur : IDs connus du catalogue initial uniquement, lot borné, origine canonique, plafond de 3 000 lots/jour, écriture conditionnelle avec 3 tentatives. Pas de données clients, texte de recherche, IP ou identifiant persistant enregistré dans les statistiques. Les IDs de lot aléatoires servent à dédupliquer les 256 derniers lots/jour. Pas de promesse de mesures exhaustives ni d'anti-bot parfait; coûts Netlify à surveiller, aucune tâche planifiée. Les jours sont stockés séparément; pas de purge automatique.
- Tableau authentifié: 7/30 jours, filtre réseau/établissement, tendances, produits, univers, horaires, export CSV journalier. Zéro réel et erreurs visibles; pas de données simulées en production. Ouvertures distinctes par type et chargement, pas visiteurs uniques ni ventes.
- Satisfaction: trois formulaires historiques préservés, accès Netlify Forms et import CSV local (notes /5 distinctes du NPS). Aucun jeton API Forms disponible; pas de synchronisation directe. Ne pas importer le même export plusieurs fois. Aucun commentaire réel dans le dépôt. Tests unitaires et recette serveur/navigateur à valider.

### Audit V8.0.1
- Les ouvertures de fiche et les clics de suggestion sont indépendants, dédupliqués côté navigateur; un clic suggestion ajoute une ouverture produit seulement si celle-ci n'a pas déjà été enregistrée dans ce chargement. L'API accepte uniquement des références publiques connues, même si leur visibilité a évolué depuis le catalogue initial (la carte client applique la visibilité publiée); les événements restent indicatifs et falsifiables par un client malveillant. Filtres verrouillés durant le chargement. CSV: déduplication lorsqu'un ID de soumission est présent, dictionnaire sans prototype pour libellés importés.

## V8.1 — Marketing Studio
- Configuration éditoriale réseau ou établissement, 4 moments marocains, période facultative, textes limités, jusqu’à 5 références visibles et photographiées. Priorité locale, puis réseau, puis automatique. Les suggestions manuelles non disponibles localement sont ignorées et complétées automatiquement. Aucun article dans le hero, aucun changement de prix, QR, logo ou recettes.
- API authentifiée et origine canonique, brouillon individuel, contrôle de version/ETag, publication explicite dans le snapshot catalogue existant, historique du snapshot précédent; les publications catalogue préservent la configuration marketing. Une publication peut rendre les autres brouillons obsolètes; revalidation obligatoire. Pas de tâche planifiée ni de nouvel abonnement. Aucun contenu marketing activé par défaut.
- Studio avec aperçu textuel et sélection, contrôles de dates et de références côté serveur. Tests métier et syntaxe; sauvegarde et publication sur véritable compte et rendu navigateur à vérifier.

### Audit V8.1.1
- Conservation du marqueur de brouillon catalogue déjà publié lors d'une publication marketing, date de campagne ISO construite à partir de l'heure marocaine, synchronisation du sélecteur lors d'un changement de campagne. Aucune modification éditoriale activée.
