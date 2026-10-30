import { useEffect, useState } from "react";

function normaliserIngredients(ingredients) {

  if (!ingredients) {
    return [];
  }

  if (Array.isArray(ingredients)) {
    return ingredients;
  }

  if (typeof ingredients === "string") {

    return ingredients
      .split(";")
      .map((item) => item.trim())
      .filter(Boolean)
      .map((item) => ({
        nom: item,
        quantite: "",
        unite: ""
      }));
  }
  return [];
}


function decouperPreparation(description) {

  if (!description) {
    return [];
  }
  return description
    .split(".")
    .map((etape) => etape.trim())
    .filter(Boolean);

}

export default function RecetteDetail({
  onNavigate,
  recetteId
}) {

  const [recette, setRecette] = useState(null);
  const [erreur, setErreur] = useState("");


  useEffect(() => {
    async function chargerRecette() {
      try {
        const response = await fetch(
          `/api/recettes/${recetteId}`,
          {
            credentials: "include"
          }
        );

        if (!response.ok) {
          throw new Error(
            "Impossible de charger la recette."
          );
        }

        const data = await response.json();
        setRecette(data);
        setErreur("");

      } catch(error) {

        console.error(error);
        setErreur(error.message);

      }
    }

    chargerRecette();

  }, [recetteId]);


  if(erreur) {
    return (
      <div className="rc-wrap rc-page">
        <div className="rc-alert rc-alert--error">
          {erreur}
        </div>
      </div>
    );
  }

  if(!recette) {
    return (
      <div className="rc-wrap rc-page">
        <p className="rc-muted">
          Chargement de la recette...
        </p>
      </div>
    );
  }

  const ingredients =
    normaliserIngredients(
      recette.ingredients
    );

  const preparation =
    decouperPreparation(
      recette.description
    );

  return (

    <div className="rc-wrap rc-page">
      <button
        className="rc-btn rc-btn--ghost rc-mb-16"
        onClick={() => onNavigate("recettes")}
      >
        ← Retour aux recettes
      </button>


      <article className="rc-card rc-recipe">
        <div className="rc-recipe__cover big">
          🍳
        </div>

        <div className="rc-recipe__body">
          <span className="rc-badge rc-badge--green">
            {recette.categorie}
          </span>


          <h1 className="rc-title rc-mt-16">
            {recette.nom}
          </h1>

          <p className="rc-subtitle rc-mt-8">
            {recette.description}
          </p>


          <div className="rc-row-wrap rc-mt-16">
            <span className="rc-chip">
              🍽️ {recette.portions} portions
            </span>

            <span className="rc-chip">
              ⭐ {recette.difficulte}
            </span>
          </div>
        </div>

      </article>


      <div className="rc-grid rc-grid-2 rc-mt-24">

        <article className="rc-card">
          <h3>
            🥕 Ingrédients
          </h3>


          <div className="rc-stack rc-stack-12">
            {
              ingredients.map(
                (ingredient,index)=>(
                  <div
                    key={index}
                    className="rc-ingredient"
                  >

                    <p>
                      {ingredient.nom}
                    </p>

                  </div>

                )
              )
            }

            {
              ingredients.length === 0 && (
                <p className="rc-muted">
                  Aucun ingrédient disponible.
                </p>
              )
            }
          </div>
        </article>

        <article className="rc-card">
          <h3>
            👨‍🍳 Préparation
          </h3>

          <ol>
            {
              preparation.map(
                (etape,index)=>(
                  <li
                    key={index}
                    className="rc-mb-8"
                  >
                    {etape}.
                  </li>
                )
              )
            }
          </ol>

          {
            preparation.length === 0 && (

              <p className="rc-muted">

                Aucune étape disponible.

              </p>

            )
          }

        </article>

      </div>


    </div>

  );

}
