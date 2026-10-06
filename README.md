# RichCook

RichCook est une application web collaborative permettant de gérer les ingrédients disponibles dans des cuisines personnelles ou partagées et de trouver des recettes selon les ingrédients disponibles.

## Objectif

L'objectif de RichCook est d'aider les utilisateurs à mieux utiliser les aliments qu'ils possèdent, à réduire le gaspillage alimentaire et à faciliter la cuisine collaborative.

## État du projet

Le projet est actuellement à la **Version Alpha — Sprint 1**.

Cette première version se concentre principalement sur :

- la création d'un compte ;
- la connexion d'un utilisateur ;
- la création d'une cuisine personnelle ;
- l'ajout, la modification et la suppression d'ingrédients ;
- la gestion des quantités de l'inventaire.

## Technologies utilisées

- Node.js
- Express
- React
- React Router
- PostgreSQL
- Docker
- Socket.IO
- GitHub Actions

## Démarrage de l'application

Pour démarrer RichCook, il faut avoir **Docker Desktop** installé et démarré.

À la racine du projet, exécuter :

```bash
docker compose up --build# RichCook

RichCook est une application web collaborative permettant de gérer les ingrédients disponibles dans des cuisines personnelles ou partagées et de trouver des recettes selon les ingrédients disponibles.

## Objectif

L'objectif de RichCook est d'aider les utilisateurs à mieux utiliser les aliments qu'ils possèdent, à réduire le gaspillage alimentaire et à faciliter la cuisine collaborative.

## État du projet

Le projet est actuellement à la **Version Alpha — Sprint 1**.

Cette première version se concentre principalement sur :

- la création d'un compte ;
- la connexion d'un utilisateur ;
- la création d'une cuisine personnelle ;
- l'ajout, la modification et la suppression d'ingrédients ;
- la gestion des quantités de l'inventaire.

## Technologies utilisées

- Node.js
- React
- React Router
- PostgreSQL
- Docker
- Socket.IO
- GitHub Actions

## Démarrage de l'application

Pour démarrer RichCook, il faut avoir **Docker Desktop** installé et démarré.

À la racine du projet, exécuter :

```bash
docker compose up --build
```

Docker démarre automatiquement :

- le client React;
- le serveur Node.js / Express;
- la base de données PostgreSQL.

Une fois les services démarrés, ouvrir l'application à l'adresse :

http://localhost:5173

L'API fonctionne sur le port `3001`.

## Base de données

La base de données PostgreSQL est créée automatiquement lors du premier démarrage avec Docker.

Le fichier utilisé pour créer les tables est :

```text
Server/database/schema.sql
```

Les données enregistrées dans PostgreSQL sont conservées grâce à un volume Docker.

Cela permet de conserver les cuisines et les ingrédients même après l'arrêt et le redémarrage de l'application.

## Fonctionnalités du Sprint 1

Le Sprint 1 comprend notamment :

- création d'un compte;
- connexion;
- création d'une cuisine personnelle;
- ajout d'un ingrédient dans une cuisine;
- modification d'une quantité;
- suppression d'un ingrédient;
- gestion des quantités.

## Arrêter l'application

Dans le terminal où Docker fonctionne :

```text
Ctrl + C
```

Les données PostgreSQL restent enregistrées après l'arrêt.

Pour redémarrer l'application :

```bash
docker compose up
```

## Structure du projet

- `Client/` : interface de l'application
- `Server/` : partie serveur
- `database/` : base de données et scripts PostgreSQL
- `docs/` : documentation du projet
- `tests/` : tests automatisés
- `.github/workflows/` : automatisation des tests avec GitHub Actions

## Documentation

- [Vision et portée](docs/01-vision.md)
- [Backlog](docs/02-backlog.md)
- [Conception technique](docs/03-conception.md)
- [Plan des sprints](docs/04-sprints.md)
- [Organisation de l'équipe](docs/05-equipe.md)
- [Risques](docs/06-risques.md)
- [Journal de bord](docs/journal.md)
- [Rétrospective du Sprint 1](docs/retrospectives/sprint-1.md)
- [Maquettes](docs/maquettes/)
