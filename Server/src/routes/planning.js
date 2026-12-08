import { Router } from "express";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { db } from "../db.js";

export function creerRouteurPlanning() {
  const routeur = Router();
  const __filename = fileURLToPath(import.meta.url);
  const __dirname = path.dirname(__filename);
  const recettesPath = path.join(
    __dirname,
    "../../data/recipes.json"
  );

  let catalogue = [];
  try {
    const fichier = fs.readFileSync(recettesPath, "utf-8");
    const brut = JSON.parse(fichier);
    catalogue = brut.map((r, index) => ({
      id: index + 1,
      nom: r.Title || "Recette sans nom",
      categorie: r.Categories || "Autre",
      portions: r.Servings || "Non précisé",
    }));
  } catch (erreur) {
    console.error("Erreur chargement recipes.json :", erreur);
  }

  function verifierConnexion(req, res, next) {
    if (!req.session?.utilisateurId) {
      return res.status(401).json({
        erreur: "Authentification requise.",
      });
    }
    next();
  }

  function analyserRecetteId(recetteId) {
    const str = String(recetteId || "").trim();
    if (str.startsWith("perso-")) {
      const persoId = Number(str.replace(/^perso-/, ""));
      if (!Number.isInteger(persoId) || persoId <= 0) {
        return null;
      }
      return { type: "perso", persoId, catalogueId: null };
    }
    const catId = Number(str);
    if (!Number.isInteger(catId) || catId <= 0) {
      return null;
    }
    return { type: "catalogue", persoId: null, catalogueId: catId };
  }

  function formaterLignePlanning(ligne) {
    if (ligne.recette_perso_id) {
      return {
        id: ligne.id,
        recetteId: `perso-${ligne.recette_perso_id}`,
        source: "perso",
        nom: ligne.perso_nom || "Recette supprimée",
        portions: ligne.perso_portions || "Non précisé",
        dureeMinutes: ligne.perso_duree || null,
        dateRepas: ligne.date_repas,
        momentRepas: ligne.moment_repas,
        note: ligne.note || "",
      };
    }

    const itemCat = catalogue.find(
      (c) => c.id === ligne.recette_catalogue_id
    );
    return {
      id: ligne.id,
      recetteId: String(ligne.recette_catalogue_id),
      source: "catalogue",
      nom: itemCat?.nom || "Recette du catalogue",
      portions: itemCat?.portions || "Non précisé",
      dureeMinutes: null,
      dateRepas: ligne.date_repas,
      momentRepas: ligne.moment_repas,
      note: ligne.note || "",
    };
  }

  routeur.get(
    "/planning",
    verifierConnexion,
    async (req, res) => {
      const utilisateurId = req.session.utilisateurId;

      try {
        const resultat = await db.query(
          `
          SELECT
            p.id,
            p.recette_catalogue_id,
            p.recette_perso_id,
            TO_CHAR(p.date_repas, 'YYYY-MM-DD') AS date_repas,
            p.moment_repas,
            p.note,
            r.nom AS perso_nom,
            r.portions AS perso_portions,
            r.duree_minutes AS perso_duree
          FROM repas_planifie p
          LEFT JOIN recette r ON r.id = p.recette_perso_id
          WHERE p.utilisateur_id = $1
          ORDER BY p.date_repas ASC, p.id ASC
          `,
          [utilisateurId]
        );

        res.json({ repas: resultat.rows.map(formaterLignePlanning) });
      } catch (error) {
        console.error("Erreur chargement planning:", error);
        res.status(500).json({
          erreur: "Impossible de charger le planning.",
        });
      }
    }
  );

  routeur.post(
    "/planning",
    verifierConnexion,
    async (req, res) => {
      const utilisateurId = req.session.utilisateurId;
      const parsed = analyserRecetteId(req.body?.recetteId);
      const dateRepas = String(req.body?.dateRepas || "").trim();
      const momentRepas = String(req.body?.momentRepas || "souper")
        .trim()
        .toLowerCase();
      const note =
        req.body?.note !== undefined && req.body?.note !== null
          ? String(req.body.note).trim()
          : "";

      const momentsValides = ["déjeuner", "dîner", "souper", "collation"];

      if (!parsed) {
        return res.status(400).json({
          erreur: "Recette invalide.",
        });
      }

      if (!/^\d{4}-\d{2}-\d{2}$/.test(dateRepas)) {
        return res.status(400).json({
          erreur: "Veuillez choisir une date valide.",
        });
      }

      if (!momentsValides.includes(momentRepas)) {
        return res.status(400).json({
          erreur: "Moment de repas invalide.",
        });
      }

      try {
        if (parsed.type === "perso") {
          const checkPerso = await db.query(
            `
            SELECT DISTINCT r.id
            FROM recette r
            LEFT JOIN recette_partage rp ON rp.recette_id = r.id
            LEFT JOIN membre_cuisine mc
              ON mc.cuisine_id = rp.cuisine_id
              AND mc.utilisateur_id = $2
            WHERE r.id = $1
              AND (r.createur_id = $2 OR mc.utilisateur_id IS NOT NULL)
            `,
            [parsed.persoId, utilisateurId]
          );
          if (checkPerso.rows.length === 0) {
            return res.status(404).json({
              erreur: "Recette introuvable ou inaccessible.",
            });
          }
        } else {
          const existeCat = catalogue.some(
            (c) => c.id === parsed.catalogueId
          );
          if (!existeCat) {
            return res.status(404).json({
              erreur: "Recette introuvable dans le catalogue.",
            });
          }
        }

        const ins = await db.query(
          `
          INSERT INTO repas_planifie (
            utilisateur_id,
            recette_catalogue_id,
            recette_perso_id,
            date_repas,
            moment_repas,
            note
          )
          VALUES ($1, $2, $3, $4, $5, $6)
          RETURNING id, recette_catalogue_id, recette_perso_id, TO_CHAR(date_repas, 'YYYY-MM-DD') AS date_repas, moment_repas, note
          `,
          [
            utilisateurId,
            parsed.catalogueId,
            parsed.persoId,
            dateRepas,
            momentRepas,
            note || null,
          ]
        );

        const row = ins.rows[0];
        let persoInfo = null;
        if (row.recette_perso_id) {
          const pRes = await db.query(
            "SELECT nom, portions, duree_minutes FROM recette WHERE id = $1",
            [row.recette_perso_id]
          );
          persoInfo = pRes.rows[0] || null;
        }

        res.status(201).json({
          repas: formaterLignePlanning({
            ...row,
            perso_nom: persoInfo?.nom,
            perso_portions: persoInfo?.portions,
            perso_duree: persoInfo?.duree_minutes,
          }),
        });
      } catch (error) {
        console.error("Erreur ajout planning:", error);
        res.status(500).json({
          erreur: "Impossible de planifier ce repas.",
        });
      }
    }
  );

  routeur.put(
    "/planning/:id",
    verifierConnexion,
    async (req, res) => {
      const utilisateurId = req.session.utilisateurId;
      const idNum = Number(req.params.id);

      if (!Number.isInteger(idNum) || idNum <= 0) {
        return res.status(400).json({
          erreur: "Identifiant invalide.",
        });
      }

      try {
        const existRes = await db.query(
          `
          SELECT id, recette_catalogue_id, recette_perso_id, TO_CHAR(date_repas, 'YYYY-MM-DD') AS date_repas, moment_repas, note
          FROM repas_planifie
          WHERE id = $1 AND utilisateur_id = $2
          `,
          [idNum, utilisateurId]
        );
        const existant = existRes.rows[0];
        if (!existant) {
          return res.status(404).json({
            erreur: "Repas planifié introuvable.",
          });
        }

        const dateRepas =
          req.body?.dateRepas !== undefined
            ? String(req.body.dateRepas).trim()
            : existant.date_repas;
        const momentRepas =
          req.body?.momentRepas !== undefined
            ? String(req.body.momentRepas).trim().toLowerCase()
            : existant.moment_repas;
        const note =
          req.body?.note !== undefined
            ? String(req.body.note).trim()
            : (existant.note || "");

        const momentsValides = ["déjeuner", "dîner", "souper", "collation"];
        if (!/^\d{4}-\d{2}-\d{2}$/.test(dateRepas)) {
          return res.status(400).json({
            erreur: "Date invalide.",
          });
        }
        if (!momentsValides.includes(momentRepas)) {
          return res.status(400).json({
            erreur: "Moment de repas invalide.",
          });
        }

        const maj = await db.query(
          `
          UPDATE repas_planifie
          SET date_repas = $1, moment_repas = $2, note = $3
          WHERE id = $4 AND utilisateur_id = $5
          RETURNING id, recette_catalogue_id, recette_perso_id, TO_CHAR(date_repas, 'YYYY-MM-DD') AS date_repas, moment_repas, note
          `,
          [dateRepas, momentRepas, note || null, idNum, utilisateurId]
        );

        const row = maj.rows[0];
        let persoInfo = null;
        if (row.recette_perso_id) {
          const pRes = await db.query(
            "SELECT nom, portions, duree_minutes FROM recette WHERE id = $1",
            [row.recette_perso_id]
          );
          persoInfo = pRes.rows[0] || null;
        }

        res.json({
          repas: formaterLignePlanning({
            ...row,
            perso_nom: persoInfo?.nom,
            perso_portions: persoInfo?.portions,
            perso_duree: persoInfo?.duree_minutes,
          }),
        });
      } catch (error) {
        console.error("Erreur modification planning:", error);
        res.status(500).json({
          erreur: "Impossible de modifier ce repas planifié.",
        });
      }
    }
  );

  routeur.delete(
    "/planning/:id",
    verifierConnexion,
    async (req, res) => {
      const utilisateurId = req.session.utilisateurId;
      const idNum = Number(req.params.id);

      if (!Number.isInteger(idNum) || idNum <= 0) {
        return res.status(400).json({
          erreur: "Identifiant invalide.",
        });
      }

      try {
        const del = await db.query(
          `
          DELETE FROM repas_planifie
          WHERE id = $1 AND utilisateur_id = $2
          RETURNING id
          `,
          [idNum, utilisateurId]
        );

        if (del.rows.length === 0) {
          return res.status(404).json({
            erreur: "Repas planifié introuvable.",
          });
        }

        res.json({ supprime: true });
      } catch (error) {
        console.error("Erreur suppression planning:", error);
        res.status(500).json({
          erreur: "Impossible de retirer ce repas du planning.",
        });
      }
    }
  );

  return routeur;
}