# Plan des trois sprints

## Sprint 1 — Version Alpha : Socle de l'application et gestion des cuisines (changer les recits) LESTYNA

**Durée :** 3 semaines

### Objectif

Mettre en place les bases de RichCook afin d'obtenir une première version fonctionnelle. À la fin du sprint, un utilisateur pourra créer une cuisine, gérer son inventaire d'ingrédients et consulter des recettes.

### Récits prévus

| Récit | Description | Points |
| :---: | ----------- | :----: |
| #04 | Créer une cuisine personnelle | 3 |
| #05 | Créer une cuisine partagée | 5 |
| #08 | Ajouter un ingrédient | 3 |
| #09 | Modifier un ingrédient | 3 |
| #10 | Supprimer un ingrédient | 2 |
| #11 | Gérer les quantités d'un ingrédient | 3 |
| #13 | Consulter une recette | 3 |

**Total : 22 points**

### Travail technique prévu

- application full stack avec Node.js, React et React Router v7 en mode framework ;
- rendu côté serveur et côté client ;
- base de données PostgreSQL ;
- structure initiale de la base de données ;
- Docker et Docker Compose ;
- premiers tests automatisés ;
- intégration continue avec GitHub Actions.

Les fonctionnalités d'authentification, de rôles et de temps réel seront développées au sprint suivant.

### Incrément démontrable

Une application fonctionnelle via Docker Compose où il sera possible pour un utilisateur d'instancier une cuisine, enregistrer et mettre à jour ses ingrédients en base de données, et parcourir la liste des recettes.

---

## Sprint 2 — Version Bêta : Authentification, rôles et temps réel

**Durée :** 3 semaines

### Objectif

Ajouter les utilisateurs, l'authentification, les rôles et les premières fonctionnalités collaboratives afin que plusieurs personnes puissent utiliser une même cuisine en temps réel.

### Récits prévus

| Récit | Description | Points |
| :---: | ----------- | :----: |
| #01 | Créer un compte | 3 |
| #02 | Se connecter | 3 |
| #03 | Gérer les rôles et permissions | 5 |
| #06 | Rejoindre une cuisine partagée | 5 |
| #07 | Gérer les membres d'une cuisine | 5 |
| #15 | Voir les modifications de l'inventaire en temps réel | 8 |

**Total : 29 points**

### Travail technique prévu

Durant ce sprint, l'équipe mettra en place :

- l'authentification des utilisateurs ;
- la gestion des rôles propriétaire et membre ;
- les autorisations côté serveur ;
- Socket.IO pour les communications en temps réel ;
- la synchronisation de l'inventaire entre plusieurs utilisateurs.

### Incrément démontrable

À la fin du Sprint 2, un utilisateur pourra créer un compte, se connecter, rejoindre une cuisine partagée et collaborer avec d'autres membres. Les modifications apportées à l'inventaire seront visibles instantanément chez tous les utilisateurs connectés sans recharger la page.

---

## Sprint 3 — Version finale : Concurrence et déploiement

**Durée :** 3 semaines

### Objectif

Finaliser RichCook avec les fonctionnalités avancées, assurer la gestion des modifications simultanées et déployer l'application sur un serveur.

### Récits prévus

| Récit | Description | Points |
| :---: | ----------- | :----: |
| #12 | Rechercher des recettes selon les ingrédients disponibles | 8 |
| #14 | Planifier un repas | 5 |
| #16 | Voir les membres connectés | 5 |
| #17 | Gérer les modifications simultanées | 8 |
| #18 | Publier une photo d'un plat | 5 |
| #19 | Consulter les publications | 3 |

**Total : 34 points**

### Travail technique prévu

Le dernier sprint permettra de :

- compléter les fonctionnalités temps réel ;
- afficher la présence des membres connectés ;
- gérer correctement les écritures simultanées grâce aux transactions PostgreSQL ;
- éviter les incohérences dans l'inventaire (par exemple une quantité négative) ;
- effectuer le déploiement de l'application ;
- finaliser les tests automatisés.

### Incrément démontrable

À la fin du Sprint 3, RichCook sera accessible en ligne. Les utilisateurs pourront gérer des cuisines personnelles ou partagées, rechercher des recettes, planifier des repas, publier des photos de leurs plats et collaborer sur un inventaire partagé, même lorsque plusieurs personnes modifient les mêmes données en même temps.

---

# Capacité de l'équipe

## Sprint 1
- **Calcul des heures disponibles :**
La pondération du cours est de **3 heures de théorie + 3 heures de laboratoire + 3 heures de travail personnel**, soit **9 heures par semaine par personne**.

Pour notre équipe de **4 personnes**, cela représente:

- 9 h × 4 = **36 heures par semaine**
- 36 h × 3 semaines = **108 heures-personnes**

En prévoyant une marge d'environ **20 %** pour les réunions, les imprévus et les corrections, la capacité réelle est estimée à **85 heures-personnes**.

Le Sprint 1 est planifié pour **24 points de récit**.

---

# Répartition prévue

| Sprint | Livrable | Points |
| :-----: | -------- | :----: |
| Sprint 1 | Version Alpha : Socle de l'application et gestion des cuisines| 24 |
| Sprint 2 | Version Bêta : Authentification, rôles et temps réel| 29 |
| Sprint 3 | Version finale : Concurrence et déploiement| 34 |

**Total : 87 points**

---

# Ordre d'abandon

Si l'équipe fait face à un retard sur le calendrier, les fonctionnalités suivantes seront coupées dans cet ordre prioritaire :

1. Publier une photo d'un plat (#18)
2. Consulter les publications (#19)
3. Planifier un repas (#14)
4. Certaines options avancées de la recherche de recettes (#12)

Les fonctionnalités suivantes restent prioritaires car elles constituent la fonctionnalité clé de RichCook.

- gestion des cuisines ;
- gestion des ingrédients ;
- authentification ;
- rôles et permissions ;
- collaboration en temps réel ;
- gestion de la concurrence ;
- base de données PostgreSQL ;
- Docker ;
- tests automatisés ;
- intégration continue ;
- déploiement final.
