# RichCook

RichCook est une application web collaborative permettant de gérer les ingrédients disponibles dans des cuisines personnelles ou partagées et de trouver des recettes selon les ingrédients disponibles.


## Application en ligne

RichCook est accessible à l'adresse suivante :

**https://projet-3-euig.onrender.com**

L'application est déployée sur Render et utilise une base de données PostgreSQL hébergée sur Neon.

Le frontend React et le backend Node.js / Express sont hébergés sur le même service web.

L'hébergement gratuit peut entraîner un délai de chargement lors de la première connexion après une période d'inactivité.


## Objectif

L'objectif de RichCook est d'aider les utilisateurs à mieux utiliser les aliments qu'ils possèdent, à réduire le gaspillage alimentaire et à faciliter la cuisine collaborative.

## État du projet

La **Version Alpha — Sprint 1** est terminée.

L'équipe travaille maintenant sur la **Version Bêta — Sprint 2**.

La version Alpha comprend l'inscription, la connexion, la création d'une cuisine personnelle et la gestion des ingrédients.

Le Sprint 2 prévoit :
- la connexion avec GitHub OAuth 2 ;
- la création et l'adhésion aux cuisines partagées ;
- la gestion des rôles et permissions ;
- la gestion des membres ;
- la consultation des recettes ;
- la première synchronisation de l'inventaire en temps réel avec Socket.IO.

Ces fonctionnalités sont en cours de préparation ou de développement. Elles ne sont pas toutes disponibles dans la version actuelle.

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
docker compose up --build
```

Docker démarre automatiquement :

- le client React ;
- le serveur Node.js / Express ;
- la base de données PostgreSQL.

Une fois les services démarrés, ouvrir l'application à l'adresse :

http://localhost:5173

L'API fonctionne sur le port `3001`.

## Configuration de l'environnement

Le projet utilise un fichier `.env` pour certaines informations de configuration.

Un fichier `.env.example` est fourni avec le projet pour présenter les variables nécessaires.

Avant de démarrer l'application :

1. Copier `.env.example` et renommer la copie `.env`.
2. Remplir les variables avec les valeurs nécessaires.
3. Vérifier que Docker Desktop est démarré.

Les identifiants et secrets GitHub OAuth 2 doivent être placés dans `.env`.

Le fichier `.env` réel ne doit jamais être envoyé sur GitHub. Il est transmis au professeur par le moyen privé demandé.

L'adresse de retour OAuth doit correspondre à celle configurée dans l'application GitHub OAuth.

**Remarque :** les noms exacts des variables doivent correspondre à ceux utilisés dans le code et dans Docker Compose.

## Base de données

La base de données PostgreSQL est créée automatiquement lors du premier démarrage avec Docker.

Le fichier utilisé pour créer les tables est :

```text
Server/database/schema.sql
```

Les données enregistrées dans PostgreSQL sont conservées grâce à un volume Docker.

Cela permet de conserver les cuisines et les ingrédients même après l'arrêt et le redémarrage de l'application.

## Compte de démonstration

Pour tester l'application en ligne :

- Site : https://projet-3-euig.onrender.com
- Nom : Demo RichCook
- Courriel : demo@richcook.test
- Mot de passe : RichCookDemo2026!

Une cuisine personnelle nommée demo.my est disponible
avec un inventaire de démonstration.

La connexion, la reconnexion, l'ajout d'ingrédients
et la conservation des données ont été vérifiés.


## Fonctionnalités du Sprint 1

Le Sprint 1 comprend notamment :

- création d'un compte ;
- connexion ;
- création d'une cuisine personnelle ;
- ajout d'un ingrédient dans une cuisine ;
- modification d'un ingrédient ;
- modification d'une quantité ;
- suppression d'un ingrédient ;
- gestion des quantités.

  
## Démonstration prévue — Sprint 2

Pour la Version Bêta, l'équipe devra pouvoir démontrer :

1. Le démarrage de l'application à partir d'un nouveau clone du dépôt avec Docker Compose.
2. La connexion avec un compte GitHub jamais utilisé dans RichCook.
3. La création automatique de l'utilisateur et l'attribution de son rôle par défaut.
4. Le respect des permissions selon le rôle de l'utilisateur.
5. Une modification de l'inventaire visible dans deux navigateurs sans recharger la page.
6. La conservation des modifications dans PostgreSQL après un redémarrage.
7. La réussite des tests automatisés et de GitHub Actions.

Les fonctionnalités qui ne sont pas encore disponibles ne doivent pas être présentées comme terminées.

### Simulations

Les éventuelles fonctionnalités simulées seront indiquées explicitement ici et dans l'interface de l'application.

**Simulations actuellement déclarées :** à confirmer avec l'équipe.

## Tests

Pour exécuter les tests automatisés, utiliser la commande suivante à la racine du projet :

```bash
npm test
```

Les tests automatisés vérifient notamment :

- la création d'un compte ;
- la connexion d'un utilisateur.

Les tests sont également exécutés automatiquement avec **GitHub Actions** lors des Pull Requests vers `main`.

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
- `Server/database/` : base de données et scripts PostgreSQL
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
