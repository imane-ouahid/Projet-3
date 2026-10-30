# US-03 — Vérification des permissions d'une cuisine

## Règles déjà implémentées

- Lors de la création d'une cuisine, le créateur est enregistré comme `proprietaire` dans `membre_cuisine`.
- Lorsqu'un utilisateur rejoint une cuisine partagée avec son code, il reçoit le rôle `membre`.
- Un utilisateur connecté membre ou propriétaire peut consulter les membres de sa cuisine.
- Seul le propriétaire peut retirer un autre membre.
- Un non-membre ne peut pas consulter les membres ni retirer un membre.
- Le propriétaire ne peut pas se retirer lui-même par cette route.
- Les routes d'ingrédients exigent l'appartenance à la cuisine, mais ne différencient pas les membres des propriétaires : les deux peuvent gérer l'inventaire. Ce choix est distinct de l'administration des membres.

## Fichiers concernés

- `Server/database/schema.sql` : table `membre_cuisine` et contrainte de rôle.
- `Server/src/routes/cuisines.js` : contrôle serveur des rôles et gestion des membres.
- `Server/src/routes/ingredients.js` : contrôle de l'appartenance pour l'inventaire.
- `Client/src/pages/Membres.jsx` : interface différenciée selon le rôle.
- `Server/test/permissions.test.js` : tests des réponses 401, 403, 200, 204 et 400.

## Tester

Configurer la connexion PostgreSQL vers une base de test **isolée** `richcook_test` en suivant le README du projet, puis exécuter depuis `Server` :

```sh
npm install
npm test
```

Le contrôle `verifierBaseTest()` bloque le test si la connexion n'est pas configurée pour `richcook_test`.

## Limites

Ce récit décrit deux rôles prédéfinis ; il ne prévoit pas d'éditeur de permissions personnalisées. Les tests d'intégration nécessitent une instance PostgreSQL accessible et la base de test préparée. Ne jamais exécuter ces tests contre la base de production.
