# Conception — RichCook

## 1. Modèle de données (un diagrame) IMANE

RichCook utilisera une base de données PostgreSQL pour conserver les
informations de l'application.

### Utilisateur

Représente une personne qui utilise RichCook.

Principales données :
- identifiant
- nom
- courriel

### Cuisine

Représente une cuisine personnelle ou partagée.

Principales données :
- identifiant
- nom
- type de cuisine (personnelle ou partagée)
- propriétaire

### MembreCuisine

Représente l'appartenance d'un utilisateur à une cuisine et permet
d'associer un rôle à cet utilisateur dans cette cuisine.

Principales données :
- utilisateur
- cuisine
- rôle (propriétaire ou membre)

### Ingrédient

Représente un ingrédient disponible dans l'inventaire d'une cuisine.

Principales données :
- identifiant
- nom
- quantité
- unité
- cuisine

### Recette

Représente une recette pouvant être consultée dans RichCook.

Principales données :
- identifiant
- nom
- description
- étapes de préparation

### RepasPlanifié

Représente une recette planifiée pour un repas.

Principales données :
- identifiant
- date
- recette
- cuisine

### Publication

Représente une publication sociale contenant une photo d'un plat préparé.

Principales données :
- identifiant
- photo
- vidéo
- description
- auteur
- cuisine
- date de publication

## 2. Relations entre les données

Les principales relations de RichCook sont les suivantes :

- Un utilisateur peut appartenir à plusieurs cuisines.
- Une cuisine peut contenir plusieurs utilisateurs.
- `MembreCuisine` permet de relier un utilisateur à une cuisine et de
  déterminer son rôle dans cette cuisine.
- Une cuisine possède plusieurs ingrédients dans son inventaire.
- Un ingrédient appartient à une cuisine.
- Une cuisine peut avoir plusieurs repas planifiés.
- Un repas planifié est associé à une recette.
- Un utilisateur peut créer plusieurs publications.
- Une publication est associée à une cuisine.

### Représentation simplifiée

Utilisateur
    |
    | 1..*
    v
MembreCuisine
    |
    | *..1
    v
Cuisine
    |
    +------> Ingrédient
    |
    +------> RepasPlanifié ------> Recette
    |
    +------> Publication


## 3. Routes principales

Les routes suivantes représentent les principales opérations prévues
dans RichCook.

### Utilisateurs

| Méthode | Route | Utilité |
|---|---|---|
| POST | `/utilisateurs` | Créer un utilisateur |
| GET | `/utilisateurs/:id` | Consulter un utilisateur |

### Cuisines

| Méthode | Route | Utilité |
|---|---|---|
| GET | `/cuisines` | Afficher les cuisines de l'utilisateur |
| POST | `/cuisines` | Créer une cuisine |
| GET | `/cuisines/:id` | Consulter une cuisine |
| PUT | `/cuisines/:id` | Modifier une cuisine |
| DELETE | `/cuisines/:id` | Supprimer une cuisine |

### Membres d'une cuisine

| Méthode | Route | Utilité |
|---|---|---|
| GET | `/cuisines/:id/membres` | Afficher les membres d'une cuisine |
| POST | `/cuisines/:id/membres` | Ajouter ou inviter un membre |
| DELETE | `/cuisines/:id/membres/:userId` | Retirer un membre |

### Inventaire

| Méthode | Route | Utilité |
|---|---|---|
| GET | `/cuisines/:id/ingredients` | Afficher l'inventaire |
| POST | `/cuisines/:id/ingredients` | Ajouter un ingrédient |
| PUT | `/cuisines/:id/ingredients/:ingredientId` | Modifier un ingrédient |
| DELETE | `/cuisines/:id/ingredients/:ingredientId` | Supprimer un ingrédient |

### Recettes

| Méthode | Route | Utilité |
|---|---|---|
| GET | `/recettes` | Rechercher ou afficher des recettes |
| GET | `/recettes/:id` | Consulter une recette |

### Planification des repas

| Méthode | Route | Utilité |
|---|---|---|
| GET | `/cuisines/:id/repas` | Consulter les repas planifiés |
| POST | `/cuisines/:id/repas` | Planifier un repas |
| DELETE | `/cuisines/:id/repas/:repasId` | Retirer un repas planifié |

### Publications

| Méthode | Route | Utilité |
|---|---|---|
| GET | `/cuisines/:id/publications` | Voir les publications |
| POST | `/cuisines/:id/publications` | Publier une photo ou vidéo d'un plat |



## 4. Événements temps réel

RichCook utilisera Socket.IO pour permettre aux membres d'une cuisine
partagée de recevoir certaines modifications en temps réel sans avoir
à actualiser la page.

### Événements prévus

| Événement | Déclenchement | Résultat |
|---|---|---|
| `ingredient:added` | Un membre ajoute un ingrédient | Les autres membres voient le nouvel ingrédient |
| `ingredient:updated` | Un membre modifie un ingrédient ou sa quantité | L'inventaire des autres membres est mis à jour |
| `ingredient:deleted` | Un membre supprime un ingrédient | L'ingrédient disparaît chez les autres membres |
| `member:online` | Un membre se connecte à une cuisine | Les autres membres voient qu'il est en ligne |
| `member:offline` | Un membre quitte ou se déconnecte | Son statut est mis à jour |

### Fonctionnement simplifié

Lorsqu'un utilisateur ouvre une cuisine partagée, il rejoint un espace
temps réel associé à cette cuisine.

Par exemple, si deux utilisateurs consultent la même cuisine et que
l'un d'eux modifie la quantité de lait :

1. Le serveur reçoit la modification.
2. PostgreSQL enregistre la nouvelle quantité.
3. Le serveur envoie l'événement `ingredient:updated`.
4. Socket.IO transmet l'événement aux autres membres de cette cuisine.
5. Leur interface affiche la nouvelle quantité sans recharger la page.

Les événements d'une cuisine seront envoyés uniquement aux utilisateurs
qui participent à cette cuisine.

## 5. Maquettes principales

Les maquettes permettront de représenter les principaux écrans de
RichCook avant leur développement.

### Maquette 1 — Accueil / Mes cuisines

Cet écran permet à l'utilisateur de voir ses cuisines.

Éléments principaux :
- cuisine personnelle ;
- cuisines partagées ;
- bouton pour créer une nouvelle cuisine ;
- possibilité d'ouvrir une cuisine.

### Maquette 2 — Inventaire d'une cuisine

Cet écran permet de consulter et gérer les ingrédients disponibles.

Éléments principaux :
- nom de la cuisine ;
- liste des ingrédients ;
- quantité et unité de chaque ingrédient ;
- bouton pour ajouter un ingrédient ;
- options pour modifier ou supprimer un ingrédient.

### Maquette 3 — Cuisine partagée en temps réel

Cet écran représente la fonctionnalité collaborative principale de
RichCook.

Éléments principaux :
- inventaire partagé ;
- membres de la cuisine ;
- indication des membres actuellement en ligne ;
- modifications de l'inventaire visibles sans actualiser la page.

### Maquette 4 — Recettes

Cet écran permet de rechercher des recettes selon les ingrédients
disponibles.

Éléments principaux :
- liste des recettes proposées ;
- recherche ;
- ingrédients nécessaires ;
- possibilité de consulter les détails d'une recette.

### Maquette 5 — Partage des plats

Cet écran représente la partie sociale de RichCook.

Éléments principaux :
- photos des plats préparés ;
- nom de l'utilisateur ayant publié la photo ;
- description de la publication ;
- bouton pour publier une nouvelle photo.

## 6. Décisions techniques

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
