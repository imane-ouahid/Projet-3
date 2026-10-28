import { useEffect, useState } from "react";

export default function RecetteDetail({ onNavigate, recetteId }) {
  const [recette, setRecette] = useState(null);
  const [erreur, setErreur] = useState("");

  useEffect(() => {
    async function charger() {
      if (!recetteId) {
        setErreur("Cette recette n’existe pas.");
        return;
      }

      try {
        const reponse = await fetch(`http://localhost:3001/api/recettes/${recetteId}`, {
          credentials: "include",
        });
        if (reponse.status === 404) {
          setRecette(null);
          setErreur("Cette recette n’existe pas.");
          return;
        }
        if (!reponse.ok) {
          throw new Error("Impossible de récupérer la recette.");
        }
        setRecette(await reponse.json());
        setErreur("");
      } catch (err) {
        console.error(err);
        setErreur(err.message);
      }
    }
    charger();
  }, [recetteId]);

  return (
    <div className="rc-wrap rc-page">
      <button className="rc-btn rc-btn--ghost rc-mb-16" type="button" onClick={() => onNavigate("recettes")}>
        ← Recettes
      </button>

      {erreur ? (
        <div className="rc-empty">
          <h3>{erreur}</h3>
        </div>
      ) : !recette ? (
        <p className="rc-muted">Chargement…</p>
      ) : (
        <div className="rc-grid rc-grid-2">
          <article className="rc-card rc-recipe" style={{ padding: 0 }}>
            <div className="rc-recipe__cover" style={{ height: 220, fontSize: 72 }}>
              🍳
            </div>
            <div className="rc-recipe__body">
              <span className="rc-badge rc-badge--green">{recette.difficulte}</span>
              <h1 className="rc-title rc-mt-16">{recette.nom}</h1>
              <p className="rc-subtitle rc-mt-8">{recette.description}</p>
              <div className="rc-row-wrap rc-mt-16">
                <span className="rc-chip">{recette.portions} portions</span>
                <span className="rc-chip">{recette.dureeMinutes} min</span>
              </div>
            </div>
          </article>

          <div className="rc-stack rc-stack-20">
            <article className="rc-card">
              <h3 style={{ marginTop: 0 }}>Ingrédients</h3>
              <div className="rc-stack rc-stack-12">
                {recette.ingredients.map((ingredient) => (
                  <div className="rc-ingredient" key={`${ingredient.nom}-${ingredient.unite}`}>
                    <p style={{ margin: 0, fontWeight: 700 }}>{ingredient.nom}</p>
                    <strong className="rc-ingredient__qty">
                      {ingredient.quantite} {ingredient.unite}
                    </strong>
                  </div>
                ))}
              </div>
            </article>
            <article className="rc-card">
              <h3 style={{ marginTop: 0 }}>Préparation</h3>
              <ol className="rc-muted" style={{ paddingLeft: 18, lineHeight: 1.7 }}>
                {recette.etapes.map((etape) => (
                  <li key={etape}>{etape}</li>
                ))}
              </ol>
            </article>
          </div>
        </div>
      )}
    </div>
  );
}
