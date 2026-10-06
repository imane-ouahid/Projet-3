import { Router } from "express";
import { determinerPriorite } from "../priorite-quantite.js";

export function creerRouteurIngredients() {
  const routeur = Router();
  const ingredients = [];

  // Ajouter un ingrédient
  routeur.post("/cuisines/:id/ingredients", (req, res) => {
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

    const ingredient = {
      id: ingredients.length + 1,
      cuisineId,
      nom: nom.trim(),
      quantite: quantiteNombre,
      unite,
      dateExpiration,
    };

    ingredients.push(ingredient);

    res.status(201).json(ingredient);
  });

  // Récupérer les ingrédients d'une cuisine
  routeur.get("/cuisines/:id/ingredients", (req, res) => {
    const cuisineId = Number(req.params.id);

    const ingredientsCuisine = ingredients.filter(
      (ingredient) => ingredient.cuisineId === cuisineId,
    );

    res.json(ingredientsCuisine);
  });

  // Modifier la quantité d'un ingrédient
  routeur.patch(
    "/cuisines/:cuisineId/ingredients/:ingredientId/quantite",
    (req, res) => {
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

      const ingredient = ingredients.find(
        (item) =>
          item.id === ingredientId &&
          item.cuisineId === cuisineId,
      );

      if (!ingredient) {
        return res.status(404).json({
          erreur: "Ingrédient introuvable.",
        });
      }

      ingredient.quantite = quantiteNombre;

      res.json(ingredient);
    },
  );

  // Modifier un ingrédient 
  routeur.put(
    "/cuisines/:cuisineId/ingredients/:ingredientId",
    (req, res) => {
      const cuisineId = Number(req.params.cuisineId);
      const ingredientId = Number(req.params.ingredientId);
      const { nom, quantite, unite, dateExpiration } = req.body;

      const ingredient = ingredients.find(
        (item) =>
          item.id === ingredientId &&
          item.cuisineId === cuisineId,
      );

      if (!ingredient) {
        return res.status(404).json({
          erreur: "Ingrédient introuvable.",
        });
      }

      if (nom) ingredient.nom = nom.trim();
      if (quantite !== undefined) ingredient.quantite = Number(quantite);
      if (unite) ingredient.unite = unite;
      if (dateExpiration) ingredient.dateExpiration = dateExpiration;

      res.json(ingredient);
    },
  );

  // Supprimer un ingrédient
  routeur.delete(
    "/cuisines/:cuisineId/ingredients/:ingredientId",
    (req, res) => {
      const cuisineId = Number(req.params.cuisineId);
      const ingredientId = Number(req.params.ingredientId);

      const index = ingredients.findIndex(
        (item) =>
          item.id === ingredientId &&
          item.cuisineId === cuisineId,
      );

      if (index === -1) {
        return res.status(404).json({
          erreur: "Ingrédient introuvable.",
        });
      }

      ingredients.splice(index, 1);

      res.status(204).end();
    },
  );

  // Vérifier la priorité entre deux demandes
  routeur.post(
    "/cuisines/:cuisineId/ingredients/:ingredientId/priorite",
    (req, res) => {
      const cuisineId = Number(req.params.cuisineId);
      const ingredientId = Number(req.params.ingredientId);

      const ingredient = ingredients.find(
        (item) =>
          item.id === ingredientId &&
          item.cuisineId === cuisineId,
      );

      if (!ingredient) {
        return res.status(404).json({
          erreur: "Ingrédient introuvable.",
        });
      }

      const { demandeA, demandeB } = req.body;

      if (!demandeA || !demandeB) {
        return res.status(400).json({
          erreur: "Les deux demandes sont obligatoires.",
        });
      }

      const resultat = determinerPriorite(
        demandeA,
        demandeB,
        ingredient.quantite,
      );

      if (resultat.statut === "erreur") {
        return res.status(400).json(resultat);
      }

      res.json({
        ingredient: {
          id: ingredient.id,
          nom: ingredient.nom,
          quantiteDisponible: ingredient.quantite,
          unite: ingredient.unite,
        },
        resultat,
      });
    },
  );

  return routeur;
}