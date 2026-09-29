import { useEffect, useState } from "react";

export default function Inventaire({ cuisine }) {
  const [ingredients, setIngredients] = useState([]);
  const [nom, setNom] = useState("");
  const [quantite, setQuantite] = useState("");
  const [unite, setUnite] = useState("");
  const [dateExpiration, setDateExpiration] = useState("");
  const [afficherFormulaire, setAfficherFormulaire] = useState(false);

  useEffect(() => {
    async function chargerIngredients() {
      if (!cuisine) {
        return;
      }

      try {
        const reponse = await fetch(
          `http://localhost:3001/api/cuisines/${cuisine.id}/ingredients`,
          {
            credentials: "include",
          },
        );

        if (!reponse.ok) {
          throw new Error("Impossible de récupérer les ingrédients.");
        }

        const donnees = await reponse.json();

        setIngredients(donnees);
      } catch (erreur) {
        console.error("Erreur :", erreur);
      }
    }

    chargerIngredients();
  }, [cuisine]);

  async function ajouterIngredient(e) {
    e.preventDefault();

    if (!cuisine) {
      return;
    }

    try {
      const reponse = await fetch(
        `http://localhost:3001/api/cuisines/${cuisine.id}/ingredients`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "include",
          body: JSON.stringify({
            nom,
            quantite,
            unite,
            dateExpiration,
          }),
        },
      );

      if (!reponse.ok) {
        throw new Error("Impossible d'ajouter l'ingrédient.");
      }

      const nouvelIngredient = await reponse.json();

      setIngredients([...ingredients, nouvelIngredient]);

      setNom("");
      setQuantite("");
      setUnite("");
      setDateExpiration("");
      setAfficherFormulaire(false);
    } catch (erreur) {
      console.error("Erreur :", erreur);
    }
  }

  async function modifierQuantite(ingredientId, nouvelleQuantite) {
    if (!cuisine) {
      return;
    }

    const quantiteNombre = Number(nouvelleQuantite);

    if (
      nouvelleQuantite === "" ||
      !Number.isFinite(quantiteNombre) ||
      quantiteNombre < 0
    ) {
      alert("La quantité doit être un nombre positif ou égal à 0.");
      return;
    }

    try {
      const reponse = await fetch(
        `http://localhost:3001/api/cuisines/${cuisine.id}/ingredients/${ingredientId}/quantite`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "include",
          body: JSON.stringify({
            quantite: quantiteNombre,
          }),
        },
      );

      if (!reponse.ok) {
        throw new Error("Impossible de modifier la quantité.");
      }

      const ingredientModifie = await reponse.json();

      setIngredients((ingredientsActuels) =>
        ingredientsActuels.map((ingredient) =>
          ingredient.id === ingredientModifie.id
            ? ingredientModifie
            : ingredient,
        ),
      );
    } catch (erreur) {
      console.error("Erreur :", erreur);
      alert("Erreur lors de la modification de la quantité.");
    }
  }

  return (
    <div className="rc-wrap rc-page">
      <div className="rc-row-between rc-mb-24">
        <div>
          <p className="rc-kicker">Inventaire</p>

          <h1 className="rc-title">Inventaire</h1>

          <p className="rc-subtitle rc-mt-8">
            Les ingrédients de votre cuisine apparaîtront ici.
          </p>
        </div>

        <button
          className="rc-btn rc-btn--primary"
          type="button"
          onClick={() => setAfficherFormulaire(true)}
        >
          Ajouter un ingrédient
        </button>
      </div>

      {afficherFormulaire && (
        <form
          className="rc-card rc-card--pad rc-stack rc-stack-20 rc-mb-24"
          onSubmit={ajouterIngredient}
        >
          <label className="rc-field">
            <span className="rc-label">Nom de l'ingrédient</span>

            <input
              className="rc-input"
              type="text"
              value={nom}
              onChange={(e) => setNom(e.target.value)}
              placeholder="Ex. Tomate"
              required
            />
          </label>

          <label className="rc-field">
            <span className="rc-label">Quantité</span>

            <input
              className="rc-input"
              type="number"
              min="0"
              step="0.01"
              value={quantite}
              onChange={(e) => setQuantite(e.target.value)}
              placeholder="Ex. 5"
              required
            />
          </label>

          <label className="rc-field">
            <span className="rc-label">Unité</span>

            <select
              className="rc-input"
              value={unite}
              onChange={(e) => setUnite(e.target.value)}
              required
            >
              <option value="">Choisir une unité</option>
              <option value="unité">Unité</option>
              <option value="g">g</option>
              <option value="kg">kg</option>
              <option value="ml">ml</option>
              <option value="L">L</option>
            </select>
          </label>

          <label className="rc-field">
            <span className="rc-label">Date d'expiration</span>

            <input
              className="rc-input"
              type="date"
              value={dateExpiration}
              onChange={(e) => setDateExpiration(e.target.value)}
              required
            />
          </label>

          <div className="rc-btn-group">
            <button
              className="rc-btn rc-btn--outline"
              type="button"
              onClick={() => setAfficherFormulaire(false)}
            >
              Annuler
            </button>

            <button
              className="rc-btn rc-btn--primary"
              type="submit"
            >
              Ajouter
            </button>
          </div>
        </form>
      )}

      {ingredients.length === 0 ? (
        <div className="rc-empty">
          <div
            className="rc-icon-box rc-icon-box--lg"
            style={{ margin: "0 auto 16px" }}
          >
            🥬
          </div>

          <h3 style={{ margin: "0 0 8px" }}>
            Aucun ingrédient
          </h3>

          <p
            className="rc-muted"
            style={{ maxWidth: 420, margin: "0 auto" }}
          >
            L'inventaire est vide.
          </p>
        </div>
      ) : (
        <div className="rc-stack rc-stack-20">
          {ingredients.map((ingredient) => (
            <div
              className="rc-card rc-card--pad"
              key={ingredient.id}
            >
              <h3>{ingredient.nom}</h3>

              <div className="rc-field">
                <span className="rc-label">Quantité</span>

                <div className="rc-btn-group">
                  <input
                    className="rc-input"
                    type="number"
                    min="0"
                    step="0.01"
                    defaultValue={ingredient.quantite}
                    id={`quantite-${ingredient.id}`}
                  />

                  <span className="rc-muted">
                    {ingredient.unite}
                  </span>

                  <button
                    className="rc-btn rc-btn--outline"
                    type="button"
                    onClick={() => {
                      const champ = document.getElementById(
                        `quantite-${ingredient.id}`,
                      );

                      modifierQuantite(
                        ingredient.id,
                        champ.value,
                      );
                    }}
                  >
                    Modifier la quantité
                  </button>
                </div>
              </div>

              <p className="rc-muted">
                Date d'expiration : {ingredient.dateExpiration}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}