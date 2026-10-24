# Conception — RichCook

## 1. Modèle de données

RichCook utilisera une base de données PostgreSQL pour conserver les
informations de l'application.

```mermaid
erDiagram
    UTILISATEUR ||--o{ MEMBRE_CUISINE : "a le role"
    CUISINE ||--o{ MEMBRE_CUISINE : "regroupe"
    UTILISATEUR ||--o{ CUISINE : "possede"
    CUISINE ||--o{ INGREDIENT : "inventaire"
    RECETTE ||--o{ RECETTE_INGREDIENT : "demande"
    INGREDIENT ||--o{ RECETTE_INGREDIENT : "associe"
    CUISINE ||--o{ REPAS_PLANIFIE : "planifie"
    RECETTE ||--o{ REPAS_PLANIFIE : "sert a"
    UTILISATEUR ||--o{ PUBLICATION : "publie"
    CUISINE ||--o{ PUBLICATION : "affiche"

   UTILISATEUR {
    serial id PK
    varchar nom "NOT NULL"
    varchar courriel "UNIQUE, nullable pour GitHub"
    varchar mot_de_passe_hash "nullable pour GitHub"
    varchar github_id "UNIQUE, nullable"
}

    CUISINE {
        serial id PK
        varchar nom "NOT NULL"
        varchar type "personnelle | partagee"
        varchar code_invitation "UNIQUE, partagee seulement"
    }

    MEMBRE_CUISINE {
        int utilisateur_id PK_FK
        int cuisine_id PK_FK
        varchar role "proprietaire | membre"
    }

    INGREDIENT
    RECETTE
    RECETTE_INGREDIENT
    REPAS_PLANIFIE
    PUBLICATION

   
```

**Sprint 1 — Version Alpha**

| Entité | Clés / types / contraintes |
|---|---|
| Utilisateur | `id` PK ; `nom` obligatoire ; `courriel` unique ; mot de passe protégé |
| Cuisine | `id` PK ; `nom` obligatoire ; cuisine associée à son utilisateur |
| Ingredient | `id` PK ; `cuisine_id` ; `nom` obligatoire ; `quantite` ; `unite` ; `date_expiration` |

Pour le Sprint 1, le modèle se concentre sur les utilisateurs, les cuisines
personnelles et leur inventaire.

Les entités liées aux cuisines partagées, aux recettes, au temps réel,
à la planification et aux publications sont prévues pour les prochains sprints.

### Sprint 1 — pages

| Page | Rôle | Récit |
|---|---|---|
| Inscription | Créer un compte | US-01 |
| Connexion | Se connecter | US-02 |
| Mes cuisines | Afficher les cuisines de l'utilisateur | US-04 |
| Nouvelle cuisine | Créer une cuisine personnelle | US-04 |
| Fiche cuisine | Consulter une cuisine | US-04 |
| Inventaire | Consulter et gérer les ingrédients | US-08 à US-11 |


### Sprint 1 — API

| Méthode | Point d’accès | Rôle |
|---|---|---|
| POST | `/api/inscription` | Créer un compte (US-01) |
| POST | `/api/connexion` | Ouvrir une session (US-02) |
| POST | `/api/deconnexion` | Fermer la session |
| GET | `/api/cuisines` | Lister les cuisines |
| POST | `/api/cuisines` | Créer une cuisine (US-04) |
| GET | `/api/cuisines/:id/ingredients` | Afficher les ingrédients d’une cuisine |
| POST | `/api/cuisines/:id/ingredients` | Ajouter un ingrédient (US-08) |
| PATCH | `/api/cuisines/:cuisineId/ingredients/:ingredientId/quantite` | Modifier la quantité d’un ingrédient (US-11) |
| POST | `/api/cuisines/:cuisineId/ingredients/:ingredientId/priorite` | Vérifier la priorité entre deux demandes sur un ingrédient |

## 2. Pages et API — Sprint 2

### Pages prévues

| Page | Rôle | Récit |
|---|---|---|
| Connexion GitHub | Se connecter avec un compte GitHub | Exigence bêta |
| Nouvelle cuisine partagée | Créer une cuisine partagée | US-05 |
| Rejoindre une cuisine | Entrer un code d'invitation | US-06 |
| Membres d'une cuisine | Consulter et gérer les membres | US-07 |
| Inventaire partagé | Voir les modifications sans recharger | US-15 |
| Recettes | Consulter les informations d'une recette | US-13 |

### API prévues

| Méthode | Point d'accès | Rôle |
|---|---|---|
| GET | `/api/auth/github` | Démarrer la connexion GitHub |
| GET | `/api/auth/github/callback` | Recevoir la réponse de GitHub |
| POST | `/api/cuisines` | Créer une cuisine partagée |
| POST | `/api/cuisines/rejoindre` | Rejoindre une cuisine |
| GET | `/api/cuisines/:id/membres` | Consulter les membres |
| DELETE | `/api/cuisines/:id/membres/:uid` | Retirer un membre, si autorisé |

Les routes GitHub présentées ici sont des propositions à confirmer avec l'implémentation de l'équipe.

Les routes existantes seront réutilisées lorsque possible. Les permissions seront contrôlées côté serveur.

### Temps réel — Socket.IO

Pour le Sprint 2, l'objectif est de synchroniser au moins une modification de l'inventaire entre deux utilisateurs.

Lorsqu'un utilisateur modifie un ingrédient :

1. Le serveur vérifie que l'utilisateur possède les permissions nécessaires.
2. La modification est enregistrée dans PostgreSQL.
3. Le serveur transmet un événement Socket.IO aux membres concernés.
4. Les autres navigateurs mettent à jour leur affichage sans rechargement.

Les événements seront envoyés uniquement aux utilisateurs autorisés à accéder à la cuisine.

La présence en ligne et la gestion avancée des modifications simultanées sont prévues pour le Sprint 3.

### Fonctionnalités prévues — Sprints 2 et 3

**Sprint 2 — Version Bêta**
- Cuisines partagées, adhésion et gestion des membres (US-05 à US-07).
- Permissions des utilisateurs (US-03).
- Consultation des recettes (US-13).
- Première synchronisation de l'inventaire en temps réel (US-15).
- Connexion GitHub OAuth 2.

**Sprint 3 — Version finale**
- Recherche de recettes selon les ingrédients (US-12).
- Planification des repas (US-14).
- Présence des membres en ligne (US-16).
- Gestion des modifications simultanées (US-17).
- Publications et partage de plats (US-18 et US-19), selon le temps disponible.
### Événements temps réel (émis / reçus)

Les événements liés aux ingrédients sont prévus pour le Sprint 2 (US-15). Les événements de présence sont prévus pour le Sprint 3 (US-16).

| Événement | Émis par | Reçu par | Effet |
|---|---|---|---|
| `ingredient:added` | serveur, après un POST inventaire | clients de la cuisine | la ligne apparaît |
| `ingredient:updated` |serveur, après une modification de quantité enregistrée en base | idem | la quantité change sans F5 |
| `ingredient:deleted` | serveur, après un DELETE | idem | la ligne disparaît |
| `member:online` | serveur, à la connexion socket | idem | pastille verte |
| `member:offline` | serveur, à la déconnexion | idem | pastille grise |

### Sprint 2 — Utilisateurs, cuisines partagées et rôles

Le Sprint 2 ajoute la collaboration entre plusieurs utilisateurs dans une même cuisine.

Chaque cuisine partagée possède un propriétaire et peut accueillir plusieurs membres.

Les rôles prévus sont :

- **Propriétaire :** crée la cuisine et peut gérer ses membres.
- **Membre :** rejoint une cuisine avec un code d'invitation et peut participer à la gestion de son inventaire selon les permissions définies.

Les permissions seront vérifiées par le serveur Express. Le fait de cacher un bouton dans l'interface ne suffit pas à empêcher une action interdite.

La table `MEMBRE_CUISINE` permettra d'associer un utilisateur à une cuisine et de conserver son rôle.

### Authentification GitHub

Le Sprint 2 ajoute la connexion avec GitHub OAuth 2.

Lorsqu'un utilisateur se connecte pour la première fois avec GitHub, RichCook doit pouvoir créer automatiquement son compte et lui attribuer le rôle par défaut prévu par l'équipe.

Les comptes locaux avec mot de passe resteront disponibles pour les démonstrations des autres rôles.

Le modèle de données devra donc permettre de distinguer un compte local d'un compte GitHub. Un compte GitHub n'a pas nécessairement de mot de passe local.

**À confirmer pendant le développement :** les champs définitifs de la table utilisateur, le rôle par défaut et la manière de conserver la session.


## 3. Maquettes

Quatre à cinq écrans clés, dans [`maquettes/`](maquettes/). L’écran temps réel reste obligatoire (maquette 3), même s’il n’est pas du sprint 1.

### Maquette 1 — Accueil / Mes cuisines (sprint 1)

![Maquette 1 — liste des cuisines](maquettes/01-accueil-mes-cuisines.png)

Après connexion. Cuisine personnelle + partagées, bouton créer, badge Propriétaire / Membre. Nom vide → « Le nom de la cuisine est obligatoire ». Seul le propriétaire verra plus tard « Gérer les membres ». Pages inscription / connexion / membres : formulaires simples, pas de maquette dédiée.

### Maquette 2 — Inventaire (sprint 1)

![Maquette 2 — inventaire](maquettes/02-inventaire-cuisine.png)

Cette interface correspond aux récits US-08 à US-11 du Sprint 1.
Elle permet d'ajouter, modifier et supprimer des ingrédients ainsi que
de gérer leurs quantités.

### Maquette 3 — Cuisine partagée en temps réel (obligatoire, sprint 2–3)

![Maquette 3 — inventaire collaboratif en direct](maquettes/03-cuisine-partagee-temps-reel.png)

L'inventaire partagé sera synchronisé sans recharger la page pendant le Sprint 2.

Le bouton « Gérer les membres » sera visible uniquement pour le propriétaire de la cuisine.

Les indicateurs de présence en ligne seront ajoutés au Sprint 3.

Cette page représente un inventaire collaboratif, pas un système de discussion.

### Maquette 4 — Recettes (sprint 2)

![Maquette 4 — recettes](maquettes/04-recettes.png)

US-13 au Sprint 2 : consulter une recette. US-12 au Sprint 3 : rechercher des recettes selon les ingrédients disponibles.

### Maquette 5 — Partage des plats (`could`)

![Maquette 5 — fil des plats](maquettes/05-partage-plats.png)


## 4. Décisions techniques

### Décision 1 — PostgreSQL pour la base de données

RichCook utilisera PostgreSQL comme base de données relationnelle.

Ce choix permet de stocker de manière structurée les utilisateurs,
les cuisines, les membres, les ingrédients, les recettes et les
publications.

PostgreSQL permet également d'utiliser des transactions afin de gérer
correctement les modifications simultanées de l'inventaire.

### Décision 2 — Socket.IO pour le temps réel

RichCook utilisera Socket.IO pour les communications en temps réel.

Cette technologie permettra notamment :
- de mettre à jour l'inventaire partagé sans recharger la page ;
- d'informer les autres membres lorsqu'un ingrédient est modifié ;
- d'afficher la présence des membres d'une cuisine.

Chaque cuisine partagée pourra utiliser un espace de communication
distinct afin que les événements soient transmis uniquement aux
membres concernés.

### Décision 3 — Architecture client et serveur

RichCook utilise une architecture séparée entre le client et le serveur.

Le client est développé avec React et Vite pour afficher l'interface.

Le serveur utilise Node.js avec Express pour gérer les routes API, les utilisateurs, les cuisines et les ingrédients.

PostgreSQL conserve les données de l'inventaire et des cuisines.

Docker Compose permet de démarrer les services dans un environnement commun.

Cette architecture a été retenue pendant le Sprint 1 et sert de base au Sprint 2. Elle remplace le choix initial de React Router en mode framework.

### Décision 4 — Changement par rapport à la conception initiale

Au départ, l'équipe prévoyait d'utiliser React Router en mode framework.

Pendant le Sprint 1, nous avons finalement conservé React avec Vite pour le client et Express pour le serveur, car cette structure était déjà commencée et plus simple à intégrer.

Ce choix a permis à l'équipe de développer la version Alpha tout en conservant Docker Compose et PostgreSQL.onception
initiale qui prévoyait React Router en mode framework.
### Décision 5 — Connexion avec GitHub OAuth 2

**Besoin :** permettre à un utilisateur de se connecter avec son compte GitHub, même s'il n'a jamais utilisé RichCook.

**Solution prévue :** utiliser OAuth 2 pour authentifier l'utilisateur auprès de GitHub.

Après la connexion, le serveur récupérera les informations nécessaires pour identifier l'utilisateur et créer son compte local s'il n'existe pas encore.

Le serveur conservera une session pour reconnaître l'utilisateur lors de ses prochaines requêtes.

Les identifiants et secrets OAuth seront placés dans le fichier `.env`, jamais directement dans le code source.

**À compléter :** bibliothèque utilisée, rôle par défaut, stockage des utilisateurs et gestion précise de la session.

### Décision 6 — Permissions côté serveur

**Besoin :** empêcher un utilisateur d'effectuer une action non autorisée dans une cuisine.

**Solution prévue :** vérifier le rôle de l'utilisateur dans les routes Express avant d'autoriser une opération.

Les rôles propriétaire et membre seront associés aux cuisines.

Les permissions seront également testées avec des requêtes directes à l'API.

### Décision 7 — Authentification des connexions Socket.IO

**Besoin :** éviter qu'un utilisateur puisse recevoir les événements d'une cuisine dont il n'est pas membre.

**Solution prévue :** vérifier la session de l'utilisateur lors de la connexion Socket.IO et contrôler son appartenance à une cuisine avant de lui permettre de rejoindre son espace de communication.

Chaque cuisine disposera de son propre espace Socket.IO.

**À compléter :** méthode exacte de partage de session entre Express et Socket.IO, selon l'implémentation retenue.

### Décision 8 — Deux méthodes de connexion

RichCook permettra aux utilisateurs de choisir entre deux méthodes d'authentification :

- **Courriel et mot de passe :** l'utilisateur peut créer un compte et se connecter avec ses identifiants.
- **GitHub OAuth 2 :** l'utilisateur peut se connecter avec son compte GitHub, sans créer de mot de passe RichCook.

Lors de la première connexion avec GitHub, le serveur créera automatiquement un compte RichCook et lui attribuera le rôle par défaut.

Les deux méthodes utiliseront le système de session de l'application.

L'authentification sera gérée côté serveur. Les mots de passe locaux seront conservés sous forme de hachages sécurisés.

L'équipe devra également prévoir la gestion des comptes existants afin d'éviter les doublons et les associations de comptes non autorisées.
