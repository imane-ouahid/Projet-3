import { Router } from "express";

export function creerRouteurIngredients() {
  const routeur = Router();
  const ingredients = [];

  routeur.post("/cuisines/:id/ingredients", (req, res) => {
    const { nom, quantite, unite, dateExpiration } = req.body;
    const cuisineId = Number(req.params.id);

    if (!nom || !quantite || !unite || !dateExpiration) {
      return res.status(400).json({
        erreur: "Tous les champs sont obligatoires.",
      });
    }

    const ingredient = {
      id: ingredients.length + 1,
      cuisineId,
      nom: nom.trim(),
      quantite,
      unite,
      dateExpiration,
    };

    ingredients.push(ingredient);

    res.status(201).json(ingredient);
  });

  routeur.get("/cuisines/:id/ingredients", (req, res) => {
    const cuisineId = Number(req.params.id);

    const ingredientsCuisine = ingredients.filter(
      (ingredient) => ingredient.cuisineId === cuisineId,
    );

    res.json(ingredientsCuisine);
  });

  return routeur;
}