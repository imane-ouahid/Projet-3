# Risques — RichCook (les solutions) 

## R1 — Le temps réel de l’inventaire ne fonctionne pas de bout en bout

Le cœur de RichCook, ce n’est pas une liste d’ingrédients : c’est de voir l’inventaire d’une cuisine partagée se mettre à jour chez les autres membres sans recharger la page (US-15). Aucun membre de l’équipe n’a encore mis en œuvre Socket.IO dans un vrai produit. Si une modification d’ingrédient n’est pas diffusée, ou n’atteint que le client qui l’a envoyée, la fonctionnalité temps réel n’existe pas — et le projet retombe sur un CRUD.

* **Probabilité** : élevée.
* **Impact** : élevé — c’est l’exigence technique 5, et l’argumentaire du sujet au point de contrôle 1.
* **Signal d’alerte** : à la mi-sprint 2, deux navigateurs ouverts sur la même cuisine : modifier le lait dans l’un ne change rien dans l’autre en moins d’une seconde.
* **Atténuation** : - **Atténuation :** pendant le Sprint 2, commencer par un seul événement Socket.IO, par exemple `ingredient:updated`. Tester avec deux navigateurs connectés à la même cuisine pour vérifier que les modifications apparaissent sans rechargement. En cas de difficulté, réduire le nombre d'événements à gérer et se concentrer sur un seul parcours fonctionnel. Le polling peut servir de solution temporaire, mais ne remplace pas l'exigence WebSocket de la bêta.
* **Solution** : mettre en place Socket.IO côté serveur et côté client afin que chaque modification de l’inventaire soit envoyée automatiquement à tous les membres connectés à la même cuisine. Tester la fonctionnalité avec au moins deux navigateurs avant de l’intégrer à l’interface complète.

## R2 — Deux membres vident le même ingrédient et l’inventaire devient faux

Le point de concurrence (exigence 6, US-17) n’est pas un cas d’école : dans une colocation, deux personnes peuvent cuisiner en même temps et retirer du lait. Sans transaction ni règle claire (dernier écrit gagne, refus, ou soustraction atomique), on peut obtenir une quantité négative ou perdre une des deux mises à jour.

* **Probabilité** : moyenne.
* **Impact** : élevé — un inventaire incohérent casse la recherche de recettes et la confiance dans l’application.
* **Signal d’alerte** : pendant le Sprint 3, deux utilisateurs modifient simultanément la quantité du même ingrédient et l'inventaire affiche une quantité incorrecte, négative ou incohérente.
* **Atténuation** : traiter la quantité par une opération SQL atomique (`UPDATE … SET quantite = quantite - $1 WHERE … AND quantite >= $1`) plutôt que lire-modifier-écrire dans l’application. Plan B : refuser la seconde écriture avec un message explicite (« l’inventaire a changé, rechargez ») et forcer un rafraîchissement, plutôt que d’afficher un chiffre faux.
* **Solution** : utiliser une opération SQL atomique pour modifier les quantités directement dans PostgreSQL et empêcher qu’une quantité devienne négative. En cas de conflit entre deux modifications simultanées, refuser la seconde opération et actualiser automatiquement l’inventaire afin d’afficher la quantité correcte.

## R3 — On ne sait pas encore d’où viennent les recettes

« Trouver des recettes selon les ingrédients disponibles » (US-12) est dans la portée, mais la conception ne dit pas si les recettes sont saisies par l’équipe, importées, ou tirées d’une API externe. Un cœur de produit qui dépend d’une API non vérifiée, ou payante, est un motif de refus de sujet. Sans table de liaison recette–ingrédient, le matching ne peut pas être implémenté.

* **Probabilité** : élevée (le trou est déjà visible dans `03-conception.md`).
* **Impact** : élevé — sans source de recettes, US-12 et US-13 n’ont rien à afficher, et le sprint 1 qui prévoit « consulter une recette » tourne à vide.
* **Signal d'alerte :** au début du développement du récit #13 pendant le Sprint 2, aucune source de recettes n'est disponible et aucune recette ne peut être consultée dans l'application.
* **Atténuation :** choisir une source de recettes simple et fiable. Privilégier un catalogue interne enregistré dans PostgreSQL pour éviter de dépendre d'une API externe. Prévoir les données nécessaires à la consultation des recettes et à leur association avec les ingrédients.

## R4 — Les photos ou vidéos de plats alourdissent un sprint qui n’en a pas besoin

Le partage de photos ou de vidéos (US-18, US-19) donne une dimension sociale, mais il amène l’upload de fichiers, le stockage, les permissions et l’affichage d’images. Ce n’est pas le cœur du sujet, et ça peut voler du temps au temps réel et à la concurrence au sprint 3.

* **Probabilité** : moyenne.
* **Impact** : moyen — le produit reste défendable sans le fil social ; le risque, c’est de sacrifier US-15 ou US-17 pour des photos.
* **Signal d’alerte** : au planning du sprint 3, les récits photos sont encore en `must` alors que l’inventaire temps réel ou la concurrence n’est pas démontrable.
* **État au Sprint 3** : ce risque est réglé. Les publications avec photos et vidéos sont réalisées (stockage dans PostgreSQL, voir `03-conception.md`) et n'ont pas retardé les récits obligatoires.
* **Atténuation** : classer US-18 et US-19 en `could` (ou `won't` si le sprint 2 glisse). Ordre d’abandon : les photos sautent avant l’inventaire en direct, avant la concurrence, et avant les rôles. Pas de service cloud payant pour les fichiers : stockage local dans le conteneur, ou hors portée.
* **Solution** : donner la priorité aux fonctionnalités principales de RichCook et rendre les photos et vidéos optionnelles. Si le temps permet leur développement, utiliser un stockage local dans le conteneur pour éviter la complexité et le coût d’un service cloud. Si les fonctionnalités principales ne sont pas terminées, US-18 et US-19 seront reportées.

## R5 — La pile du sprint 1 n’est pas celle déjà amorcée dans `Client/`

La vision retient Node.js, React Router v7 en mode framework, Docker et GitHub Actions. Le dossier `Client/` actuel est une application Vite + React SPA, sans serveur, sans Docker, sans tests, sans CI. Si on continue sur ce socle, on arrive en revue de sprint 1 sans cadriciel full stack ni chaîne verte — exactement ce que le sprint 1 doit démontrer.

* **Probabilité** : moyenne.
* **Impact** : élevé — l’incrément alpha du sprint 1 est le socle, pas l’accueil marketing.
* **Signal d’alerte** : à la fin de la première semaine du sprint 1, un clone neuf ne démarre pas avec `docker compose up`, ou la CI n’exécute aucun test.
* **Atténuation** : geler le prototype Vite comme référence visuelle seulement. Première tâche du sprint 1 : application React Router v7 framework + PostgreSQL + Docker Compose + un workflow GitHub Actions qui lance les tests, avant d’y recoller l’inventaire. Plan B : si le mode framework bloque l’équipe plus de trois jours, on documente le choix (Vite + Express, ou équivalent) dans le registre de décisions et on assume l’apprentissage, plutôt que de rester coincés sans alpha.
* **Solution :** conserver et stabiliser la pile technique utilisée pour la version Alpha : React, Vite, Node.js, Express, PostgreSQL, Docker Compose et GitHub Actions. Vérifier que l'application démarre sur un clone neuf avec la commande indiquée dans le README et que les tests automatisés s'exécutent correctement dans la CI. Documenter les choix techniques réels dans `03-conception.md`.

# Bilan des risques — Sprint 1

## Risques qui se sont matérialisés

### R5 — Mise en place de la pile technique

Ce risque s'est partiellement matérialisé pendant le Sprint 1. L'intégration des différentes parties du projet a demandé plus de travail que prévu. Certaines fonctionnalités ont été développées séparément et leur intégration complète dans l'application reste à vérifier.

**État :** risque toujours présent, mais réduit.

## Risques qui ne se sont pas encore matérialisés

### R1 — Temps réel de l'inventaire

Le temps réel est principalement prévu pour le Sprint 2. Ce risque n'a donc pas encore pu être réellement évalué.

**État :** à surveiller au Sprint 2.

### R2 — Modifications simultanées de l'inventaire

La gestion de la concurrence est prévue plus tard dans le projet. Aucun problème important lié à deux modifications simultanées n'a encore été observé pendant le Sprint 1.

**État :** à surveiller dans les prochains sprints.

### R3 — Source des recettes

Les recettes ne faisaient pas partie des récits engagés dans le Sprint 1. Ce risque n'a donc pas bloqué la réalisation de l'Alpha.

**État :** à traiter avant le développement des fonctionnalités de recettes.

### R4 — Photos et vidéos

Les fonctionnalités sociales ne faisaient pas partie du Sprint 1 et n'ont pas ralenti le développement de l'Alpha.

**État :** risque non matérialisé pour le moment.

## Nouveaux risques apparus pendant le Sprint 1

### R6 — Intégration des fonctionnalités développées par plusieurs membres

Plusieurs membres travaillent sur des parties différentes de RichCook. Une fonctionnalité peut fonctionner seule, mais rencontrer des problèmes lorsqu'elle est intégrée avec le travail des autres membres.

- **Probabilité :** moyenne.
- **Impact :** élevé.
- **Atténuation :** intégrer et tester les fonctionnalités régulièrement au lieu d'attendre la fin du sprint. Faire des `pull` et des `push` régulièrement et vérifier l'application complète après les fusions.

### R7 — Suivi irrégulier du travail et de la documentation

Certaines absences et le travail effectué à différents moments rendent plus difficile le suivi de l'avancement de chaque membre et la mise à jour régulière des documents.

- **Probabilité :** moyenne.
- **Impact :** moyen.
- **Atténuation :** mettre à jour les tickets GitHub et le journal à chaque bloc de cours et communiquer l'avancement entre les membres de l'équipe.

## Conclusion du Sprint 1

Les principaux risques techniques liés au temps réel, à la concurrence et aux recettes restent à surveiller puisqu'ils concernent surtout les prochains sprints. Le Sprint 1 a surtout montré l'importance de mieux intégrer le travail des différents membres et de maintenir un suivi régulier du projet.

# Risques à surveiller — Sprint 2

## R8 — La connexion GitHub ne fonctionne pas pour un nouvel utilisateur

- **Probabilité :** moyenne.
- **Impact :** élevé.
- **Risque :** la connexion GitHub peut fonctionner avec les comptes de l'équipe, mais échouer avec un compte inconnu.
- **Signal d'alerte :** un nouveau compte GitHub ne peut pas se connecter ou ne reçoit pas le rôle par défaut.
- **Atténuation :** tester OAuth 2 avec un compte GitHub jamais utilisé dans RichCook. Vérifier les variables du `.env`, l'adresse de retour et la création automatique de l'utilisateur.

## R9 — Les permissions ne sont pas correctement vérifiées

- **Probabilité :** moyenne.
- **Impact :** élevé.
- **Risque :** un membre pourrait effectuer une action réservée au propriétaire de la cuisine.
- **Signal d'alerte :** un membre réussit à effectuer une action interdite en envoyant directement une requête à l'API.
- **Atténuation :** vérifier les rôles et les permissions dans les routes du serveur. Ajouter des tests automatisés pour les actions autorisées et refusées.

## R10 — Le partage des cuisines ne fonctionne pas entre plusieurs utilisateurs

- **Probabilité :** moyenne.
- **Impact :** élevé.
- **Risque :** un utilisateur pourrait créer une cuisine partagée, mais un autre utilisateur ne pourrait pas la rejoindre ou consulter son inventaire.
- **Signal d'alerte :** le code d'invitation est généré, mais un deuxième compte ne peut pas rejoindre la cuisine.
- **Atténuation :** tester le parcours complet avec deux comptes : création de la cuisine, génération du code, invitation, adhésion et consultation de l'inventaire.

## Suivi des risques du Sprint 2

Les risques R1, R3, R6 et R7 restent à surveiller pendant le Sprint 2.

Les nouveaux risques R8, R9 et R10 seront évalués pendant le développement et les tests. Leur état sera mis à jour à la fin du sprint.

## Bilan des risques — Sprint 2

*À compléter à la fin du Sprint 2.*

- **Risques matérialisés :** à compléter.
- **Risques disparus ou réduits :** à compléter.
- **Nouveaux risques :** à compléter.
- **Mesures appliquées :** à compléter.


---

# Risques à surveiller — Sprint 3

La remise finale est le mardi 8 décembre 2026 à 23 h 59. État établi le 4 décembre 2026 d'après le dépôt.

## R11 — Le site n'est pas en ligne à la remise

- **Probabilité :** élevée.
- **Impact :** élevé — la version en ligne compte pour 35 % de la note.
- **Risque :** plusieurs éléments du code empêchent une mise en ligne directe : adresses `http://localhost` écrites en dur dans certaines pages, origines CORS et Socket.IO limitées à localhost, serveurs de développement lancés dans Docker, secret de session par défaut.
- **Signal d'alerte :** à deux jours de la remise, aucune adresse en ligne n'est indiquée dans le `README.md`.
- **Atténuation :** utiliser des adresses relatives (`/api`) dans le client, lire les origines autorisées dans le `.env`, construire des images de production, déployer tôt et tester avec un compte inconnu. Le site doit rester en ligne jusqu'au 23 décembre.

## R12 — La présence (#16) et la concurrence (#17) sont déclarées faites sans preuve

- **Probabilité :** élevée.
- **Impact :** élevé — ce sont des exigences obligatoires de la version finale.
- **Risque :** les récits sont marqués « fait au Sprint 2 », mais aucun code de présence ni aucune protection des quantités n'ont été trouvés dans le dépôt.
- **Signal d'alerte :** deux navigateurs sur la même cuisine ne montrent pas qui est en ligne ; deux retraits simultanés donnent une quantité fausse.
- **Atténuation :** vérifier dans le code, puis écrire un test automatisé de concurrence (opération SQL atomique, voir R2) et un test de présence avant de déclarer ces récits terminés.

## R13 — Des onglets visibles mènent à des pages vides

- **Probabilité :** élevée.
- **Impact :** moyen — « aucun bogue visible » est une exigence de la version finale.
- **Risque :** les onglets Planning et Plats sont visibles mais leurs pages sont vides.
- **Atténuation :** terminer ces pages, ou les cacher dans la barre de navigation si le récit #14 est abandonné.

## R14 — Secrets et fichiers sensibles

- **Probabilité :** moyenne.
- **Impact :** élevé.
- **Risque :** un fichier `.env` avec de vraies valeurs a pu être poussé dans l'historique Git.
- **Atténuation :** vérifier avec `git log --all -- .env`. Si le fichier a été poussé, changer les secrets GitHub OAuth et le mot de passe de la base de données. Remettre le vrai `.env` à la professeure par MIO seulement.

## R15 — Suivi du travail en fin de projet

- **Probabilité :** élevée.
- **Impact :** moyen — les traces de travail comptent pour 15 % de la note.
- **Risque :** le journal n'a pas de bloc entre le 28 octobre et le 18 novembre, et les liens vers les demandes de tirage manquent.
- **Atténuation :** une entrée de journal par bloc, le jour même ; des commits liés aux tickets (`Closes #n`).

## Bilan des risques — Sprint 3

*À compléter après la remise, avec ce qui s'est réellement passé.*

- **Risques matérialisés :** à compléter.
- **Risques réduits ou disparus :** R4 (photos et vidéos : réalisées).
- **Mesures appliquées :** à compléter.
