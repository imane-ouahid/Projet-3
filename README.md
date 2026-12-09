# RichCook

RichCook est une application web collaborative permettant de gérer les ingrédients disponibles dans des cuisines personnelles ou partagées et de trouver des recettes selon les ingrédients disponibles.


## Application en ligne

RichCook est accessible à l'adresse suivante :

**https://projet-3-euig.onrender.com**

L'application est déployée sur Render et utilise une base de données PostgreSQL hébergée sur Neon.

Le frontend React et le backend Node.js / Express sont hébergés sur le même service web.

L'hébergement gratuit peut entraîner un délai de chargement lors de la première connexion après une période d'inactivité.


## Compte de démonstration

Pour tester l'application en ligne :

- Site : https://projet-3-euig.onrender.com
- Nom : Demo RichCook
- Courriel : demo@richcook.test
- Mot de passe : RichCookDemo2026!

Une cuisine personnelle nommée demo.my est disponible avec un inventaire de démonstration.

La connexion avec GitHub est aussi disponible en ligne.


## Objectif

L'objectif de RichCook est d'aider les utilisateurs à mieux utiliser les aliments qu'ils possèdent, à réduire le gaspillage alimentaire et à faciliter la cuisine collaborative.


## État du projet

La **Version finale — Sprint 3** est terminée et disponible en ligne.

Les versions Alpha (Sprint 1) et Bêta (Sprint 2) sont terminées.


## Fonctionnalités

- inscription et connexion, par courriel ou avec GitHub (OAuth 2) ;
- cuisines personnelles et cuisines partagées avec code d'invitation, rôles et permissions ;
- gestion des ingrédients et des quantités ;
- recherche de recettes selon les ingrédients disponibles ;
- planification des repas ;
- publications avec photos ou vidéos de plats ;
- présence des membres connectés ;
- chat entre les membres d'une cuisine partagée ;
- mise à jour en temps réel de l'inventaire avec Socket.IO ;
- modifications simultanées : si deux membres changent la même quantité en même temps, le second reçoit un message d'erreur (409) et voit la valeur à jour.


## Démonstration

1. Démarrage depuis un nouveau clone avec `docker compose up --build` (après avoir créé `.env` à partir de `.env.example`).
2. Connexion avec un compte GitHub jamais utilisé dans RichCook.
3. Une modification d'inventaire visible dans deux navigateurs sans recharger la page.
4. Deux modifications simultanées de la même quantité : la seconde est refusée avec un message clair.
5. Publication d'une photo dans une cuisine partagée.
6. Réussite des tests automatisés et de GitHub Actions.

**Simulations déclarées :** aucune.


## Limites connues

- Le site gratuit sur Render peut mettre une minute à se réveiller après une période d'inactivité.
- La présence n'a pas de test automatisé.


## Tests

Pour exécuter les tests automatisés, utiliser la commande suivante à la racine du projet :

```bash
npm test
```

Les tests automatisés vérifient notamment :

- la création d'un compte et la connexion ;
- les permissions selon le rôle ;
- les cuisines et les ingrédients ;
- les modifications simultanées (concurrence) ;
- les recettes et la planification des repas ;
- les publications (photos et vidéos) ;
- les messages du chat.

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
