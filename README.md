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
- React
- React Router
- PostgreSQL
- Docker
- Socket.IO
- GitHub Actions

## Démarrage de l'application avec Docker

À partir de la racine du projet :

```bash
À COMPLÉTER — commande Docker utilisée par l'équipe
```

Une fois l'application démarrée, ouvrir :

```text
À COMPLÉTER — adresse de l'application
```

## Exécution des tests

Pour lancer les tests :

```bash
À COMPLÉTER — commande utilisée pour exécuter les tests
```

## Comptes de démonstration

Les comptes de démonstration sont chargés automatiquement au démarrage de l'application.

| Rôle | Courriel | Mot de passe |
|---|---|---|
| Utilisateur | À COMPLÉTER | À COMPLÉTER |

## Fonctionnalités simulées dans l'Alpha

Certaines fonctionnalités prévues pour les prochains sprints ne sont pas encore complètement implémentées dans la Version Alpha.

**À COMPLÉTER avec les éléments réellement simulés dans l'application.**

Les fonctionnalités de collaboration en temps réel, de recettes, de planification et de partage social sont prévues dans les prochains sprints.

Fichier JSON pour "user" à la place de PostgreSQL (table utilisateur au Sprint 2).
Inscription et connexion.
Céer une cuisine personnelle.
Inventaire ingrédients (Ajouter - modifier - supprimer).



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
