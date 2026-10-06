# Risques — RichCook (les solutions) MOUSSA

## R1 — Le temps réel de l’inventaire ne fonctionne pas de bout en bout

Le cœur de RichCook, ce n’est pas une liste d’ingrédients : c’est de voir l’inventaire d’une cuisine partagée se mettre à jour chez les autres membres sans recharger la page (US-15). Aucun membre de l’équipe n’a encore mis en œuvre Socket.IO dans un vrai produit. Si une modification d’ingrédient n’est pas diffusée, ou n’atteint que le client qui l’a envoyée, la fonctionnalité temps réel n’existe pas — et le projet retombe sur un CRUD.

* **Probabilité** : élevée.
* **Impact** : élevé — c’est l’exigence technique 5, et l’argumentaire du sujet au point de contrôle 1.
* **Signal d’alerte** : à la mi-sprint 2, deux navigateurs ouverts sur la même cuisine : modifier le lait dans l’un ne change rien dans l’autre en moins d’une seconde.
* **Atténuation** : dès le sprint 1, isoler un événement unique (`ingredient:updated`) dans une page de démonstration à deux clients, avant d’y brancher l’interface complète. Plan B si le signal se déclenche : basculer sur un rafraîchissement périodique (polling toutes les 2 secondes) pour l’inventaire, et reporter la présence en ligne (US-16) en `could`.
* **Solution** : mettre en place Socket.IO côté serveur et côté client afin que chaque modification de l’inventaire soit envoyée automatiquement à tous les membres connectés à la même cuisine. Tester la fonctionnalité avec au moins deux navigateurs avant de l’intégrer à l’interface complète.

## R2 — Deux membres vident le même ingrédient et l’inventaire devient faux

Le point de concurrence (exigence 6, US-17) n’est pas un cas d’école : dans une colocation, deux personnes peuvent cuisiner en même temps et retirer du lait. Sans transaction ni règle claire (dernier écrit gagne, refus, ou soustraction atomique), on peut obtenir une quantité négative ou perdre une des deux mises à jour.

* **Probabilité** : moyenne.
* **Impact** : élevé — un inventaire incohérent casse la recherche de recettes et la confiance dans l’application.
* **Signal d’alerte** : un test automatisé qui envoie deux `PUT` simultanés sur le même ingrédient échoue encore à la fin du sprint 2 (quantité négative, ou total différent de la somme des opérations).
* **Atténuation** : traiter la quantité par une opération SQL atomique (`UPDATE … SET quantite = quantite - $1 WHERE … AND quantite >= $1`) plutôt que lire-modifier-écrire dans l’application. Plan B : refuser la seconde écriture avec un message explicite (« l’inventaire a changé, rechargez ») et forcer un rafraîchissement, plutôt que d’afficher un chiffre faux.
* **Solution** : utiliser une opération SQL atomique pour modifier les quantités directement dans PostgreSQL et empêcher qu’une quantité devienne négative. En cas de conflit entre deux modifications simultanées, refuser la seconde opération et actualiser automatiquement l’inventaire afin d’afficher la quantité correcte.

## R3 — On ne sait pas encore d’où viennent les recettes

« Trouver des recettes selon les ingrédients disponibles » (US-12) est dans la portée, mais la conception ne dit pas si les recettes sont saisies par l’équipe, importées, ou tirées d’une API externe. Un cœur de produit qui dépend d’une API non vérifiée, ou payante, est un motif de refus de sujet. Sans table de liaison recette–ingrédient, le matching ne peut pas être implémenté.

* **Probabilité** : élevée (le trou est déjà visible dans `03-conception.md`).
* **Impact** : élevé — sans source de recettes, US-12 et US-13 n’ont rien à afficher, et le sprint 1 qui prévoit « consulter une recette » tourne à vide.
* **Signal d’alerte** : au début du sprint 1, on n’a toujours pas un jeu de 15 à 20 recettes avec leurs ingrédients, stocké dans PostgreSQL, utilisable hors ligne.
* **Atténuation** : décider maintenant que les recettes du sprint 1 sont **internes** (jeu de données chargé au démarrage de Docker). Aucune API externe dans la version de session. La table `RecetteIngredient` est ajoutée au modèle dès le sprint 1. Une API tierce, si elle est un jour envisagée, reste hors portée.
* **Solution** : créer une base interne contenant au minimum 15 à 20 recettes enregistrées directement dans PostgreSQL avec leurs ingrédients. Ajouter une table `RecetteIngredient` permettant d’associer chaque recette à ses ingrédients. RichCook pourra ainsi rechercher des recettes selon l’inventaire disponible sans dépendre d’une API externe.

## R4 — Les photos ou vidéos de plats alourdissent un sprint qui n’en a pas besoin

Le partage de photos ou de vidéos (US-18, US-19) donne une dimension sociale, mais il amène l’upload de fichiers, le stockage, les permissions et l’affichage d’images. Ce n’est pas le cœur du sujet, et ça peut voler du temps au temps réel et à la concurrence au sprint 3.

* **Probabilité** : moyenne.
* **Impact** : moyen — le produit reste défendable sans le fil social ; le risque, c’est de sacrifier US-15 ou US-17 pour des photos.
* **Signal d’alerte** : au planning du sprint 3, les récits photos sont encore en `must` alors que l’inventaire temps réel ou la concurrence n’est pas démontrable.
* **Atténuation** : classer US-18 et US-19 en `could` (ou `won't` si le sprint 2 glisse). Ordre d’abandon : les photos sautent avant l’inventaire en direct, avant la concurrence, et avant les rôles. Pas de service cloud payant pour les fichiers : stockage local dans le conteneur, ou hors portée.
* **Solution** : donner la priorité aux fonctionnalités principales de RichCook et rendre les photos et vidéos optionnelles. Si le temps permet leur développement, utiliser un stockage local dans le conteneur pour éviter la complexité et le coût d’un service cloud. Si les fonctionnalités principales ne sont pas terminées, US-18 et US-19 seront reportées.

## R5 — La pile du sprint 1 n’est pas celle déjà amorcée dans `Client/`

La vision retient Node.js, React Router v7 en mode framework, Docker et GitHub Actions. Le dossier `Client/` actuel est une application Vite + React SPA, sans serveur, sans Docker, sans tests, sans CI. Si on continue sur ce socle, on arrive en revue de sprint 1 sans cadriciel full stack ni chaîne verte — exactement ce que le sprint 1 doit démontrer.

* **Probabilité** : moyenne.
* **Impact** : élevé — l’incrément alpha du sprint 1 est le socle, pas l’accueil marketing.
* **Signal d’alerte** : à la fin de la première semaine du sprint 1, un clone neuf ne démarre pas avec `docker compose up`, ou la CI n’exécute aucun test.
* **Atténuation** : geler le prototype Vite comme référence visuelle seulement. Première tâche du sprint 1 : application React Router v7 framework + PostgreSQL + Docker Compose + un workflow GitHub Actions qui lance les tests, avant d’y recoller l’inventaire. Plan B : si le mode framework bloque l’équipe plus de trois jours, on documente le choix (Vite + Express, ou équivalent) dans le registre de décisions et on assume l’apprentissage, plutôt que de rester coincés sans alpha.
* **Solution** : utiliser le projet Vite actuel uniquement comme référence visuelle et mettre en place dès le début du sprint 1 la pile prévue : React Router v7, Node.js, PostgreSQL, Docker Compose et GitHub Actions. Vérifier qu’un nouveau clone du projet peut démarrer avec `docker compose up` et que les tests sont exécutés automatiquement par la CI avant de poursuivre le développement des autres fonctionnalités.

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
