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
    CUISINE ||--o{ REPAS_PLANIFIE : "planifie"
    RECETTE ||--o{ REPAS_PLANIFIE : "sert a"
    UTILISATEUR ||--o{ PUBLICATION : "publie"
    CUISINE ||--o{ PUBLICATION : "affiche"

    UTILISATEUR {
        serial id PK
        varchar nom "NOT NULL"
        varchar courriel "UNIQUE NOT NULL"
        varchar mot_de_passe_hash "NOT NULL"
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

### Fonctionnalités prévues pour les prochains sprints

- **Cuisines partagées** — rejoindre une cuisine, membres et permissions (US-03, US-05 à US-07)
- **Recettes** — consultation et recherche selon l'inventaire (US-12, US-13)
- **Temps réel** — synchronisation de l'inventaire et présence (US-15, US-16)
- **Concurrence** — gestion des modifications simultanées (US-17)
- **Planification** — planification des repas (US-14)
- **Partage social** — publications de plats (US-18, US-19)

### Événements temps réel (émis / reçus)

Pas du sprint 1. Prévoir pour US-15 / US-16 :

| Événement | Émis par | Reçu par | Effet |
|---|---|---|---|
| `ingredient:added` | serveur, après un POST inventaire | clients de la cuisine | la ligne apparaît |
| `ingredient:updated` | serveur, après un PUT quantité | idem | la quantité change sans F5 |
| `ingredient:deleted` | serveur, après un DELETE | idem | la ligne disparaît |
| `member:online` | serveur, à la connexion socket | idem | pastille verte |
| `member:offline` | serveur, à la déconnexion | idem | pastille grise |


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

Exigence 5. Inventaire sans F5 ; pastilles en ligne ; **Gérer les membres** visible seulement au propriétaire (US-03, déjà vrai au sprint 1). Pas un chat.

### Maquette 4 — Recettes (sprint 2)

![Maquette 4 — recettes](maquettes/04-recettes.png)

US-12 / US-13. Recette inconnue → « Cette recette n’existe pas ».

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

### Décision 3 — Application full stack avec React

RichCook utilisera Node.js avec React et React Router en mode framework
afin de construire une application web full stack pouvant utiliser
le rendu serveur et le rendu côté client.

Cette architecture permettra de regrouper les différentes parties
de l'application tout en respectant les exigences techniques du projet.

Docker et Docker Compose seront utilisés pour faciliter le démarrage
de l'application et de PostgreSQL dans un environnement uniforme.

### Décision 4 — Architecture utilisée pour la Version Alpha

Pendant le Sprint 1, l'équipe a retenu une séparation entre le client
et le serveur.

Le client utilise React avec Vite pour l'interface et le serveur utilise
Node.js avec Express pour exposer les routes de l'API.

Ce choix a été conservé pour la Version Alpha parce que cette structure
était déjà amorcée dans le projet et permettait à l'équipe d'avancer
plus simplement sur les récits du Sprint 1.

Cette décision représente un changement par rapport à la conception
initiale qui prévoyait React Router en mode framework.
