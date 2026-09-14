# Organisation de l’équipe — RichCook

Ce fichier fixe maintenant,à froid, comment l’équipe travaille pendant la session.
Imane Ouahid, Emmanuella Lafleur, Lestyna, Moussa 

## Rôles

L’équipe joue elle-même le rôle de **Product Owner** : c’est nous qui
possédons le backlog et son ordre. La professeur joue la **cliente** : elle
approuve le sujet, assiste aux revues et réagit à l’incrément.

Le rôle de **Scrum Master** tourne à chaque sprint. La personne en charge
prépare la mêlée, s’assure que les demandes de tirage n’attendent pas, et
rappelle la définition de « terminé » avant qu’on fusionne.

| Sprint             | Scrum Master | Responsabilité principale en plus du rôle                     |
|--------------------|--------------|---------------------------------------------------------------|                                                            
| 1 (alpha)          |   emmanuella | Socle Docker / PostgreSQL / CI, parcours cuisine + inventaire |
| 2 (bêta)           |   lestyna    | Comptes, rôles, première version du temps réel                |
| 3 (version finale) |   imane      | Temps réel complet, concurrence, déploiement                  |
| 4  verification    |   moussa     |  verification de bugs et faire des tests                      |



## Rituels

- **Mêlée quotidienne** : 10 minutes au début de chaque bloc. 
  Chacun dit : ce qui est terminé, ce qu’il prend aujourd’hui, 
  ce qui bloque. Entre les blocs, un message d’équipe le
  mardi soir et le dimanche soir (même trois questions, à l’écrit).
- **Planification** : premier bloc de chaque sprint. On sort avec l’objectif
  du sprint, les récits tirés du backlog, et un ordre d’abandon à jour.
  Le découpage en tâches se fait dés le début.
- **Revue** : dernier bloc du sprint. On démontre l’incrément au professeur
  (application qui tourne). Tout le monde doit pouvoir
  parler de n’importe quel récit du sprint.
- **Rétrospective** : 30 minutes après la revue. On en sort avec un
  seul changement précis, assigné à quelqu’un, vérifié à la rétrospective
  suivante.

En dehors des blocs : le canal d’équipe (instagram)
est le lieu decommunication. On decide le Scrum Master du sprint.

## Définition de « terminé »

Un récit n’est pas terminé quand « ça marche sur mon ordinateur ». Il l’est
quand tout ceci est vrai :

- le code est fusionné dans `main` par une demande de tirage revue par un coéquipier;
- l’intégration continue  ;
- des tests couvrent le comportement ajouté, y compris les
  cas d’erreur qui figurent dans les critères d’acceptation ;
- tous les critères d’acceptation du récit sont satisfaits, de façon
  observable, sans discussion ;
- l’application démarre avec Docker à partir d’un clone neuf
  (`docker compose up`), sans installer Node, PostgreSQL ou autre chose
  sur la machine ;
- le ticket GitHub est passé à « Terminé » et le commit / la PR porte
  `Closes #n`.

Si une seule case manque, le récit reste dans le sprint : on ne le compte
pas dans l’incrément.

## Conventions

### Branches



### Messages de commit

Le corps explique le pourquoi s’il y a un choix.

Exemples :

- `Ajoute la création d'une cuisine personnelle`
- `Refuse une quantité d'ingrédient négative`
- `Closes #11`

La demande de tirage qui termine un récit référence le ticket :
`Closes #11`. C’est cette chaîne qui rend les contributions vérifiables.

### Revue de code

- au moins une approbation d’un autre membre avant fusion ;
- on relit les PR ouvertes au début de chaque bloc, avant d’écrire du
  code nouveau ;
- on refuse une PR qui casse Docker, qui n’a pas de test alors que le
  comportement est testable, ou qui ignore un critère d’acceptation ;
- l’auteur ne fusionne pas sa propre PR, sauf urgence convenue en mêlée
  et notée dans le journal.

## Journal

Le journal est tenu dans [`journal.md`](journal.md), une entrée par bloc
de cours, toute la session. On le remplit en fin de bloc.

## Contributions individuelles (soumission 1)

Tableau à figer avec les vrais noms et, dès que les tickets existent, les
liens `Closes #n` et les commits. Répartir les lignes : un membre ne doit
pas « avoir tout fait ».

| Membre    | Ce qu’il a produit pour la soumission                                           |
|-----------|---------------------------------------------------------------------------------|
| emmanuella|  `docs/01-vision.md` ; `docs/02-backlog.md` ; `docs/03-conception.md` ; `docs/journal.md` .|
| lestyna   |  `docs/04-sprints.md` .                                                         |
| Imane     |  `docs/06-risques.md` ; `docs/05-equipe.md` ; `docs/journal.md` ; `/maquettes`. |
| Moussa    |                                                                                 |



