
import { Router } from "express";
import { db } from "../db.js";

export function creerRouteurCuisines() {
  const routeur = Router();

  function genererCodeInvitation() {
    const caracteres = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    let code = "RC-";

    for (let i = 0; i < 5; i++) {
      code += caracteres[
        Math.floor(Math.random() * caracteres.length)
      ];
    }

    return code;
  }

  // Vérifie si l'utilisateur est connecté
  function verifierConnexion(req, res, next) {
    if (!req.session?.utilisateurId) {
      return res.status(401).json({
        erreur: "Authentification requise.",
      });
    }

    next();
  }

  // Créer une cuisine
  routeur.post("/cuisines", verifierConnexion, async (req, res) => {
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

    const client = await db.connect();

    try {
      await client.query("BEGIN");

      const codeInvitation =
        type === "partagee" ? genererCodeInvitation() : null;

      // Crée la cuisine
      const resultat = await client.query(
        `INSERT INTO cuisine (nom, type, code_invitation)
         VALUES ($1, $2, $3)
         RETURNING id, nom, type, code_invitation`,
        [String(nom).trim(), type, codeInvitation]
      );

      const cuisine = resultat.rows[0];

      // Associe la cuisine à l'utilisateur connecté
      await client.query(
        `INSERT INTO membre_cuisine
           (utilisateur_id, cuisine_id, role)
         VALUES ($1, $2, 'proprietaire')`,
        [req.session.utilisateurId, cuisine.id]
      );

      await client.query("COMMIT");

      return res.status(201).json({
        id: cuisine.id,
        nom: cuisine.nom,
        type: cuisine.type,
        role: "proprietaire",
        codeInvitation: cuisine.code_invitation,
      });
    } catch (erreur) {
      await client.query("ROLLBACK");
      console.error(erreur);

      return res.status(500).json({
        erreur: "Impossible de créer la cuisine.",
      });
    } finally {
      client.release();
    }
  });

  // Afficher uniquement les cuisines accessibles
  routeur.get("/cuisines", verifierConnexion, async (req, res) => {
    try {
      const resultat = await db.query(
        `SELECT c.id, c.nom, c.type, c.code_invitation, m.role
         FROM cuisine c
         JOIN membre_cuisine m ON m.cuisine_id = c.id
         WHERE m.utilisateur_id = $1
         ORDER BY c.id`,
        [req.session.utilisateurId]
      );

      return res.json(
        resultat.rows.map((cuisine) => ({
          id: cuisine.id,
          nom: cuisine.nom,
          type: cuisine.type,
          role: cuisine.role,
          codeInvitation:
            cuisine.role === "proprietaire" ? cuisine.code_invitation : null,
        }))
      );
    } catch (erreur) {
      console.error(erreur);

      return res.status(500).json({
        erreur: "Impossible de récupérer les cuisines.",
      });
    }
  });

  // Rejoindre une cuisine partagée avec un code
  routeur.post(
    "/cuisines/rejoindre",
    verifierConnexion,
    async (req, res) => {
      try {
        const codeInvitation = String(
          req.body?.codeInvitation || ""
        ).trim().toUpperCase();

        const utilisateurId = req.session.utilisateurId;

        // Vérifie que le code a été fourni
        if (!codeInvitation) {
          return res.status(400).json({
            erreur: "Le code d'invitation est obligatoire.",
          });
        }

        // Cherche une cuisine partagée avec ce code
        const recherche = await db.query(
          `SELECT id, nom, type, code_invitation
           FROM cuisine
           WHERE code_invitation = $1
             AND type = 'partagee'`,
          [codeInvitation]
        );

        if (recherche.rows.length === 0) {
          return res.status(404).json({
            erreur: "Code d'invitation invalide.",
          });
        }

        const cuisine = recherche.rows[0];

        // Vérifie si l'utilisateur est déjà membre
        const membre = await db.query(
          `SELECT 1
           FROM membre_cuisine
           WHERE utilisateur_id = $1
             AND cuisine_id = $2`,
          [utilisateurId, cuisine.id]
        );

        if (membre.rows.length > 0) {
          return res.status(409).json({
            erreur: "Tu es déjà membre de cette cuisine.",
          });
        }

        // Ajoute l'utilisateur comme membre
        const ajout = await db.query(
          `INSERT INTO membre_cuisine
             (utilisateur_id, cuisine_id, role)
           VALUES ($1, $2, 'membre')
           ON CONFLICT (utilisateur_id, cuisine_id)
           DO NOTHING
           RETURNING utilisateur_id`,
          [utilisateurId, cuisine.id]
        );

        if (ajout.rows.length === 0) {
          return res.status(409).json({
            erreur: "Tu es déjà membre de cette cuisine.",
          });
        }

        // Avertit les membres connectés
        const nouveau = await db.query(
          "SELECT nom FROM utilisateur WHERE id = $1",
          [utilisateurId]
        );
        req.app.get("io")?.to(`cuisine:${cuisine.id}`).emit("membre:rejoint", {
          cuisineId: cuisine.id,
          cuisineNom: cuisine.nom,
          utilisateurId,
          nom: nouveau.rows[0].nom,
        });

        // Retourne les informations de la cuisine rejointe
        return res.status(200).json({
          id: cuisine.id,
          nom: cuisine.nom,
          type: cuisine.type,
          codeInvitation: null,
          role: "membre",
        });
      } catch (erreur) {
        console.error(erreur);

        return res.status(500).json({
          erreur: "Impossible de rejoindre la cuisine.",
        });
      }
    }
  );

  async function trouverRole(utilisateurId, cuisineId) {
    const resultat = await db.query(
      `SELECT role
       FROM membre_cuisine
       WHERE utilisateur_id = $1 AND cuisine_id = $2`,
      [utilisateurId, cuisineId],
    );
    return resultat.rows[0]?.role || null;
  }

  // Avertit la cuisine, puis coupe l'accès temps réel du membre retiré.
  async function retirerDuTempsReel(io, cuisineId, utilisateurId) {
    if (!io) {
      return;
    }

    const salon = `cuisine:${cuisineId}`;
    const infos = await db.query(
      `SELECT u.nom, c.nom AS cuisine_nom
       FROM utilisateur u, cuisine c
       WHERE u.id = $1 AND c.id = $2`,
      [utilisateurId, cuisineId],
    );

    io.to(salon).emit("membre:retire", {
      cuisineId,
      cuisineNom: infos.rows[0]?.cuisine_nom,
      utilisateurId,
      nom: infos.rows[0]?.nom,
    });

    for (const socket of await io.in(salon).fetchSockets()) {
      if (socket.data.utilisateurId === utilisateurId) {
        socket.leave(salon);
      }
    }
  }

  routeur.get("/cuisines/:id/membres", verifierConnexion, async (req, res) => {
    try {
      const cuisineId = Number(req.params.id);
      const role = await trouverRole(req.session.utilisateurId, cuisineId);

      if (!role) {
        return res.status(403).json({
          erreur: "Tu n'as pas accès à cette cuisine.",
        });
      }

      const resultat = await db.query(
        `SELECT u.id, u.nom, u.courriel, m.role
         FROM membre_cuisine m
         JOIN utilisateur u ON u.id = m.utilisateur_id
         WHERE m.cuisine_id = $1
         ORDER BY m.role DESC, u.nom`,
        [cuisineId],
      );

      return res.json({
        role,
        membres: resultat.rows.map((membre) => ({
          id: membre.id,
          nom: membre.nom,
          courriel: membre.courriel,
          role: membre.role,
        })),
      });
    } catch (erreur) {
      console.error(erreur);
      return res.status(500).json({
        erreur: "Impossible de récupérer les membres.",
      });
    }
  });

  routeur.delete(
    "/cuisines/:id/membres/:utilisateurId",
    verifierConnexion,
    async (req, res) => {
      try {
        const cuisineId = Number(req.params.id);
        const cibleId = Number(req.params.utilisateurId);
        const role = await trouverRole(req.session.utilisateurId, cuisineId);

        if (!role) {
          return res.status(403).json({
            erreur: "Tu n'as pas accès à cette cuisine.",
          });
        }

        if (role !== "proprietaire") {
          return res.status(403).json({
            erreur: "Seul le propriétaire peut retirer un membre.",
          });
        }

        if (cibleId === req.session.utilisateurId) {
          return res.status(400).json({
            erreur: "Tu ne peux pas te retirer toi-même.",
          });
        }

        const cible = await trouverRole(cibleId, cuisineId);
        if (!cible) {
          return res.status(404).json({
            erreur: "Ce membre n'est pas dans la cuisine.",
          });
        }

        if (cible === "proprietaire") {
          return res.status(400).json({
            erreur: "Impossible de retirer le propriétaire.",
          });
        }

        await db.query(
          `DELETE FROM membre_cuisine
           WHERE utilisateur_id = $1 AND cuisine_id = $2`,
          [cibleId, cuisineId],
        );

        await retirerDuTempsReel(req.app.get("io"), cuisineId, cibleId);

        return res.status(204).end();
      } catch (erreur) {
        console.error(erreur);
        return res.status(500).json({
          erreur: "Impossible de retirer le membre.",
        });
      }
    },
  );

  return routeur;
}
