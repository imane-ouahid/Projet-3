import { Router } from "express";

export function creerRouteurCuisines() {
  const routeur = Router();

  const cuisines = [];

  function genererCodeInvitation() {
    const caracteres = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    let code = "RC-";

    for (let i = 0; i < 5; i++) {
      const index = Math.floor(Math.random() * caracteres.length);
      code += caracteres[index];
    }

    return code;
  }

  routeur.post("/cuisines", (req, res) => {
    const { nom, type } = req.body;

    if (!nom || !type) {
      return res.status(400).json({
        erreur: "Le nom et le type sont obligatoires.",
      });
    }

    if (type !== "personnelle" && type !== "partagee") {
      return res.status(400).json({
        erreur: "Le type de cuisine est invalide.",
      });
    }

    let codeInvitation = null;

    if (type === "partagee") {
      do {
        codeInvitation = genererCodeInvitation();
      } while (
        cuisines.some(
          (cuisine) => cuisine.codeInvitation === codeInvitation,
        )
      );
    }

    const cuisine = {
      id: cuisines.length + 1,
      nom: nom.trim(),
      type,
      codeInvitation,
    };

    cuisines.push(cuisine);

    res.status(201).json(cuisine);
  });

  routeur.get("/cuisines", (req, res) => {
    res.json(cuisines);
  });

  return routeur;
}