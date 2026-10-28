import { useEffect, useState } from "react";

export default function Recettes({ onNavigate, onOuvrirRecette }) {
  const [recettes, setRecettes] = useState([]);
  const [erreur, setErreur] = useState("");

  useEffect(() => {
    async function charger() {
      try {
        const reponse = await fetch("http://localhost:3001/api/recettes", {
          credentials: "include",
        });
        if (!reponse.ok) {
          throw new Error("Impossible de récupérer les recettes.");
        }
        setRecettes(await reponse.json());
        setErreur("");
      } catch (err) {
        console.error(err);
        setErreur(err.message);
      }
    }
    charger();
  }, []);

  return (
    <div className="rc-wrap rc-page">
      <div className="rc-row-between rc-mb-24">
        <div>
          <p className="rc-kicker">Catalogue</p>
          <h1 className="rc-title">Recettes</h1>
          <p className="rc-subtitle rc-mt-8">Consultez les recettes et leurs étapes de préparation.</p>
        </div>
      </div>

      {erreur ? <div className="rc-alert rc-alert--error rc-mb-16">{erreur}</div> : null}

      {recettes.length === 0 && !erreur ? (
        <div className="rc-empty">
          <div className="rc-icon-box rc-icon-box--lg" style={{ margin: "0 auto 16px" }}>
            🍝
          </div>
          <h3 style={{ margin: "0 0 8px" }}>Aucune recette</h3>
          <p className="rc-muted">Le catalogue est vide.</p>
        </div>
      ) : (
        <div className="rc-grid rc-grid-3">
          {recettes.map((recette) => (
            <article className="rc-card rc-recipe rc-card--hover" key={recette.id}>
              <div className="rc-recipe__cover">🍳</div>
              <div className="rc-recipe__body">
                <h3 style={{ margin: "8px 0 6px" }}>{recette.nom}</h3>
                <p className="rc-tiny">
                  {recette.portions} portions · {recette.dureeMinutes} min · {recette.difficulte}
                </p>
                <p className="rc-muted rc-mt-8">{recette.description}</p>
                <button
                  className="rc-btn rc-btn--soft rc-w-full rc-mt-16"
                  type="button"
                  onClick={() => onOuvrirRecette(recette.id)}
                >
                  Voir la recette
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
