# Plan des trois sprints

## Sprint 1 — Version Alpha : Authentification, cuisine personnelle et inventaire

**Durée :** 3 semaines

### Objectif

Mettre en place les bases de RichCook, l'accès utilisateur, la création d'une cuisine personnelle et la gestion complète de son inventaire d'ingrédients.

### Récits prévus

| Récit |           Description               | Points |           |
| :---: | ----------------------------------- | :----: |-----------|
|  #01  | Créer un compte                     |    3   | imane     |
|  #02  | Se connecter                        |    3   | imane     |
|  #04  | Créer une cuisine personnelle       |    3   | emmanuella|
|  #08  | Ajouter un ingrédient               |    3   | emmanuella|
|  #09  | Modifier un ingrédient              |    3   | lestyna   |
|  #10  | Supprimer un ingrédient             |    2   | lestyna   |
|  #11  | Gérer les quantités d'un ingrédient |    3   | moussa    |
|   -   | déploimment avec Docker             |    -   | moussa    |


**Total : 20 points**

### Travail technique prévu

- Application full stack avec Node.js, React et React Router v7 ;
- Configuration et schéma initial de la base de données PostgreSQL ;
- Authentification et gestion des sessions utilisateurs ;
- Configuration avec Docker et Docker Compose ;
- Mise en place des tests automatisés et validation avec GitHub Actions.

### Incrément démontrable

Une application fonctionnelle lancée via Docker Compose où un utilisateur peut créer son compte, se connecter, instancier sa cuisine personnelle et gérer entièrement son inventaire d'ingrédients.

---

## Sprint 2 — Version Bêta : Cuisines partagées, rôles et temps réel

**Durée :** 3 semaines

### Objectif

Permettre la collaboration entre plusieurs utilisateurs via les cuisines partagées, la gestion des permissions, la consultation des recettes et la synchronisation de l'inventaire en temps réel.

### Récits prévus

| Récit |                     Description                       | Points |           | 
| :---: | ----------------------------------------------------- | :----: |-----------|
|  #03  | Gérer les permissions d'une cuisine                   |   5    |Moussa     |
|  #05  | Créer une cuisine partagée                            |   5    |Emmanuella |
|  #06  | Rejoindre une cuisine                                 |   5    |Emmanuella |
|  #07  | Gérer les membres d'une cuisine                       |   5    |Lestyna    |
|  #13  | Consulter une recette                                 |   3    |Lestyna    |
|  #15  | Voir les modifications de l'inventaire en temps réel  |   8    |Imane      |

**Total : 31 points**

### Travail technique prévu

- Gestion des rôles propriétaire et membre ;
- Système d'invitation et de partage de cuisine ;
- Consultation du catalogue de recettes ;
- Intégration de Socket.IO pour la mise à jour de l'inventaire en direct.

### Incrément démontrable

À la fin du Sprint 2, deux utilisateurs connectés peuvent partager une cuisine et observer les modifications d'ingrédients en temps réel sans recharger la page.

---

## Sprint 3 — Version finale : Fonctionnalités avancées, concurrence et déploiement

**Durée :** 3 semaines

### Objectif

Finaliser l'application en ajoutant la recherche et la planification de repas, sécuriser les accès simultanés et livrer une version finale déployée en ligne.

### Récits prévus

| Récit |                        Description                        | Points    |
| :---: | --------------------------------------------------------- | :------:  |
|  #12  | Rechercher des recettes selon les ingrédients disponibles |    4      |
|  #14  | Planifier un repas                                        |    5      |
|  #16  | Voir la présence des membres                              | fait spr2 |
|  #17  | Gérer les modifications simultanées                       | fait spr2 |
|  #18  | Publier une photo ou une vidéo d'un plat                  |    5      |
|  #19  | Consulter les publications                                |    3      |

**Total : 34 points**

### Travail technique prévu

- Moteur de recherche d'idées de recettes basé sur l'inventaire actuel ;
- Affichage de la présence des membres connectés ;
- Transactions PostgreSQL pour éviter les incohérences lors de modifications simultanées ;
- Déploiement de l'application en ligne et finalisation de la suite de tests.

### Incrément démontrable

À la fin du Sprint 3, RichCook sera une application complète et déployée en ligne qui permettra aux utilisateurs de gérer leur cuisine, de trouver des recettes selon leur inventaire, de planifier leurs repas, de publier des photos de leurs plats et de collaborer en temps réel sans conflit de données.

---

# Capacité de l'équipe

- **Calcul des heures disponibles :**
  La pondération du cours est de **3 heures de théorie + 3 heures de laboratoire + 3 heures de travail personnel**, soit **9 heures par semaine par personne**.

  Pour notre équipe de **4 personnes**, cela représente :
  - 9 h × 4 = **36 heures par semaine**
  - 36 h × 3 semaines = **108 heures-personnes**

  En prévoyant une marge d'environ **20 %** pour les réunions, les imprévus et la coordination, la capacité réelle est estimée à **85 heures/personnes par sprint**.


---

# Répartition prévue

|  Sprint  |                               Livrable                               | Points |
| :-----:  | -------------------------------------------------------------------- | :----: |
| Sprint 1 | Version Alpha : Authentification, cuisine personnelle et inventaire  |   20   |
| Sprint 2 | Version Bêta  : Cuisines partagées, rôles et temps réel              |   31   |
| Sprint 3 | Version finale : Fonctionnalités avancées,concurrence et déploiement |   34   |

**Total : 85 points**

---

# Ordre d'abandon

Si l'équipe fait face à un retard sur le calendrier, les fonctionnalités suivantes seront abandonnées dans cet ordre prioritaire :

1. Publier une photo d'un plat (#18)
2. Consulter les publications (#19)
3. Planifier un repas (#14)
4. Rechercher des recettes selon les ingrédients disponibles (#12)

Les fonctionnalités suivantes restent prioritaires et ne seront pas abandonnées :
- Inscription et connexion ;
- Gestion des cuisines personnelles et partagées ;
- Gestion complète de l'inventaire d'ingrédients ;
- Collaboration en temps réel et gestion de la concurrence ;
- Configuration Docker, PostgreSQL, tests automatisés et déploiement final.

### Responsable de la mêlée

**Responsable :** Emmanuella

### Bilan du Sprint 1

- **Points engagés :** 20 points.
- **Points livrés :** 20 points.
- **Vélocité réelle :** 20 points.
- **Récits abandonnés :** aucun.
- **Bilan :** Les sept récits engagés ont été terminés. L'équipe a livré l'inscription, la connexion, la création d'une cuisine personnelle et la gestion complète de l'inventaire. La version Alpha fonctionne avec Docker Compose et PostgreSQL. La vélocité de 20 points servira de référence pour planifier le Sprint 2.
  
### Responsable de la mêlée — Sprint 2

**Responsable :** Lestyna

### Planification du Sprint 2

**Points engagés prévus :** 31 points.

**Capacité de référence :** 20 points, selon la vélocité du Sprint 1.

**Écart :** 11 points supplémentaires par rapport au Sprint 1.

L'équipe prévoit de développer les cuisines partagées, les permissions, la gestion des membres, la consultation des recettes et la synchronisation de l'inventaire en temps réel.

La charge prévue dépasse la vélocité précédente. L'équipe devra donc suivre l'avancement des récits et appliquer son ordre d'abandon en cas de retard.

### Bilan du Sprint 2

- **Points engagés :** 31 points.
- **Points livrés :** 31 points.
- **Vélocité réelle :** 31 points.
- **Récits abandonnés :** aucun.
- **Bilan :** Les six récits engagés ont été terminés. L'équipe a livré la création et le partage de cuisines avec code d'invitation, la gestion des rôles et des membres, la consultation du catalogue de recettes, la connexion GitHub OAuth 2 ainsi que la synchronisation de l'inventaire en temps réel avec Socket.IO. La version Bêta fonctionne avec PostgreSQL, les tests automatisés et la CI. Cette vélocité de 31 points servira de référence pour le Sprint 3.

### Ordre d'abandon — Sprint 2

Si l'équipe prend du retard, les récits suivants seront retirés du Sprint 2 dans cet ordre :

1. **#13 — Consulter une recette (3 points)** : cette fonctionnalité peut être reportée au Sprint 3.
2. **#07 — Gérer les membres d'une cuisine (5 points)** : les fonctionnalités avancées de gestion des membres peuvent être reportées, tout en conservant les permissions nécessaires à la bêta.

Les priorités restent la connexion GitHub, les rôles et permissions, la création et le partage des cuisines, ainsi que la synchronisation de l'inventaire en temps réel.

# Répartition des tâches — Sprint 3

## 1. Emmanuella — Publications, photos et vidéos

**Responsabilité : gestion des publications**

| Tâche | Description |
|---|---|
| US-18 | Permettre aux utilisateurs de publier une photo ou une vidéo d'un plat. |
| US-19 | Afficher les publications des membres. |
| Stockage des médias | Gérer l'enregistrement et la récupération des photos et vidéos. |
| Interface des publications | Créer la page permettant de consulter les publications. |
| Informations des publications | Afficher l'auteur, la date et le contenu publié. |

## 2. Moussa — Chat, tests et déploiement

**Responsabilité : communication, qualité et mise en production**

| Tâche | Description |
|---|---|
| US-20 | Configurer le chat entre les membres d'une cuisine partagée. |
| Chat en temps réel | Permettre l'envoi et la réception de messages sans actualiser la page. |
| Tests automatisés | Tester les fonctionnalités développées. |
| Tests de sécurité | Vérifier les permissions, les protections CSRF, XSS et les injections SQL. |
| Tests de concurrence | Vérifier les modifications simultanées. |
| Tests WebSocket | Vérifier les permissions des événements Socket.IO. |
| Intégration continue | Vérifier que GitHub Actions fonctionne correctement. |
| Déploiement | Déployer RichCook en ligne. |
| Configuration de production | Configurer le serveur, la base de données et GitHub OAuth. |
| README | Documenter le démarrage local et l'adresse du site en ligne. |
| Tests finaux | Vérifier l'application sur plusieurs navigateurs et réseaux. |

## 3. Lestyna — Base de données et recherche

**Responsabilité : données et gestion des recettes**

| Tâche | Description |
|---|---|
| US-12 | Développer la recherche de recettes selon les ingrédients disponibles. |
| Base de données des recettes | Importer et organiser le dataset de recettes. |
| Base de données des repas | Préparer les tables et les relations nécessaires au planning. |
| Recherche de recettes | Développer les requêtes permettant de trouver les recettes correspondantes aux ingrédients disponibles. |
| Routes et planification | Créer les routes permettant de récupérer les recettes et gérer la planification des repas. |
| Optimisation | Vérifier la cohérence et les performances des requêtes. |

## 4. Imane — Front-end et fonctionnement de l'application

**Responsabilité : interfaces et intégration des fonctionnalités**

| Tâche | Description |
|---|---|
| US-14 | Développer l'interface du calendrier et la planification des repas. |
| US-16 | Afficher la présence des membres connectés. |
| US-17 | Participer à la gestion des modifications simultanées. |
| Notifications de présence | Afficher une notification lorsqu'un membre rejoint la cuisine ou se connecte. |
| Notifications de déconnexion | Afficher une notification lorsqu'un membre quitte la cuisine ou passe hors ligne. |
| Interface du chat | Intégrer le chat développé par Moussa dans l'application. |
| Intégration générale | Connecter les interfaces aux API et aux événements Socket.IO. |
| Navigation | Vérifier le fonctionnement des pages, des boutons et des interactions. |

## 5. Travail commun à toute l'équipe

- Vérifier les fonctionnalités réalisées pendant les sprints précédents.
- Intégrer les différentes branches dans `main`.
- Effectuer des revues de code entre coéquipiers.
- Tester les fonctionnalités ensemble.
- Mettre à jour le backlog et les statuts des récits.
- Compléter `04-sprints.md` et `journal.md`.
- Préparer la présentation orale et l'entretien d'équipe.
- Vérifier que tous les critères d'acceptation sont respectés.
- Créer le tag `finale-v1` sur `main`.

## 6. Dépendances entre les membres

Certaines tâches nécessitent une collaboration :

- **Chat :** Moussa configure le fonctionnement du chat et Imane intègre son interface.
- **Recherche de recettes :** Lestyna développe la base de données et la recherche et intègre les résultats dans l'interface.
- **Calendrier :** Lestyna prépare les données nécessaires et développe l'interface et les interactions.
- **Publications :** Emmanuella développe le stockage, la publication et l'affichage des médias.


### Bilan du Sprint 3

- **Points engagés :** 34 points.
- **Points livrés :** 34 points.
- **Vélocité réelle :** 34 points.
- **Récits abandonnés :** aucun. Le chat (US-20), non compté dans les points, a été livré en plus.
- **Bilan :** Les six récits engagés sont terminés : la recherche de recettes selon l'inventaire (#12), la planification des repas (#14), la présence des membres (#16), la gestion des modifications simultanées (#17), la publication de photos et de vidéos (#18) et la consultation des publications (#19). Les modifications simultanées reposent sur un verrouillage optimiste testé automatiquement. L'application est en ligne sur Render avec PostgreSQL sur Neon. La présence a été terminée le dernier jour et n'a pas de test automatisé ; le planning et les publications ont leurs tests.
