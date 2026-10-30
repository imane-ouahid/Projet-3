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


  function verifierConnexion(req,res,next){
    if(!req.session?.utilisateurId){
      return res.status(401).json({
        erreur:"Authentification requise."
      });
    }
    next();
  }

  function nettoyerIngredients(texte){

    if(!texte){
      return [];
    }

    return texte
      .split(";")
      .map(i=>i.trim())
      .filter(Boolean)
      .map(i=>({

        nom:i,
        quantite:"",
        unite:""

      }));
  }

  function convertirRecette(recette){
    return {
      id: recette.id,
      nom:
        recette.Title || "Recette sans nom",

      categorie:
        recette.Categories || "Autre",

      portions:
        recette.Servings || "Non précisé",

      dureeMinutes:null,
      difficulte:"Facile",

      description:
        recette.Description || "",

      ingredients:
        nettoyerIngredients(
          recette.Ingredients
        )
    };
  }


  function correspondAvecInventaire(
    recette,
    inventaire
  ){

    const texte =
      recette.Ingredients
      ?.toLowerCase() || "";

    return inventaire.some(
      ingredient => {
        const nom =
          ingredient.nom.toLowerCase();
        return texte.includes(nom);
      }
    );
  }

  routeur.get(
    "/recettes",
    verifierConnexion,
    async(req,res)=>{
      let resultat = [...recettes];
      if(req.query.inventaire === "true"){

        try {
          const inventaire =
            await db.query(
              `
              SELECT ingredient.nom

              FROM ingredient

              JOIN membre_cuisine
              ON membre_cuisine.cuisine_id = ingredient.cuisine_id

              WHERE membre_cuisine.utilisateur_id = $1
              `,
              [
                req.session.utilisateurId
              ]
            );

          resultat =
            resultat.filter(
              recette =>
                correspondAvecInventaire(
                  recette,
                  inventaire.rows
                )
            );

        } catch(error){
          console.error(
            "Erreur inventaire recette:",
            error
          );
          return res.status(500).json({
            erreur:
              "Erreur lors du chargement des recettes selon inventaire."
          });
        }
      }
      res.json({

        recettes:
          resultat.map(convertirRecette),
        total:
          resultat.length
      });
    }
  );

  routeur.get(
    "/recettes/:id",
    verifierConnexion,
    (req,res)=>{
      const id =
        Number(req.params.id);

      const recette =
        recettes.find(
          r=>r.id === id
        );

      if(!recette){
        return res.status(404).json({
          erreur:
          "Cette recette n'existe pas."
        });
      }

      res.json(
        convertirRecette(recette)
      );
    }
  );

  return routeur;

}
