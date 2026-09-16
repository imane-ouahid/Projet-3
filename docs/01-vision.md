# RichCook — Vision et portée

## 1. Le problème

De nombreuses personnes ont des ingrédients disponibles à la maison, mais ne savent pas toujours quoi cuisiner avec ceux-ci. Cela peut entraîner l’oubli de certains aliments et du gaspillage.

RichCook cherche à réduire ce gaspillage en aidant les utilisateurs à mieux utiliser les ingrédients qu’ils possèdent. L’application vise également à rendre la cuisine plus interactive et collaborative en permettant à plusieurs personnes, comme des amis, des colocataires ou des membres d’une famille, de gérer et d’utiliser ensemble les ingrédients d’une cuisine partagée.


## 2. Les personnes utilisatrices (a faire) IMANE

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



## 5. Respect des exigences techniques (le comment du pourquoi) EMMANUELLA

| # | Exigence | RichCook |
|---|---|---|
| 1 | Cadriciel *full stack*, rendu serveur et client | ✓ Node.js avec React et React Router v7 en mode framework |
| 2 | Base de données transactionnelle | ✓ PostgreSQL stockera les utilisateurs, les cuisines, les ingrédients, les recettes et les autres données de RichCook. Les transactions permettront de maintenir un inventaire correct lorsque plusieurs membres modifient une cuisine en même temps. |
| 3 | Installation et démarrage avec Docker | ✓ Docker et Docker Compose permettront de démarrer RichCook et sa base de données PostgreSQL de manière uniforme sans configuration manuelle des différents services. |
| 4 | Deux rôles derrière une authentification | ✓ Après authentification, un utilisateur peut être propriétaire ou membre d’une cuisine. Le propriétaire peut gérer la cuisine et ses membres, tandis qu’un membre peut participer à la cuisine et modifier l’inventaire sans pouvoir administrer les membres ou supprimer la cuisine. |
| 5 | Fonctionnalité temps réel multi-utilisateurs | ✓ Dans une cuisine partagée, les modifications de l’inventaire seront visibles en temps réel par les autres membres sans recharger la page. Les utilisateurs pourront également voir la présence des autres membres de la cuisine. Socket.IO sera utilisé pour les communications en temps réel. |
| 6 | Point de concurrence réel | ✓ Lorsque plusieurs membres modifient simultanément la quantité d’un même ingrédient dans une cuisine partagée, RichCook devra traiter correctement les opérations afin d’éviter un inventaire incohérent, par exemple une quantité négative. PostgreSQL et ses transactions seront utilisés pour assurer la cohérence des données. |
| 7 | Tests automatisés à chaque poussée | ✓ Des tests automatisés vérifieront les principales fonctionnalités de RichCook. GitHub Actions exécutera automatiquement les tests à chaque poussée vers le dépôt afin de détecter les erreurs. |
| 8 | Déploiement sur un serveur | ✓ La version finale de RichCook sera déployée sur un serveur afin que l’application soit accessible en ligne. La solution d’hébergement sera choisie selon les modalités précisées pendant la session. |
