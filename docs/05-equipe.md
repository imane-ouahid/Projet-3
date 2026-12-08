# Organisation de l’équipe — RichCook

Comment l’équipe travaille pendant la session.
Imane Ouahid, Emmanuella Lafleur, Lestyna, Moussa 

## Rôles

L’équipe joue elle-même le rôle de **Product Owner** : c’est nous qui
possédons le backlog et son ordre. La professeur joue la **cliente** : elle
approuve le sujet, assiste aux revues et réagit à l’incrément.

Le rôle de **Scrum Master** tourne à chaque sprint. La personne en charge
prépare la mêlée, s’assure que les demandes de tirage n’attendent pas, et
rappelle la définition de « terminé » avant qu’on fusionne.

| Sprint             | Scrum Master | Responsabilité principale en plus du rôle                     |
|--------------------|--------------|---------------------------------------------------------------|                                                            
| 1 (alpha)          |   emmanuella | Socle Docker / PostgreSQL / CI, parcours cuisine + inventaire |
| 2 (bêta)           |   lestyna    | Comptes, rôles, première version du temps réel                |
| 3 (version finale) |   à confirmer | Version finale en ligne, présence, concurrence, tests         |



## Rituels

- **Mêlée quotidienne** : 10 minutes au début de chaque bloc. 
  Chacun dit : ce qui est terminé, ce qu’il prend aujourd’hui, 
  ce qui bloque. Entre les blocs, un message d’équipe le
  mardi soir et le dimanche soir (même trois questions, à l’écrit).
- **Planification** : premier bloc de chaque sprint. On sort avec l’objectif
  du sprint, les récits tirés du backlog, et un ordre d’abandon à jour.
  Le découpage en tâches se fait dés le début.
- **Revue** : dernier bloc du sprint. On démontre l’incrément au professeur
  (application qui tourne). Tout le monde doit pouvoir
  parler de n’importe quel récit du sprint.
- **Rétrospective** : 30 minutes après la revue. On en sort avec un
  seul changement précis, assigné à quelqu’un, vérifié à la rétrospective
  suivante.

En dehors des blocs : le canal d’équipe (instagram)
est le lieu de communication. On decide le Scrum Master du sprint.

## Définition de « terminé »

Un récit n’est pas terminé quand « ça marche sur mon ordinateur ». Il l’est
quand tout ceci est vrai :

- le code est fusionné dans `main` par une demande de tirage revue par un coéquipier;
- la chaîne d'intégration continue (CI) est verte et les tests automatisés réussissent ;
- des tests couvrent le comportement ajouté, y compris les
  cas d’erreur qui figurent dans les critères d’acceptation ;
- tous les critères d’acceptation du récit sont satisfaits, de façon
  observable, sans discussion ;
- l’application démarre avec Docker à partir d’un clone neuf
  (`docker compose up`), sans installer Node, PostgreSQL ou autre chose
  sur la machine ;
- le ticket GitHub est passé à « Terminé » et le commit / la PR porte
  `Closes #n`.

Si une seule case manque, le récit reste dans le sprint : on ne le compte
pas dans l’incrément.

## Conventions

### Branches

Chaque membre travaille sur une branche créée à partir de `main`.

Exemples :
- `feat/03-permissions`
- `feat/05-cuisine-partagee`
- `feat/06-rejoindre-cuisine`
- `feat/07-gestion-membres`
- `feat/13-consulter-recette`
- `feat/15-temps-reel`

Une fois le travail terminé, le membre ouvre une demande de tirage (PR). Un autre membre vérifie le code et les tests avant la fusion dans `main`.



### Messages de commit

Le corps explique le pourquoi s’il y a un choix.

Exemples :

- `Ajoute la création d'une cuisine personnelle`
- `Refuse une quantité d'ingrédient négative`
- `Closes #11`

La demande de tirage qui termine un récit référence le ticket :
`Closes #11`. C’est cette chaîne qui rend les contributions vérifiables.

### Revue de code

- au moins une approbation d’un autre membre avant fusion ;
- on relit les PR ouvertes au début de chaque bloc, avant d’écrire du
  code nouveau ;
- on refuse une PR qui casse Docker, qui n’a pas de test alors que le
  comportement est testable, ou qui ignore un critère d’acceptation ;
- l’auteur ne fusionne pas sa propre PR, sauf urgence convenue en mêlée
  et notée dans le journal.

## Journal

Le journal est tenu dans [`journal.md`](journal.md), une entrée par bloc
de cours, toute la session. On le remplit en fin de bloc.

## Contributions individuelles (soumission 1)

Tableau à figer avec les vrais noms et, dès que les tickets existent, les
liens `Closes #n` et les commits. Répartir les lignes : un membre ne doit
pas « avoir tout fait ».

| Membre    | Ce qu’il a produit pour la soumission                                           |
|-----------|---------------------------------------------------------------------------------|
| emmanuella|  `docs/01-vision.md` ; `docs/02-backlog.md` ; `docs/03-conception.md` ; `docs/journal.md` .|
| lestyna   |  `docs/04-sprints.md` .                                                         |
| Imane     |  `docs/06-risques.md` ; `docs/05-equipe.md` ; `docs/journal.md` ; `/maquettes`. |
| Moussa    | À compléter par Moussa (contributions réelles à confirmer d'après l'historique GitHub). |


## Contributions individuelles — Sprint 1

| Membre | Récits sous sa responsabilité | Contributions réalisées pendant le Sprint 1 |
|---|---|---|
| Imane | #01 Créer un compte ; #02 Se connecter | Développement de l'inscription et de la connexion des utilisateurs. |
| Emmanuella | #04 Créer une cuisine personnelle ; #08 Ajouter un ingrédient | Développement de la création d'une cuisine personnelle et de l'ajout d'ingrédients à l'inventaire. Mise à jour de certains documents du projet. |
| Lestyna | #09 Modifier un ingrédient ; #10 Supprimer un ingrédient | Développement de la modification et de la suppression des ingrédients de l'inventaire. |
| Moussa | #11 Gérer les quantités d'un ingrédient ; déploiement Docker | Travail sur la gestion des quantités des ingrédients et sur la configuration Docker du projet. |

### Contributions sur GitHub

Les contributions de chaque membre doivent être associées aux tickets, commits et demandes de tirage correspondants dans le dépôt GitHub.

Les contributions du Sprint 1 sont terminées. Les liens vers les demandes de tirage et les commits seront ajoutés ou vérifiés à partir de l'historique GitHub.

### Définition de « terminé »

La définition de « terminé » reste celle établie par l'équipe : un récit est considéré comme terminé seulement lorsqu'il respecte ses critères d'acceptation, fonctionne dans l'environnement prévu et est intégré dans `main`.

Un récit incomplet à la fin du Sprint 1 n'est pas compté comme livré et sera déplacé au sprint suivant.

---

## Contributions individuelles — Sprint 2

Le Sprint 2 vise à développer les cuisines partagées, les permissions, la consultation des recettes et la mise à jour de l'inventaire en temps réel.

### Répartition des récits

| Membre | Récits sous sa responsabilité | Points | Travail prévu |
|---|---|---|---|
| Moussa | #03 — Gérer les permissions d'une cuisine | 5 | Mettre en place les rôles propriétaire et membre et vérifier les autorisations côté serveur. |
| Emmanuella | #05 — Créer une cuisine partagée ; #06 — Rejoindre une cuisine | 10 | Permettre la création d'une cuisine partagée, la génération d'un code d'invitation et l'adhésion d'un utilisateur à une cuisine. |
| Lestyna | #07 — Gérer les membres d'une cuisine ; #13 — Consulter une recette | 8 | Permettre la gestion des membres selon les permissions et la consultation des recettes. |
| Imane | #15 — Voir les modifications de l'inventaire en temps réel | 8 | Intégrer Socket.IO pour synchroniser les modifications de l'inventaire entre plusieurs utilisateurs. |

**Total prévu : 31 points.**

### Responsable de la mêlée — Sprint 2

**Lestyna** est la Scrum Master du Sprint 2.

Elle assure le suivi de l'avancement des récits, aide à identifier les blocages et veille à ce que les demandes de tirage soient vérifiées avant leur fusion.

### Travail technique commun

En plus des récits, l'équipe doit assurer :

- La connexion et la déconnexion avec GitHub OAuth 2.
- La création automatique d'un utilisateur lors de sa première connexion GitHub.
- L'attribution du rôle par défaut.
- La vérification des permissions côté serveur.
- Le fonctionnement de Docker Compose avec un fichier `.env`.
- Les tests automatisés et la validation par GitHub Actions.
- La mise à jour des documents et du journal.

Les responsables de ces travaux techniques seront précisés avec l'équipe.

### Suivi des contributions réalisées

| Membre | Réalisations effectives | 
|---|---|
| Moussa | Travail sur les permissions et rôles d'une cuisine (#03) ; vérifications et ajustements selon l'historique GitHub. | 
| Emmanuella | Création de cuisines partagées (#05), adhésion avec code d'invitation (#06), connexion GitHub OAuth 2, intégration PostgreSQL et tests automatisés. | 
| Lestyna | Travail sur la gestion des membres (#07) et la consultation des recettes (#13). | 
| Imane | Synchronisation de l'inventaire en temps réel avec Socket.IO (#15) et soutien sur l'intégration des fonctionnalités du Sprint 2. | 

### Bilan des contributions — Sprint 2

À la fin du sprint, chaque membre indiquera les récits terminés, les tests réalisés, les autres contributions au projet et les demandes de tirage correspondantes.

Les contributions devront correspondre à l'historique GitHub.

---

## Contributions individuelles — Sprint 3

Le Sprint 3 dure 4 semaines. La remise finale est le **mardi 8 décembre 2026 à 23 h 59**, avec l'étiquette `finale-v1` sur `main`. Il n'y a pas de revue ni de rétrospective à la fin du Sprint 3 : il n'y a que trois sprints dans le cours.

### Répartition des récits

| Membre | Récits et travaux sous sa responsabilité | Points |
|---|---|---|
| Emmanuella | #18 Publier une photo ou une vidéo ; #19 Consulter les publications | 8 |
| Lestyna | #12 Rechercher des recettes ; base de données des recettes et des repas, #14 Planifier un repas | 4 + 5 |
| Imane | #16 Présence ; #17 Concurrence (avec Moussa) ; intégration du chat | 5 + à confirmer |
| Moussa | #20 Chat ; tests automatisés, de sécurité et de concurrence ; déploiement en ligne ; README | — |

La répartition détaillée est dans [`04-sprints.md`](04-sprints.md), section « Répartition des tâches — Sprint 3 ».

### Responsable de la mêlée — Sprint 3

**À confirmer par l'équipe.** La personne choisie doit être inscrite ici et dans `04-sprints.md`.

### Suivi des contributions réalisées — Sprint 3

Mise à jour au 8 décembre 2026 d'après le dépôt. Les autres lignes sont à compléter par chaque membre, avec les liens vers ses demandes de tirage.

| Membre | Réalisations effectives | Liens vers les PR |
|---|---|---|
| Emmanuella | Publications avec photos et vidéos (stockage dans PostgreSQL), publication dans une cuisine, dans toutes les cuisines d'un type ou dans toutes ses cuisines, page d'accueil Post, filtres, publications d'un membre, onglet Inventaire (cuisines partagées et privées), tests des publications. | À ajouter |
| Lestyna | Recherche de recettes dans l'interface (#12), base de données/routes liées aux recettes et à la planification des repas, exécution des tests.  | À ajouter |
| Imane | À compléter par Imane. | À ajouter |
| Moussa | À compléter par Moussa. | À ajouter |

Les contributions doivent correspondre à l'historique GitHub : un récit n'est inscrit comme réalisé que si le code est fusionné dans `main`.