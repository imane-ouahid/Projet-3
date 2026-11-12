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

*À compléter à la fin du sprint.*

- **Points engagés :** 31 points, à confirmer selon l'engagement final.
- **Points livrés :** à compléter.
- **Vélocité réelle :** à compléter.
- **Récits abandonnés :** à compléter.
- **Bilan :** à rédiger selon les fonctionnalités réellement terminées et testées.

### Ordre d'abandon — Sprint 2

Si l'équipe prend du retard, les récits suivants seront retirés du Sprint 2 dans cet ordre :

1. **#13 — Consulter une recette (3 points)** : cette fonctionnalité peut être reportée au Sprint 3.
2. **#07 — Gérer les membres d'une cuisine (5 points)** : les fonctionnalités avancées de gestion des membres peuvent être reportées, tout en conservant les permissions nécessaires à la bêta.

Les priorités restent la connexion GitHub, les rôles et permissions, la création et le partage des cuisines, ainsi que la synchronisation de l'inventaire en temps réel.
