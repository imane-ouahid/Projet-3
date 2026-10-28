import { Router } from "express";
import { db } from "../db.js";

export function creerRouteurRecettes() {
  const routeur = Router();

  function verifierConnexion(req, res, next) {
    if (!req.session?.utilisateurId) {
      return res.status(401).json({
        erreur: "Authentification requise.",
      });
    }
    next();
  }

  function convertirRecette(ligne, ingredients = []) {
    return {
      id: ligne.id,
      nom: ligne.nom,
      description: ligne.description,
      portions: ligne.portions,
      dureeMinutes: ligne.duree_minutes,
      difficulte: ligne.difficulte,
      etapes: String(ligne.etapes || "")
        .split("\n")
        .map((etape) => etape.trim())
        .filter(Boolean),
      ingredients: ingredients.map((ingredient) => ({
        nom: ingredient.nom,
        quantite: ingredient.quantite === null ? null : Number(ingredient.quantite),
        unite: ingredient.unite,
      })),
    };
  }

  routeur.get("/recettes", verifierConnexion, async (req, res) => {
    try {
      const resultat = await db.query(
        `SELECT id, nom, description, portions, duree_minutes, difficulte, etapes
         FROM recette
         ORDER BY nom`,
      );

      return res.json(resultat.rows.map((ligne) => convertirRecette(ligne)));
    } catch (erreur) {
      console.error(erreur);
      return res.status(500).json({
        erreur: "Impossible de récupérer les recettes.",
      });
    }
  });

  routeur.get("/recettes/:id", verifierConnexion, async (req, res) => {
    try {
      const id = Number(req.params.id);
      if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({
          erreur: "Identifiant de recette invalide.",
        });
      }

      const recette = await db.query(
        `SELECT id, nom, description, portions, duree_minutes, difficulte, etapes
         FROM recette
         WHERE id = $1`,
        [id],
      );

      if (recette.rows.length === 0) {
        return res.status(404).json({
          erreur: "Cette recette n’existe pas.",
        });
      }

      const ingredients = await db.query(
        `SELECT nom, quantite, unite
         FROM recette_ingredient
         WHERE recette_id = $1
         ORDER BY id`,
        [id],
      );

      return res.json(convertirRecette(recette.rows[0], ingredients.rows));
    } catch (erreur) {
      console.error(erreur);
      return res.status(500).json({
        erreur: "Impossible de récupérer la recette.",
      });
    }
  });

  return routeur;
}
