import { Router } from "express";
import { determinerPriorite } from "../priorite-quantite.js";
import { db } from "../db.js";

export function creerRouteurIngredients() {
  const routeur = Router();

  async function verifierAccesCuisine(req, res, next) {
    try {
      const utilisateurId = req.session?.utilisateurId;

      if (!utilisateurId) {
        return res.status(401).json({
          erreur: "Tu dois être connecté.",
        });
      }

      const cuisineId = Number(
        req.params.cuisineId ?? req.params.id
      );

      if (!Number.isInteger(cuisineId) || cuisineId <= 0) {
        return res.status(400).json({
          erreur: "Identifiant de cuisine invalide.",
        });
      }

      const resultat = await db.query(
        `SELECT 1
         FROM membre_cuisine
         WHERE utilisateur_id = $1
           AND cuisine_id = $2`,
        [utilisateurId, cuisineId]
      );

      if (resultat.rows.length === 0) {
        return res.status(403).json({
          erreur: "Tu n'as pas accès à cette cuisine.",
        });
      }

      next();
    } catch (erreur) {
      console.error(erreur);
      return res.status(500).json({
        erreur: "Impossible de vérifier l'accès à la cuisine.",
      });
    }
  }

  function convertirIngredient(ligne) {
    return {
      id: ligne.id,
      cuisineId: ligne.cuisine_id,
      nom: ligne.nom,
      quantite: Number(ligne.quantite),
      unite: ligne.unite,
      dateExpiration: ligne.date_expiration,
    };
  }

  function diffuser(req, cuisineId, evenement, payload) {
    req.app.get("io")?.to(`cuisine:${cuisineId}`).emit(evenement, payload);
  }

  routeur.post(
    "/cuisines/:id/ingredients",
    verifierAccesCuisine,
    async (req, res) => {
      try {
        const { nom, quantite, unite, dateExpiration } = req.body;
        const cuisineId = Number(req.params.id);
        const quantiteNombre = Number(quantite);

        if (
          !nom ||
          quantite === "" ||
          quantite === null ||
          quantite === undefined ||
          !unite ||
          !dateExpiration
        ) {
          return res.status(400).json({
            erreur: "Tous les champs sont obligatoires.",
          });
        }

        if (!Number.isFinite(quantiteNombre) || quantiteNombre < 0) {
          return res.status(400).json({
            erreur: "La quantité doit être un nombre positif ou égal à 0.",
          });
        }

        const resultat = await db.query(
          `INSERT INTO ingredient
             (cuisine_id, nom, quantite, unite, date_expiration)
           VALUES ($1, $2, $3, $4, $5)
           RETURNING id, cuisine_id, nom, quantite,
                     unite, date_expiration`,
          [
            cuisineId,
            nom.trim(),
            quantiteNombre,
            unite,
            dateExpiration,
          ]
        );

        const ingredient = convertirIngredient(resultat.rows[0]);
        diffuser(req, cuisineId, "ingredient:added", ingredient);
        return res.status(201).json(ingredient);
      } catch (erreur) {
        console.error(erreur);
        return res.status(500).json({
          erreur: "Impossible d'ajouter l'ingrédient.",
        });
      }
    }
  );

  routeur.get(
    "/cuisines/:id/ingredients",
    verifierAccesCuisine,
    async (req, res) => {
      try {
        const cuisineId = Number(req.params.id);

        const resultat = await db.query(
          `SELECT id, cuisine_id, nom, quantite,
                  unite, date_expiration
           FROM ingredient
           WHERE cuisine_id = $1
           ORDER BY id`,
          [cuisineId]
        );

        return res.json(
          resultat.rows.map(convertirIngredient)
        );
      } catch (erreur) {
        console.error(erreur);
        return res.status(500).json({
          erreur: "Impossible de récupérer les ingrédients.",
        });
      }
    }
  );

  routeur.patch(
    "/cuisines/:cuisineId/ingredients/:ingredientId/quantite",
    verifierAccesCuisine,
    async (req, res) => {
      try {
        const cuisineId = Number(req.params.cuisineId);
        const ingredientId = Number(req.params.ingredientId);
        const quantiteNombre = Number(req.body.quantite);

        if (
          req.body.quantite === "" ||
          req.body.quantite === null ||
          req.body.quantite === undefined ||
          !Number.isFinite(quantiteNombre) ||
          quantiteNombre < 0
        ) {
          return res.status(400).json({
            erreur: "La quantité doit être un nombre positif ou égal à 0.",
          });
        }

        const quantiteInitiale = Number(req.body.quantiteInitiale);

        if (
          req.body.quantiteInitiale === undefined ||
          req.body.quantiteInitiale === null ||
          req.body.quantiteInitiale === "" ||
          !Number.isFinite(quantiteInitiale) ||
          quantiteInitiale < 0
        ) {
          return res.status(400).json({
            erreur: "La quantité initiale est obligatoire.",
          });
        }

        const resultat = await db.query(
          `UPDATE ingredient
           SET quantite = $1
           WHERE id = $2 AND cuisine_id = $3 AND quantite = $4
           RETURNING id, cuisine_id, nom, quantite,
                     unite, date_expiration`,
          [quantiteNombre, ingredientId, cuisineId, quantiteInitiale]
        );

        if (resultat.rows.length === 0) {
          const actuel = await db.query(
            `SELECT id, cuisine_id, nom, quantite, unite, date_expiration
             FROM ingredient
             WHERE id = $1 AND cuisine_id = $2`,
            [ingredientId, cuisineId]
          );

          if (actuel.rows.length === 0) {
            return res.status(404).json({
              erreur: "Ingrédient introuvable.",
            });
          }

          return res.status(409).json({
            erreur: "La quantité a été modifiée par un autre utilisateur.",
            ingredient: convertirIngredient(actuel.rows[0]),
          });
        }


        const ingredient = convertirIngredient(resultat.rows[0]);
        diffuser(req, cuisineId, "ingredient:updated", ingredient);
        return res.json(ingredient);
      } catch (erreur) {
        console.error(erreur);
        return res.status(500).json({
          erreur: "Impossible de modifier la quantité.",
        });
      }
    }
  );

  routeur.put(
    "/cuisines/:cuisineId/ingredients/:ingredientId",
    verifierAccesCuisine,
    async (req, res) => {
      try {
        const cuisineId = Number(req.params.cuisineId);
        const ingredientId = Number(req.params.ingredientId);
        const { nom, quantite, unite, dateExpiration } = req.body;
        const quantiteNombre = Number(quantite);

        if (
          !nom ||
          quantite === "" ||
          quantite === null ||
          quantite === undefined ||
          !unite ||
          !dateExpiration
        ) {
          return res.status(400).json({
            erreur: "Tous les champs sont obligatoires.",
          });
        }

        if (!Number.isFinite(quantiteNombre) || quantiteNombre < 0) {
          return res.status(400).json({
            erreur: "La quantité doit être un nombre positif ou égal à 0.",
          });
        }

        const quantiteInitiale = Number(req.body.quantiteInitiale);

        if (
          req.body.quantiteInitiale === undefined ||
          req.body.quantiteInitiale === null ||
          req.body.quantiteInitiale === "" ||
          !Number.isFinite(quantiteInitiale) ||
          quantiteInitiale < 0
        ) {
          return res.status(400).json({
            erreur: "La quantité initiale est obligatoire.",
          });
        }

        const resultat = await db.query(
          `UPDATE ingredient
           SET nom = $1,
               quantite = $2,
               unite = $3,
               date_expiration = $4
           WHERE id = $5 AND cuisine_id = $6 AND quantite = $7
           RETURNING id, cuisine_id, nom, quantite,
                     unite, date_expiration`,
          [
            nom.trim(),
            quantiteNombre,
            unite,
            dateExpiration,
            ingredientId,
            cuisineId,
            quantiteInitiale,
          ]
        );

        if (resultat.rows.length === 0) {
          const actuel = await db.query(
            `SELECT id, cuisine_id, nom, quantite, unite, date_expiration
             FROM ingredient
             WHERE id = $1 AND cuisine_id = $2`,
            [ingredientId, cuisineId]
          );

          if (actuel.rows.length === 0) {
            return res.status(404).json({
              erreur: "Ingrédient introuvable.",
            });
          }

          return res.status(409).json({
            erreur: "La quantité a été modifiée par un autre utilisateur.",
            ingredient: convertirIngredient(actuel.rows[0]),
          });
        }


        const ingredient = convertirIngredient(resultat.rows[0]);
        diffuser(req, cuisineId, "ingredient:updated", ingredient);
        return res.json(ingredient);
      } catch (erreur) {
        console.error(erreur);
        return res.status(500).json({
          erreur: "Impossible de modifier l'ingrédient.",
        });
      }
    }
  );

  routeur.delete(
    "/cuisines/:cuisineId/ingredients/:ingredientId",
    verifierAccesCuisine,
    async (req, res) => {
      try {
        const cuisineId = Number(req.params.cuisineId);
        const ingredientId = Number(req.params.ingredientId);

        const resultat = await db.query(
          `DELETE FROM ingredient
           WHERE id = $1 AND cuisine_id = $2
           RETURNING id`,
          [ingredientId, cuisineId]
        );

        if (resultat.rows.length === 0) {
          return res.status(404).json({
            erreur: "Ingrédient introuvable.",
          });
        }

        diffuser(req, cuisineId, "ingredient:deleted", { id: ingredientId });
        return res.status(204).end();
      } catch (erreur) {
        console.error(erreur);
        return res.status(500).json({
          erreur: "Impossible de supprimer l'ingrédient.",
        });
      }
    }
  );

  routeur.post(
    "/cuisines/:cuisineId/ingredients/:ingredientId/priorite",
    verifierAccesCuisine,
    async (req, res) => {
      try {
        const cuisineId = Number(req.params.cuisineId);
        const ingredientId = Number(req.params.ingredientId);

        const recherche = await db.query(
          `SELECT id, nom, quantite, unite
           FROM ingredient
           WHERE id = $1 AND cuisine_id = $2`,
          [ingredientId, cuisineId]
        );

        if (recherche.rows.length === 0) {
          return res.status(404).json({
            erreur: "Ingrédient introuvable.",
          });
        }

        const ingredient = recherche.rows[0];
        const { demandeA, demandeB } = req.body;

        if (!demandeA || !demandeB) {
          return res.status(400).json({
            erreur: "Les deux demandes sont obligatoires.",
          });
        }

        const resultat = determinerPriorite(
          demandeA,
          demandeB,
          Number(ingredient.quantite)
        );

        if (resultat.statut === "erreur") {
          return res.status(400).json(resultat);
        }

        return res.json({
          ingredient: {
            id: ingredient.id,
            nom: ingredient.nom,
            quantiteDisponible: Number(ingredient.quantite),
            unite: ingredient.unite,
          },
          resultat,
        });
      } catch (erreur) {
        console.error(erreur);
        return res.status(500).json({
          erreur: "Impossible de vérifier la priorité.",
        });
      }
    }
  );

  return routeur;
}