# RichCook — Vision et portée

## 1. Le problème

De nombreuses personnes ont des ingrédients disponibles à la maison, mais ne savent pas toujours quoi cuisiner avec ceux-ci. Cela peut entraîner l’oubli de certains aliments et du gaspillage.

RichCook cherche à réduire ce gaspillage en aidant les utilisateurs à mieux utiliser les ingrédients qu’ils possèdent. L’application vise également à rendre la cuisine plus interactive et collaborative en permettant à plusieurs personnes, comme des amis, des colocataires ou des membres d’une famille, de gérer et d’utiliser ensemble les ingrédients d’une cuisine partagée.


## 2. Les personnes utilisatrices 
**Utilisateur de RichCook :** une personne qui souhaite gérer ses ingrédients, trouver des recettes réalisables avec ce qu’elle possède et réduire le gaspillage alimentaire. Elle peut utiliser une cuisine personnelle, mais aussi créer ou rejoindre d’autres cuisines virtuelles.

**Membre d’une cuisine partagée :** un utilisateur qui participe à une cuisine avec d’autres personnes, par exemple des amis, des colocataires ou des membres de sa famille. Les membres peuvent gérer un inventaire commun, cuisiner de façon collaborative et voir la présence des autres membres.

Une cuisine partagée peut également être créée pour une occasion particulière. RichCook possède ainsi une dimension sociale permettant aux utilisateurs de partager leur expérience de cuisine, notamment en publiant des photos de ce qu’ils ont préparé.


## Rôles applicatifs
| Action | Visiteur | Membre | Propriétaire |
|---|---|---|---|
| Créer un compte / se connecter | oui | — | — |
| Utiliser l’inventaire, les recettes, en temps réel | non | oui | oui |
| Consulter une cuisine personnelle (inventaire, recettes, planning, photos/video) | non | — | oui (la sienne, seul) |
| Créer une cuisine partagée | non | non | oui (il en devient propriétaire) |
| Rejoindre une cuisine (invitation / code) | non | oui | oui |
| Ajouter / modifier un ingrédient | non | oui | oui |
| Changer une quantité | non | oui | oui |
| Voir l’inventaire se mettre à jour en direct | non | oui | oui |
| Voir qui est en ligne dans la cuisine | non | oui | oui |
| Consulter les recettes selon l’inventaire | non | oui | oui |
| Planifier un repas | non | oui | oui |
| Publier / voir une photo de plat | non | oui | oui |
| Inviter ou retirer un membre | non | non | oui |
| Renommer ou supprimer la cuisine | non | non | oui |
| Supprimer la publication d’un autre membre dans la cuisine | non | non | oui |


## 3. Proposition en une phrase

**RichCook** est une application web collaborative qui permet aux utilisateurs de gérer leurs ingrédients dans des cuisines personnelles ou partagées, de trouver des recettes adaptées à ce qu’ils possèdent et de partager leur expérience culinaire avec d’autres.


## 4. Portée

### Dans la portée

- Créer et gérer une cuisine personnelle.
- Créer plusieurs cuisines partagées et inviter d’autres utilisateurs à les rejoindre.
- Gérer en collaboration l’inventaire des ingrédients d’une cuisine.
- Rechercher des recettes selon les ingrédients disponibles dans une cuisine.
- Planifier des repas.
- Voir la présence des membres d’une cuisine partagée, par exemple savoir s’ils sont en ligne.
- Partager des photos des plats préparés afin d’ajouter une dimension sociale à l’application.

### Hors portée

- La livraison de nourriture ou de repas.
- L’achat et la commande d’épicerie directement dans l’application.
- Les paiements et les transactions financières.
- Une messagerie privée complète entre les utilisateurs.


## 5. Respect des exigences techniques — choix, risques et solutions

Cette section présente les technologies retenues pour répondre aux exigences techniques du projet. Pour chaque choix, nous expliquons pourquoi cette technologie est adaptée à RichCook, les principaux risques associés, les mesures prévues pour réduire ces risques ainsi qu'un plan B en cas de difficulté.

| # | Exigence / Technologie | Pourquoi ce choix ? | Risque | Solution / prévention | Plan B |
|---|---|---|---|---|---|
| 1 | **Full stack — React, React Router v7 et Node.js** | React permettra de construire une interface interactive, tandis que Node.js prendra en charge la logique serveur. React Router v7 en mode framework permettra de répondre aux besoins de rendu serveur et de rendu client. | Le mode framework et le rendu serveur sont encore peu maîtrisés par l'équipe et peuvent augmenter la complexité du développement. | Réaliser rapidement un prototype avec une page rendue côté serveur et une interaction côté client avant de développer les fonctionnalités plus complexes. | Si certaines parties sont trop complexes en SSR, limiter le rendu serveur aux pages nécessaires et conserver davantage d'interactions côté client, tout en maintenant les deux types de rendu exigés. |
| 2 | **Base de données — PostgreSQL** | Les données de RichCook sont fortement reliées : utilisateurs, cuisines, membres, rôles, ingrédients et recettes. PostgreSQL convient à ce modèle relationnel et permet également d'utiliser des transactions pour protéger l'inventaire partagé. | Plusieurs utilisateurs pourraient modifier simultanément un même ingrédient et provoquer une quantité incorrecte, négative ou l'écrasement d'une modification. | Utiliser les transactions PostgreSQL et effectuer les validations nécessaires côté serveur avant de confirmer une modification de quantité. | Utiliser une stratégie plus stricte de verrouillage ou de sérialisation des modifications sur l'ingrédient concerné si la première approche ne garantit pas suffisamment la cohérence. |
| 3 | **Docker et Docker Compose** | Docker permettra à tous les membres de l'équipe d'utiliser un environnement similaire. Docker Compose permettra de démarrer les différents services de RichCook, notamment l'application et PostgreSQL, de manière uniforme. | Une mauvaise configuration des ports, volumes, variables d'environnement ou services peut empêcher l'application de démarrer correctement. | Tester régulièrement le démarrage du projet depuis un environnement propre et documenter les commandes et configurations nécessaires. | Prévoir des instructions permettant de démarrer temporairement Node.js et PostgreSQL localement si Docker bloque le développement d'un membre de l'équipe. |
| 4 | **Authentification et rôles** | RichCook possède des cuisines partagées. Il faut donc identifier les utilisateurs et contrôler leurs permissions. Un propriétaire pourra gérer sa cuisine et ses membres, tandis qu'un membre pourra participer à la cuisine et modifier l'inventaire sans administrer les membres ou supprimer la cuisine. | Une mauvaise vérification des permissions pourrait permettre à un membre d'effectuer une action réservée au propriétaire. | Vérifier les rôles et les permissions côté serveur Node.js pour chaque opération sensible et ajouter des tests d'autorisation. | Garder uniquement les deux rôles essentiels, propriétaire et membre, plutôt que d'ajouter des rôles supplémentaires si la gestion des permissions devient trop complexe. |
| 5 | **Temps réel — Socket.IO** | Dans une cuisine partagée, les modifications de l'inventaire doivent apparaître chez les autres membres sans recharger la page. Socket.IO permettra au serveur d'envoyer ces changements aux utilisateurs connectés et permettra également de gérer la présence des membres. | Socket.IO est une nouvelle technologie pour l'équipe et les communications temps réel peuvent être difficiles à intégrer ou à déboguer. | Commencer par un prototype simple avec deux navigateurs connectés à la même cuisine et vérifier qu'une modification effectuée dans l'un apparaît dans l'autre. | Pendant le développement, utiliser temporairement un rafraîchissement périodique si Socket.IO bloque l'équipe, puis rétablir une véritable communication temps réel pour satisfaire l'exigence finale. |
| 6 | **Concurrence — transactions PostgreSQL** | Plusieurs membres peuvent modifier presque simultanément la quantité d'un même ingrédient. Les transactions permettront de traiter ces opérations de façon cohérente et d'éviter un inventaire invalide. | Deux modifications simultanées pourraient entraîner une quantité négative, une modification perdue ou une quantité finale incorrecte. | Traiter les opérations de manière transactionnelle côté serveur et revérifier les données avant de confirmer une modification. | Appliquer une stratégie plus stricte de verrouillage ou de traitement séquentiel des modifications concernant le même ingrédient. |
| 7 | **Tests automatisés — GitHub Actions** | Des tests automatisés vérifieront les fonctionnalités importantes de RichCook. GitHub Actions permettra d'exécuter automatiquement ces tests à chaque poussée afin de détecter rapidement les régressions. | Des tests mal conçus peuvent ne pas détecter certains problèmes, être instables ou le workflow GitHub Actions peut être mal configuré. | Commencer par tester les fonctionnalités essentielles, notamment l'inventaire et les permissions, puis ajouter progressivement d'autres tests. Vérifier également régulièrement le workflow GitHub Actions. | Si GitHub Actions rencontre temporairement un problème, exécuter la même suite de tests localement pendant que la configuration de l'intégration continue est corrigée. |
| 8 | **Déploiement sur un serveur** | Le déploiement permettra de rendre RichCook accessible en ligne et de vérifier que l'application fonctionne en dehors des ordinateurs de développement de l'équipe. | Des différences entre l'environnement local et le serveur peuvent provoquer des problèmes liés aux variables d'environnement, aux ports, à PostgreSQL ou à la configuration de l'application. | Tester le déploiement avant la fin du projet et utiliser une configuration reproductible afin de réduire les différences entre les environnements. | Si le premier service d'hébergement choisi ne convient pas, utiliser un autre service compatible avec Node.js et PostgreSQL. Le fournisseur précis sera choisi selon les modalités précisées pendant la session. |

### Résumé des choix techniques

L'architecture de RichCook repose sur **React et React Router v7** pour l'interface et le rendu de l'application, **Node.js** pour la logique serveur, **PostgreSQL** pour le stockage relationnel et la gestion transactionnelle des données, **Docker et Docker Compose** pour fournir un environnement reproductible, **Socket.IO** pour les communications en temps réel et **GitHub Actions** pour l'exécution automatique des tests.

Les principaux risques techniques concernent les technologies encore peu maîtrisées par l'équipe, particulièrement le rendu serveur, le temps réel et la gestion des modifications simultanées. L'équipe prévoit donc de réaliser des prototypes simples de ces éléments suffisamment tôt afin de détecter les difficultés avant qu'elles ne bloquent un sprint.

Les plans B présentés ici servent principalement de solutions temporaires ou d'approches alternatives. Ils ne visent pas à supprimer une exigence obligatoire du projet : la version finale de RichCook devra toujours respecter les huit exigences techniques.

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
