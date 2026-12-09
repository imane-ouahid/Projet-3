import { Router } from "express";
import { db } from "../db.js";

const LONGUEUR_MAX = 1000;

// US-20 : chat entre les membres d'une cuisine partagée.
export function creerRouteurMessages() {
  const routeur = Router();

  // schema.sql ne s'exécute qu'à la première création de la base :
  // on crée la table ici pour les bases qui existent déjà.
  let tablePrete = null;
  function assurerTable() {
    if (!tablePrete) {
      tablePrete = db
        .query(
          `CREATE TABLE IF NOT EXISTS message (
             id SERIAL PRIMARY KEY,
             cuisine_id INT NOT NULL REFERENCES cuisine(id) ON DELETE CASCADE,
             auteur_id INT NOT NULL REFERENCES utilisateur(id) ON DELETE CASCADE,
             contenu TEXT NOT NULL CHECK (char_length(contenu) <= 1000),
             date_creation TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
           );
           CREATE INDEX IF NOT EXISTS idx_message_cuisine
             ON message (cuisine_id, id);`,
        )
        .catch((erreur) => {
          tablePrete = null;
          throw erreur;
        });
    }
    return tablePrete;
  }

  // Réservé aux membres d'une cuisine partagée.
  async function verifierMembre(req, res, next) {
    const utilisateurId = req.session?.utilisateurId;
    if (!utilisateurId) {
      return res.status(401).json({ erreur: "Authentification requise." });
    }

    const cuisineId = Number(req.params.id);
    if (!Number.isInteger(cuisineId) || cuisineId <= 0) {
      return res.status(400).json({ erreur: "Identifiant de cuisine invalide." });
    }

    try {
      const acces = await db.query(
        `SELECT 1
         FROM membre_cuisine m
         JOIN cuisine c ON c.id = m.cuisine_id
         WHERE m.utilisateur_id = $1 AND c.id = $2 AND c.type = 'partagee'`,
        [utilisateurId, cuisineId],
      );
      if (acces.rows.length === 0) {
        return res.status(403).json({ erreur: "Tu n'as pas accès à ce chat." });
      }

      await assurerTable();
      next();
    } catch (erreur) {
      console.error(erreur);
      return res.status(500).json({ erreur: "Impossible d'ouvrir le chat." });
    }
  }

  function convertirMessage(ligne) {
    return {
      id: ligne.id,
      cuisineId: ligne.cuisine_id,
      auteurId: ligne.auteur_id,
      auteurNom: ligne.auteur_nom,
      contenu: ligne.contenu,
      dateCreation: ligne.date_creation,
    };
  }

  // Les 100 derniers messages, du plus ancien au plus récent.
  routeur.get("/cuisines/:id/messages", verifierMembre, async (req, res) => {
    try {
      const resultat = await db.query(
        `SELECT m.id, m.cuisine_id, m.auteur_id, u.nom AS auteur_nom,
                m.contenu, m.date_creation
         FROM message m
         JOIN utilisateur u ON u.id = m.auteur_id
         WHERE m.cuisine_id = $1
         ORDER BY m.id DESC
         LIMIT 100`,
        [Number(req.params.id)],
      );
      return res.json(resultat.rows.reverse().map(convertirMessage));
    } catch (erreur) {
      console.error(erreur);
      return res.status(500).json({ erreur: "Impossible de charger les messages." });
    }
  });

  routeur.post("/cuisines/:id/messages", verifierMembre, async (req, res) => {
    const contenu = String(req.body?.contenu || "").trim();

    if (!contenu) {
      return res.status(400).json({ erreur: "Le message est vide." });
    }
    if (contenu.length > LONGUEUR_MAX) {
      return res.status(400).json({
        erreur: `Un message ne peut pas dépasser ${LONGUEUR_MAX} caractères.`,
      });
    }

    try {
      const cuisineId = Number(req.params.id);
      const resultat = await db.query(
        `WITH nouveau AS (
           INSERT INTO message (cuisine_id, auteur_id, contenu)
           VALUES ($1, $2, $3)
           RETURNING *
         )
         SELECT n.*, u.nom AS auteur_nom
         FROM nouveau n
         JOIN utilisateur u ON u.id = n.auteur_id`,
        [cuisineId, req.session.utilisateurId, contenu],
      );

      const message = convertirMessage(resultat.rows[0]);
      req.app.get("io")?.to(`cuisine:${cuisineId}`).emit("message:nouveau", message);
      return res.status(201).json(message);
    } catch (erreur) {
      console.error(erreur);
      return res.status(500).json({ erreur: "Impossible d'envoyer le message." });
    }
  });

  return routeur;
}
