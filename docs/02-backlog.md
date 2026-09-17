# Backlog — RichCook

## 1. Epics

### 1. Utilisateurs et authentification

- Création de compte
- Connexion
- Gestion des rôles et permissions

### 2. Cuisines

- Cuisine personnelle
- Création de cuisines partagées
- Invitation et gestion des membres

### 3. Inventaire et ingrédients

- Ajouter un ingrédient
- Modifier un ingrédient
- Supprimer un ingrédient
- Gérer les quantités

### 4. Recettes et planification

- Trouver des recettes selon les ingrédients disponibles
- Consulter une recette
- Planifier des repas

### 5. Collaboration en temps réel

- Voir les modifications de l'inventaire sans actualiser la page
- Voir quels membres sont présents ou en ligne
- Gérer correctement les modifications simultanées

### 6. Partage social

- Publier une photo d'un plat préparé
- Voir les publications liées aux cuisines


# 2. User Stories

## Epic 1 — Utilisateurs et authentification

### US-01 — Créer un compte

En tant que nouvel utilisateur, je veux créer un compte afin de pouvoir
utiliser RichCook et accéder à mes cuisines.

### US-02 — Se connecter

En tant qu'utilisateur, je veux me connecter à mon compte afin d'accéder
à mes cuisines et à mes données.

### US-03 — Gérer les permissions d'une cuisine

En tant que propriétaire d'une cuisine, je veux que les membres aient
des permissions différentes des miennes afin de contrôler qui peut
administrer la cuisine.


## Epic 2 — Cuisines

### US-04 — Créer une cuisine personnelle

En tant qu'utilisateur, je veux avoir une cuisine personnelle afin de
gérer mes propres ingrédients.

### US-05 — Créer une cuisine partagée

En tant qu'utilisateur, je veux créer une cuisine partagée afin de gérer
des ingrédients avec d'autres personnes.

### US-06 — Rejoindre une cuisine

En tant qu'utilisateur, je veux rejoindre une cuisine partagée à laquelle
je suis invité afin de collaborer avec ses membres.

### US-07 — Gérer les membres d'une cuisine

En tant que propriétaire d'une cuisine, je veux gérer les membres de ma
cuisine afin de contrôler les personnes qui peuvent y participer.


## Epic 3 — Inventaire et ingrédients

### US-08 — Ajouter un ingrédient

En tant que membre d'une cuisine, je veux ajouter un ingrédient à
l'inventaire afin d'indiquer les aliments disponibles.

### US-09 — Modifier un ingrédient

En tant que membre d'une cuisine, je veux modifier les informations d'un
ingrédient afin de maintenir l'inventaire à jour.

### US-10 — Supprimer un ingrédient

En tant que membre d'une cuisine, je veux supprimer un ingrédient afin de
retirer de l'inventaire un aliment qui n'est plus disponible.

### US-11 — Gérer les quantités

En tant que membre d'une cuisine, je veux modifier la quantité disponible
d'un ingrédient afin que l'inventaire représente ce qui est réellement
disponible dans la cuisine.


## Epic 4 — Recettes et planification

### US-12 — Rechercher des recettes selon les ingrédients disponibles

En tant qu'utilisateur, je veux trouver des recettes réalisables avec les
ingrédients disponibles dans ma cuisine afin de mieux utiliser ce que je
possède.

### US-13 — Consulter une recette

En tant qu'utilisateur, je veux consulter les détails d'une recette afin
de connaître les ingrédients nécessaires et les étapes de préparation.

### US-14 — Planifier un repas

En tant qu'utilisateur, je veux ajouter une recette à mon planning de
repas afin d'organiser les repas que je souhaite préparer.


## Epic 5 — Collaboration en temps réel

### US-15 — Voir les modifications de l'inventaire en temps réel

En tant que membre d'une cuisine partagée, je veux voir les modifications
apportées à l'inventaire par les autres membres sans recharger la page
afin de toujours voir les informations à jour.

### US-16 — Voir la présence des membres

En tant que membre d'une cuisine partagée, je veux voir quels membres sont
actuellement en ligne afin de savoir qui est présent dans la cuisine
virtuelle.

### US-17 — Gérer les modifications simultanées

En tant que membre d'une cuisine partagée, je veux que les modifications
simultanées d'un même ingrédient soient traitées correctement afin que
les quantités de l'inventaire restent cohérentes.


## Epic 6 — Partage social

### US-18 — Publier une photo d'un plat

En tant qu'utilisateur, je veux publier une photo ou vidéo d'un plat que j'ai
préparé afin de partager mon expérience culinaire avec les autres membres.

### US-19 — Voir les publications

En tant qu'utilisateur, je veux consulter les photos ou vidéos des plats publiées
afin de voir ce que les autres membres ont préparé.


# 3. Priorités, estimations et sprints

Nous utilisons la méthode **MoSCoW** pour définir les priorités :

- **Must** : fonctionnalité indispensable au fonctionnement de RichCook.
- **Should** : fonctionnalité importante, mais qui peut être réalisée après
  les fonctions essentielles.
- **Could** : fonctionnalité intéressante si le temps le permet.
- **Won't** : fonctionnalité qui ne sera pas développée dans la version actuelle.

Pour les estimations, nous utilisons des **Story Points** avec les valeurs
1, 2, 3, 5 et 8.

- **1 point** : très petite tâche.
- **2 points** : petite tâche.
- **3 points** : tâche de difficulté moyenne.
- **5 points** : tâche plus complexe.
- **8 points** : tâche complexe avec plusieurs éléments à développer ou à tester.

| ID | User Story | Priorité | Points | Sprint |
|---|---|---|---:|---|
| US-01 | Créer un compte | Must | 3 | Sprint 2 |
| US-02 | Se connecter | Must | 3 | Sprint 2 |
| US-03 | Gérer les permissions d'une cuisine | Must | 5 | Sprint 2 |
| US-04 | Créer une cuisine personnelle | Must | 3 | Sprint 1 |
| US-05 | Créer une cuisine partagée | Must | 5 | Sprint 1 |
| US-06 | Rejoindre une cuisine avec code | Must | 5 | Sprint 2 |
| US-07 | Gérer les membres d'une cuisine pour admin | Must | 5 | Sprint 2 |
| US-08 | Ajouter un ingrédient | Must | 3 | Sprint 1 |
| US-09 | Modifier un ingrédient | Must | 3 | Sprint 1 |
| US-10 | Supprimer un ingrédient | Must | 2 | Sprint 1 |
| US-11 | Gérer les quantités | Must | 3 | Sprint 1 |
| US-12 | Rechercher des recettes selon les ingrédients disponibles | Must | 8 | Sprint 3 |
| US-13 | Consulter une recette | Must | 3 | Sprint 1 |
| US-14 | Planifier un repas | Should | 5 | Sprint 3 |
| US-15 | Voir les modifications de l'inventaire en temps réel | Must | 8 | Sprint 2 |
| US-16 | Voir la présence des membres | Should | 5 | Sprint 3 |
| US-17 | Gérer les modifications simultanées | Must | 8 | Sprint 3 |
| US-18 | Publier une photo ou video d'un plat | Could | 5 | Sprint 3 |
| US-19 | Voir les publications de photos ou viéos | Could | 3 | Sprint 3 |

Les estimations représentent la difficulté relative des fonctionnalités et
non un nombre d'heures de travail.

Elles pourront être ajustées par l'équipe pendant le développement si une
fonctionnalité s'avère plus simple ou plus complexe que prévu.


# 4. Ordre des fonctionnalités Must

Les fonctionnalités essentielles sont réalisées dans l'ordre suivant :

1. US-04 — Créer une cuisine personnelle
2. US-05 — Créer une cuisine partagée
3. US-08 — Ajouter un ingrédient
4. US-09 — Modifier un ingrédient
5. US-10 — Supprimer un ingrédient
6. US-11 — Gérer les quantités
7. US-13 — Consulter une recette
8. US-01 — Créer un compte
9. US-02 — Se connecter
10. US-03 — Gérer les permissions
11. US-06 — Rejoindre une cuisine
12. US-07 — Gérer les membres
13. US-15 — Inventaire en temps réel
14. US-12 — Rechercher des recettes
15. US-17 — Gérer les modifications simultanées


# 5. Critères d'acceptation — Sprint 1

## US-04 — Créer une cuisine personnelle

- L'utilisateur peut créer une cuisine personnelle.
- La cuisine possède un nom.
- La cuisine est enregistrée dans PostgreSQL.
- La cuisine créée peut être consultée dans l'application.


## US-05 — Créer une cuisine partagée

- L'utilisateur peut créer une nouvelle cuisine partagée.
- La cuisine possède un nom.
- Le créateur est associé à la cuisine.
- La cuisine est enregistrée dans PostgreSQL.
- La cuisine peut être consultée après sa création.


## US-08 — Ajouter un ingrédient

- Un ingrédient peut être ajouté à une cuisine.
- L'utilisateur peut indiquer le nom de l'ingrédient.
- L'utilisateur peut indiquer une quantité.
- L'ingrédient est enregistré dans PostgreSQL.
- L'ingrédient apparaît dans l'inventaire après son ajout.


## US-09 — Modifier un ingrédient

- L'utilisateur peut sélectionner un ingrédient existant.
- L'utilisateur peut modifier ses informations.
- Les nouvelles informations sont enregistrées dans PostgreSQL.
- Les nouvelles informations apparaissent dans l'inventaire.


## US-10 — Supprimer un ingrédient

- L'utilisateur peut supprimer un ingrédient existant.
- L'ingrédient est supprimé de PostgreSQL.
- L'ingrédient n'apparaît plus dans l'inventaire.


## US-11 — Gérer les quantités

- Une quantité est associée à un ingrédient.
- L'utilisateur peut modifier cette quantité.
- La nouvelle quantité est enregistrée dans PostgreSQL.
- Une quantité invalide ne doit pas être acceptée.


## US-13 — Consulter une recette

- L'utilisateur peut sélectionner une recette.
- Le nom de la recette est affiché.
- Les ingrédients nécessaires sont affichés.
- Les étapes de préparation sont affichées.


# 6. Objectif du Sprint 1

L'objectif du Sprint 1 est de produire une première version Alpha de
RichCook avec une architecture fonctionnelle.

La version doit notamment permettre de :

- démarrer l'application avec Docker ;
- utiliser PostgreSQL ;
- afficher l'application avec le cadriciel full stack choisi ;
- créer et consulter une cuisine ;
- gérer les ingrédients d'une cuisine ;
- consulter une recette ;
- exécuter des tests automatisés ;
- exécuter les tests automatiquement avec GitHub Actions.

L'authentification complète, les rôles et les fonctionnalités temps réel
seront développés dans les sprints suivants.

## 6. Source des recettes

Pour fournir une base initiale de recettes à RichCook, nous utiliserons le
**1K Recipe Dataset** créé par Aleksandar Aleksandrov.

**Source :**
https://github.com/aleksandar-aleksandrov/recipes-dataset

Le dataset contient **1 024 recettes**. Chaque recette contient notamment :

- un titre;
- des catégories;
- le nombre de portions;
- les ingrédients;
- une description de la recette.

Les données sont disponibles dans des formats exploitables comme **JSON et CSV**.

Dans RichCook, ce dataset servira de source initiale pour alimenter notre
base de données PostgreSQL. L'application ne dépendra donc pas directement
du fichier pendant son utilisation : les recettes nécessaires seront
importées et stockées dans notre propre base de données.

Cela permettra ensuite à RichCook de comparer les ingrédients disponibles
dans l'inventaire d'une cuisine avec les ingrédients nécessaires aux
recettes afin de proposer des recettes pertinentes aux utilisateurs.