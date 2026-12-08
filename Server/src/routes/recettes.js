import { Router } from "express";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { db } from "../db.js";

export function creerRouteurRecettes() {
  const routeur = Router();
  const __filename = fileURLToPath(import.meta.url);
  const __dirname = path.dirname(__filename);
  const recettesPath = path.join(
    __dirname,
    "../../data/recipes.json"
  );

  let recettes = [];

  try {
    const fichier = fs.readFileSync(
      recettesPath,
      "utf-8"
    );

    recettes = JSON.parse(fichier);
    recettes = recettes.map((recette, index) => ({
      id: index + 1,
      ...recette
    }));

    console.log(
      `${recettes.length} recettes chargées`
    );
  } catch (erreur) {
    console.error(
      "Erreur chargement recipes.json :",
      erreur
    );
  }

  function verifierConnexion(req, res, next) {
    if (!req.session?.utilisateurId) {
      return res.status(401).json({
        erreur: "Authentification requise."
      });
    }
    next();
  }

  function nettoyerIngredients(texte) {
    if (!texte) {
      return [];
    }

    return texte
      .split(";")
      .map((i) => i.trim())
      .filter(Boolean)
      .map((i) => ({
        nom: i,
        quantite: "",
        unite: ""
      }));
  }

  function convertirRecette(recette) {
    return {
      id: recette.id,
      nom: recette.Title || "Recette sans nom",
      categorie: recette.Categories || "Autre",
      portions: recette.Servings || "Non précisé",
      dureeMinutes: null,
      difficulte: "Facile",
      description: recette.Description || "",
      ingredients: nettoyerIngredients(
        recette.Ingredients
      )
    };
  }

  function correspondAvecInventaire(recette, inventaire) {
    const texte = recette.Ingredients?.toLowerCase() || "";

    return inventaire.some((ingredient) => {
      const nom = ingredient.nom.toLowerCase();
      return texte.includes(nom);
    });
  }

  async function verifierCuisineMembre(utilisateurId, cuisineId) {
    const idNum = Number(cuisineId);
    if (!Number.isInteger(idNum) || idNum <= 0) {
      return { erreur: "Cuisine invalide.", statut: 400 };
    }

    const resultat = await db.query(
      `
      SELECT c.id, c.nom, c.type
      FROM cuisine c
      JOIN membre_cuisine mc ON mc.cuisine_id = c.id
      WHERE c.id = $1 AND mc.utilisateur_id = $2
      `,
      [idNum, utilisateurId]
    );

    const cuisine = resultat.rows[0];
    if (!cuisine) {
      return { erreur: "Vous ne faites pas partie de cette cuisine.", statut: 403 };
    }

    return { cuisine };
  }

  async function filtrerCuisinesPartageesValides(utilisateurId, cuisineIds) {
    if (!Array.isArray(cuisineIds) || cuisineIds.length === 0) {
      return [];
    }

    const idsUniques = [
      ...new Set(
        cuisineIds
          .map((id) => Number(id))
          .filter((id) => Number.isInteger(id) && id > 0)
      )
    ];

    if (idsUniques.length === 0) {
      return [];
    }

    const res = await db.query(
      `
      SELECT c.id, c.nom
      FROM cuisine c
      JOIN membre_cuisine mc ON mc.cuisine_id = c.id
      WHERE c.id = ANY($1::int[])
        AND c.type = 'partagee'
        AND mc.utilisateur_id = $2
      `,
      [idsUniques, utilisateurId]
    );

    return res.rows;
  }

  async function chargerIngredientsParRecettes(recetteIds) {
    if (recetteIds.length === 0) {
      return new Map();
    }

    const res = await db.query(
      `
      SELECT id, recette_id, nom, quantite, unite
      FROM recette_ingredient
      WHERE recette_id = ANY($1::int[])
      ORDER BY id ASC
      `,
      [recetteIds]
    );

    const map = new Map();
    for (const row of res.rows) {
      if (!map.has(row.recette_id)) {
        map.set(row.recette_id, []);
      }
      map.get(row.recette_id).push({
        id: row.id,
        nom: row.nom,
        quantite: row.quantite,
        unite: row.unite || ""
      });
    }
    return map;
  }

  async function chargerPartagesParRecettes(recetteIds) {
    if (recetteIds.length === 0) {
      return new Map();
    }

    const res = await db.query(
      `
      SELECT rp.recette_id, c.id AS cuisine_id, c.nom AS cuisine_nom
      FROM recette_partage rp
      JOIN cuisine c ON c.id = rp.cuisine_id
      WHERE rp.recette_id = ANY($1::int[])
      ORDER BY c.nom ASC
      `,
      [recetteIds]
    );

    const map = new Map();
    for (const row of res.rows) {
      if (!map.has(row.recette_id)) {
        map.set(row.recette_id, []);
      }
      map.get(row.recette_id).push({
        id: row.cuisine_id,
        nom: row.cuisine_nom
      });
    }
    return map;
  }

  function formaterRecettePerso(
    ligne,
    ingredients,
    partages,
    utilisateurId
  ) {
    const estCreateur = ligne.createur_id === utilisateurId;
    const estPartagee = Array.isArray(partages) && partages.length > 0;

    return {
      id: `perso-${ligne.id}`,
      rawId: ligne.id,
      source: "perso",
      createurId: ligne.createur_id,
      createurNom: ligne.createur_nom || "Membre",
      estCreateur,
      cuisineOrigineId: ligne.cuisine_origine_id,
      cuisineOrigineNom: ligne.cuisine_origine_nom || null,
      partages: partages || [],
      visibilite: estPartagee ? "partagee" : "privee",
      nom: ligne.nom,
      categorie: estPartagee
        ? partages.map((p) => p.nom).join(", ")
        : (ligne.cuisine_origine_nom || "Privée"),
      description: ligne.description || "",
      portions: ligne.portions || "Non précisé",
      dureeMinutes: ligne.duree_minutes,
      difficulte: ligne.difficulte || "Facile",
      etapes: ligne.etapes || "",
      ingredients
    };
  }

  routeur.get(
    "/recettes/mes-recettes",
    verifierConnexion,
    async (req, res) => {
      const utilisateurId = req.session.utilisateurId;

      try {
        const resultat = await db.query(
          `
          SELECT DISTINCT
            r.id,
            r.createur_id,
            r.cuisine_origine_id,
            r.nom,
            r.description,
            r.portions,
            r.duree_minutes,
            r.difficulte,
            r.etapes,
            u.nom AS createur_nom,
            co.nom AS cuisine_origine_nom
          FROM recette r
          LEFT JOIN utilisateur u ON u.id = r.createur_id
          LEFT JOIN cuisine co ON co.id = r.cuisine_origine_id
          LEFT JOIN recette_partage rp ON rp.recette_id = r.id
          LEFT JOIN membre_cuisine mc
            ON mc.cuisine_id = rp.cuisine_id
            AND mc.utilisateur_id = $1
          WHERE r.createur_id = $1
             OR mc.utilisateur_id IS NOT NULL
          ORDER BY r.id DESC
          `,
          [utilisateurId]
        );

        const ids = resultat.rows.map((r) => r.id);
        const [mapIngredients, mapPartages] = await Promise.all([
          chargerIngredientsParRecettes(ids),
          chargerPartagesParRecettes(ids)
        ]);

        const recettesPerso = resultat.rows.map((ligne) =>
          formaterRecettePerso(
            ligne,
            mapIngredients.get(ligne.id) || [],
            mapPartages.get(ligne.id) || [],
            utilisateurId
          )
        );

        res.json({ recettes: recettesPerso });
      } catch (error) {
        console.error("Erreur mes-recettes:", error);
        res.status(500).json({
          erreur: "Erreur lors du chargement de vos recettes."
        });
      }
    }
  );

  routeur.get(
    "/recettes/perso/:id",
    verifierConnexion,
    async (req, res) => {
      const utilisateurId = req.session.utilisateurId;
      const idNum = Number(String(req.params.id).replace(/^perso-/, ""));

      if (!Number.isInteger(idNum) || idNum <= 0) {
        return res.status(400).json({
          erreur: "Identifiant de recette invalide."
        });
      }

      try {
        const resultat = await db.query(
          `
          SELECT
            r.id,
            r.createur_id,
            r.cuisine_origine_id,
            r.nom,
            r.description,
            r.portions,
            r.duree_minutes,
            r.difficulte,
            r.etapes,
            u.nom AS createur_nom,
            co.nom AS cuisine_origine_nom
          FROM recette r
          LEFT JOIN utilisateur u ON u.id = r.createur_id
          LEFT JOIN cuisine co ON co.id = r.cuisine_origine_id
          WHERE r.id = $1
          `,
          [idNum]
        );

        const ligne = resultat.rows[0];
        if (!ligne) {
          return res.status(404).json({
            erreur: "Cette recette n'existe pas."
          });
        }

        const [mapIngredients, mapPartages] = await Promise.all([
          chargerIngredientsParRecettes([ligne.id]),
          chargerPartagesParRecettes([ligne.id])
        ]);
        const partages = mapPartages.get(ligne.id) || [];

        let autorise = ligne.createur_id === utilisateurId;
        if (!autorise && partages.length > 0) {
          const idsPartages = partages.map((p) => p.id);
          const membre = await db.query(
            `
            SELECT 1 FROM membre_cuisine
            WHERE cuisine_id = ANY($1::int[]) AND utilisateur_id = $2
            `,
            [idsPartages, utilisateurId]
          );
          autorise = membre.rows.length > 0;
        }

        if (!autorise) {
          return res.status(403).json({
            erreur: "Accès refusé à cette recette."
          });
        }

        res.json(
          formaterRecettePerso(
            ligne,
            mapIngredients.get(ligne.id) || [],
            partages,
            utilisateurId
          )
        );
      } catch (error) {
        console.error("Erreur detail recette perso:", error);
        res.status(500).json({
          erreur: "Erreur lors du chargement de la recette."
        });
      }
    }
  );

  routeur.post(
    "/recettes",
    verifierConnexion,
    async (req, res) => {
      const utilisateurId = req.session.utilisateurId;
      const nom = String(req.body?.nom || "").trim();
      const description = String(req.body?.description || "").trim();
      const etapes = String(req.body?.etapes || "").trim();
      const difficulte = String(req.body?.difficulte || "Facile").trim() || "Facile";
      const portions = req.body?.portions ? Number(req.body.portions) : null;
      const dureeMinutes = req.body?.dureeMinutes ? Number(req.body.dureeMinutes) : null;
      const ingredients = Array.isArray(req.body?.ingredients) ? req.body.ingredients : [];

      if (!nom || !etapes) {
        return res.status(400).json({
          erreur: "Le nom et les étapes de préparation sont obligatoires."
        });
      }

      let cuisineOrigineId = null;
      let cuisineOrigineNom = null;

      if (req.body?.cuisineOrigineId) {
        const verif = await verifierCuisineMembre(
          utilisateurId,
          req.body.cuisineOrigineId
        );
        if (verif.erreur) {
          return res.status(verif.statut).json({ erreur: verif.erreur });
        }
        cuisineOrigineId = verif.cuisine.id;
        cuisineOrigineNom = verif.cuisine.nom;
      }

      const cuisinesPartageesIds = Array.isArray(req.body?.cuisinesPartageesIds)
        ? req.body.cuisinesPartageesIds
        : [];
      const partagesValides = await filtrerCuisinesPartageesValides(
        utilisateurId,
        cuisinesPartageesIds
      );

      const client = await db.connect();
      try {
        await client.query("BEGIN");

        const insertRecette = await client.query(
          `
          INSERT INTO recette (
            createur_id,
            cuisine_origine_id,
            nom,
            description,
            portions,
            duree_minutes,
            difficulte,
            etapes
          )
          VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
          RETURNING *
          `,
          [
            utilisateurId,
            cuisineOrigineId,
            nom,
            description || null,
            Number.isFinite(portions) && portions > 0 ? portions : null,
            Number.isFinite(dureeMinutes) && dureeMinutes > 0 ? dureeMinutes : null,
            difficulte,
            etapes
          ]
        );

        const creee = insertRecette.rows[0];

        for (const p of partagesValides) {
          await client.query(
            `
            INSERT INTO recette_partage (recette_id, cuisine_id)
            VALUES ($1, $2)
            ON CONFLICT DO NOTHING
            `,
            [creee.id, p.id]
          );
        }

        const ingredientsInseres = [];
        for (const ing of ingredients) {
          const nomIng = String(ing?.nom || "").trim();
          if (!nomIng) continue;
          const qteNum =
            ing?.quantite !== "" && ing?.quantite !== null && ing?.quantite !== undefined
              ? Number(ing.quantite)
              : null;
          const uniteStr = String(ing?.unite || "").trim() || null;

          const resIng = await client.query(
            `
            INSERT INTO recette_ingredient (recette_id, nom, quantite, unite)
            VALUES ($1, $2, $3, $4)
            RETURNING id, nom, quantite, unite
            `,
            [
              creee.id,
              nomIng,
              Number.isFinite(qteNum) && qteNum >= 0 ? qteNum : null,
              uniteStr
            ]
          );
          ingredientsInseres.push({
            id: resIng.rows[0].id,
            nom: resIng.rows[0].nom,
            quantite: resIng.rows[0].quantite,
            unite: resIng.rows[0].unite || ""
          });
        }

        await client.query("COMMIT");

        const uRes = await db.query(
          "SELECT nom FROM utilisateur WHERE id = $1",
          [utilisateurId]
        );

        res.status(201).json({
          recette: formaterRecettePerso(
            {
              ...creee,
              createur_nom: uRes.rows[0]?.nom || "Moi",
              cuisine_origine_nom: cuisineOrigineNom
            },
            ingredientsInseres,
            partagesValides,
            utilisateurId
          )
        });
      } catch (error) {
        await client.query("ROLLBACK");
        console.error("Erreur creation recette:", error);
        res.status(500).json({
          erreur: "Impossible de créer la recette."
        });
      } finally {
        client.release();
      }
    }
  );

  routeur.put(
    "/recettes/:id",
    verifierConnexion,
    async (req, res) => {
      const utilisateurId = req.session.utilisateurId;
      const idNum = Number(String(req.params.id).replace(/^perso-/, ""));

      if (!Number.isInteger(idNum) || idNum <= 0) {
        return res.status(400).json({
          erreur: "Identifiant de recette invalide."
        });
      }

      try {
        const existRes = await db.query(
          "SELECT * FROM recette WHERE id = $1",
          [idNum]
        );
        const existante = existRes.rows[0];

        if (!existante) {
          return res.status(404).json({
            erreur: "Cette recette n'existe pas."
          });
        }

        if (existante.createur_id !== utilisateurId) {
          return res.status(403).json({
            erreur: "Seul le créateur peut modifier cette recette."
          });
        }

        const nom = req.body?.nom !== undefined
          ? String(req.body.nom).trim()
          : existante.nom;
        const description = req.body?.description !== undefined
          ? String(req.body.description).trim()
          : (existante.description || "");
        const etapes = req.body?.etapes !== undefined
          ? String(req.body.etapes).trim()
          : existante.etapes;
        const difficulte = req.body?.difficulte !== undefined
          ? String(req.body.difficulte).trim() || "Facile"
          : existante.difficulte;
        const portions = req.body?.portions !== undefined
          ? (req.body.portions ? Number(req.body.portions) : null)
          : existante.portions;
        const dureeMinutes = req.body?.dureeMinutes !== undefined
          ? (req.body.dureeMinutes ? Number(req.body.dureeMinutes) : null)
          : existante.duree_minutes;

        if (!nom || !etapes) {
          return res.status(400).json({
            erreur: "Le nom et les étapes de préparation sont obligatoires."
          });
        }

        let cuisineOrigineId = existante.cuisine_origine_id;
        if (req.body?.cuisineOrigineId !== undefined) {
          if (req.body.cuisineOrigineId === null || req.body.cuisineOrigineId === "") {
            cuisineOrigineId = null;
          } else {
            const verif = await verifierCuisineMembre(
              utilisateurId,
              req.body.cuisineOrigineId
            );
            if (verif.erreur) {
              return res.status(verif.statut).json({ erreur: verif.erreur });
            }
            cuisineOrigineId = verif.cuisine.id;
          }
        }

        const aMiseAJourPartages = Array.isArray(req.body?.cuisinesPartageesIds);
        const partagesCibles = aMiseAJourPartages
          ? await filtrerCuisinesPartageesValides(
              utilisateurId,
              req.body.cuisinesPartageesIds
            )
          : null;

        const client = await db.connect();
        try {
          await client.query("BEGIN");

          const majRes = await client.query(
            `
            UPDATE recette
            SET
              cuisine_origine_id = $1,
              nom = $2,
              description = $3,
              portions = $4,
              duree_minutes = $5,
              difficulte = $6,
              etapes = $7
            WHERE id = $8
            RETURNING *
            `,
            [
              cuisineOrigineId,
              nom,
              description || null,
              Number.isFinite(portions) && portions > 0 ? portions : null,
              Number.isFinite(dureeMinutes) && dureeMinutes > 0 ? dureeMinutes : null,
              difficulte,
              etapes,
              idNum
            ]
          );

          if (aMiseAJourPartages) {
            await client.query(
              "DELETE FROM recette_partage WHERE recette_id = $1",
              [idNum]
            );
            for (const p of partagesCibles) {
              await client.query(
                `
                INSERT INTO recette_partage (recette_id, cuisine_id)
                VALUES ($1, $2)
                ON CONFLICT DO NOTHING
                `,
                [idNum, p.id]
              );
            }
          }

          let ingredientsFinal = [];
          if (Array.isArray(req.body?.ingredients)) {
            await client.query(
              "DELETE FROM recette_ingredient WHERE recette_id = $1",
              [idNum]
            );

            for (const ing of req.body.ingredients) {
              const nomIng = String(ing?.nom || "").trim();
              if (!nomIng) continue;
              const qteNum =
                ing?.quantite !== "" && ing?.quantite !== null && ing?.quantite !== undefined
                  ? Number(ing.quantite)
                  : null;
              const uniteStr = String(ing?.unite || "").trim() || null;

              const resIng = await client.query(
                `
                INSERT INTO recette_ingredient (recette_id, nom, quantite, unite)
                VALUES ($1, $2, $3, $4)
                RETURNING id, nom, quantite, unite
                `,
                [
                  idNum,
                  nomIng,
                  Number.isFinite(qteNum) && qteNum >= 0 ? qteNum : null,
                  uniteStr
                ]
              );
              ingredientsFinal.push({
                id: resIng.rows[0].id,
                nom: resIng.rows[0].nom,
                quantite: resIng.rows[0].quantite,
                unite: resIng.rows[0].unite || ""
              });
            }
          } else {
            const mapIng = await chargerIngredientsParRecettes([idNum]);
            ingredientsFinal = mapIng.get(idNum) || [];
          }

          await client.query("COMMIT");

          const [mapPartages, uRes, coRes] = await Promise.all([
            chargerPartagesParRecettes([idNum]),
            db.query("SELECT nom FROM utilisateur WHERE id = $1", [utilisateurId]),
            cuisineOrigineId
              ? db.query("SELECT nom FROM cuisine WHERE id = $1", [cuisineOrigineId])
              : Promise.resolve({ rows: [] })
          ]);

          res.json({
            recette: formaterRecettePerso(
              {
                ...majRes.rows[0],
                createur_nom: uRes.rows[0]?.nom || "Moi",
                cuisine_origine_nom: coRes.rows[0]?.nom || null
              },
              ingredientsFinal,
              mapPartages.get(idNum) || [],
              utilisateurId
            )
          });
        } catch (error) {
          await client.query("ROLLBACK");
          throw error;
        } finally {
          client.release();
        }
      } catch (error) {
        console.error("Erreur modification recette:", error);
        res.status(500).json({
          erreur: "Impossible de modifier la recette."
        });
      }
    }
  );

  routeur.delete(
    "/recettes/:id",
    verifierConnexion,
    async (req, res) => {
      const utilisateurId = req.session.utilisateurId;
      const idNum = Number(String(req.params.id).replace(/^perso-/, ""));

      if (!Number.isInteger(idNum) || idNum <= 0) {
        return res.status(400).json({
          erreur: "Identifiant de recette invalide."
        });
      }

      try {
        const existRes = await db.query(
          "SELECT createur_id FROM recette WHERE id = $1",
          [idNum]
        );
        const existante = existRes.rows[0];

        if (!existante) {
          return res.status(404).json({
            erreur: "Cette recette n'existe pas."
          });
        }

        if (existante.createur_id !== utilisateurId) {
          return res.status(403).json({
            erreur: "Seul le créateur peut supprimer cette recette."
          });
        }

        await db.query("DELETE FROM recette WHERE id = $1", [idNum]);
        res.json({ supprime: true });
      } catch (error) {
        console.error("Erreur suppression recette:", error);
        res.status(500).json({
          erreur: "Impossible de supprimer cette recette."
        });
      }
    }
  );

  routeur.get(
    "/recettes",
    verifierConnexion,
    async (req, res) => {
      let resultatCatalogue = [...recettes];
      let recettesPersoFiltrees = [];

      if (req.query.inventaire === "true") {
        try {
          const inventaire = await db.query(
            `
            SELECT ingredient.nom
            FROM ingredient
            JOIN membre_cuisine
            ON membre_cuisine.cuisine_id = ingredient.cuisine_id
            WHERE membre_cuisine.utilisateur_id = $1
            `,
            [req.session.utilisateurId]
          );

          resultatCatalogue = resultatCatalogue.filter((recette) =>
            correspondAvecInventaire(recette, inventaire.rows)
          );

          if (inventaire.rows.length > 0) {
            const resPerso = await db.query(
              `
              SELECT DISTINCT
                r.id,
                r.createur_id,
                r.cuisine_origine_id,
                r.nom,
                r.description,
                r.portions,
                r.duree_minutes,
                r.difficulte,
                r.etapes,
                u.nom AS createur_nom,
                co.nom AS cuisine_origine_nom
              FROM recette r
              LEFT JOIN utilisateur u ON u.id = r.createur_id
              LEFT JOIN cuisine co ON co.id = r.cuisine_origine_id
              LEFT JOIN recette_partage rp ON rp.recette_id = r.id
              LEFT JOIN membre_cuisine mc
                ON mc.cuisine_id = rp.cuisine_id
                AND mc.utilisateur_id = $1
              WHERE r.createur_id = $1
                 OR mc.utilisateur_id IS NOT NULL
              ORDER BY r.id DESC
              `,
              [req.session.utilisateurId]
            );

            const ids = resPerso.rows.map((r) => r.id);
            const [mapIngredients, mapPartages] = await Promise.all([
              chargerIngredientsParRecettes(ids),
              chargerPartagesParRecettes(ids)
            ]);

            const nomsInventaire = inventaire.rows
              .map((i) => String(i.nom || "").toLowerCase().trim())
              .filter(Boolean);

            recettesPersoFiltrees = resPerso.rows
              .map((ligne) =>
                formaterRecettePerso(
                  ligne,
                  mapIngredients.get(ligne.id) || [],
                  mapPartages.get(ligne.id) || [],
                  req.session.utilisateurId
                )
              )
              .filter((recette) => {
                const texteIng = Array.isArray(recette.ingredients)
                  ? recette.ingredients
                      .map((ing) => String(ing.nom || "").toLowerCase())
                      .join(" ")
                  : "";
                return nomsInventaire.some((nomIng) => texteIng.includes(nomIng));
              });
          }
        } catch (error) {
          console.error("Erreur inventaire recette:", error);
          return res.status(500).json({
            erreur:
              "Erreur lors du chargement des recettes selon inventaire."
          });
        }
      }

      res.json({
        recettes: resultatCatalogue.map(convertirRecette),
        recettesPerso: recettesPersoFiltrees,
        total: resultatCatalogue.length + recettesPersoFiltrees.length
      });
    }
  );

  routeur.get(
    "/recettes/:id",
    verifierConnexion,
    (req, res) => {
      const id = Number(req.params.id);

      const recette = recettes.find((r) => r.id === id);

      if (!recette) {
        return res.status(404).json({
          erreur: "Cette recette n'existe pas."
        });
      }

      res.json(convertirRecette(recette));
    }
  );

  return routeur;
}
