import { Router } from "express";
import { db } from "../db.js";

export function creerRouteurCuisines() {
  const routeur = Router();

  function genererCodeInvitation() {
    const caracteres = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    let code = "RC-";

    for (let i = 0; i < 5; i++) {
      const index = Math.floor(Math.random() * caracteres.length);
      code += caracteres[index];
    }

    return code;
  }

  routeur.post("/cuisines", async (req, res) => {
    try {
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
        codeInvitation = genererCodeInvitation();
      }

      const resultat = await db.query(
        `INSERT INTO cuisine (nom, type, code_invitation)
         VALUES ($1, $2, $3)
         RETURNING id, nom, type, code_invitation`,
        [nom.trim(), type, codeInvitation]
      );

      const cuisine = {
        id: resultat.rows[0].id,
        nom: resultat.rows[0].nom,
        type: resultat.rows[0].type,
        codeInvitation: resultat.rows[0].code_invitation,
      };

      res.status(201).json(cuisine);
    } catch (erreur) {
      console.error(erreur);

      res.status(500).json({
        erreur: "Impossible de créer la cuisine.",
      });
    }
  });

  routeur.get("/cuisines", async (req, res) => {
    try {
      const resultat = await db.query(
        `SELECT id, nom, type, code_invitation
         FROM cuisine
         ORDER BY id`
      );

      const cuisines = resultat.rows.map((cuisine) => ({
        id: cuisine.id,
        nom: cuisine.nom,
        type: cuisine.type,
        codeInvitation: cuisine.code_invitation,
      }));

      res.json(cuisines);
    } catch (erreur) {
      console.error(erreur);

      res.status(500).json({
        erreur: "Impossible de récupérer les cuisines.",
      });
    }
  });

  return routeur;
}