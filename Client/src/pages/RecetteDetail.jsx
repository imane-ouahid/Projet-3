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
        unite: "",
      }));
  }
  return [];
}

function decouperPreparation(texte) {
  if (!texte) {
    return [];
  }
  const lignes = texte.includes("\n") ? texte.split("\n") : texte.split(".");
  return lignes.map((etape) => etape.trim()).filter(Boolean);
}

function dateAujourdhuiISO() {
  const maintenant = new Date();
  const annee = maintenant.getFullYear();
  const mois = String(maintenant.getMonth() + 1).padStart(2, "0");
  const jour = String(maintenant.getDate()).padStart(2, "0");
  return `${annee}-${mois}-${jour}`;
}

export default function RecetteDetail({ onNavigate, recetteId }) {
  const [recette, setRecette] = useState(null);
  const [cuisinesPartagees, setCuisinesPartagees] = useState([]);
  const [partagesChoisis, setPartagesChoisis] = useState([]);
  const [message, setMessage] = useState("");
  const [erreur, setErreur] = useState("");

  const [afficherPlanif, setAfficherPlanif] = useState(false);
  const [dateRepas, setDateRepas] = useState(dateAujourdhuiISO);
  const [momentRepas, setMomentRepas] = useState("souper");
  const [planifEnCours, setPlanifEnCours] = useState(false);

  useEffect(() => {
    async function chargerDonnees() {
      if (!recetteId) return;
      const estPerso = String(recetteId).startsWith("perso-");
      const url = estPerso
        ? `/api/recettes/perso/${recetteId}`
        : `/api/recettes/${recetteId}`;

      try {
        const response = await fetch(url, {
          credentials: "include",
        });

        if (!response.ok) {
          throw new Error("Impossible de charger la recette.");
        }

        const data = await response.json();
        setRecette(data);
        setPartagesChoisis(
          Array.isArray(data.partages) ? data.partages.map((p) => p.id) : []
        );
        setErreur("");

        if (estPerso) {
          const cRes = await fetch("/api/cuisines", {
            credentials: "include",
          });
          if (cRes.ok) {
            const cData = await cRes.json();
            const liste = Array.isArray(cData) ? cData : cData.cuisines || [];
            setCuisinesPartagees(liste.filter((c) => c.type === "partagee"));
          }
        }
      } catch (error) {
        console.error(error);
        setErreur(error.message);
      }
    }

    chargerDonnees();
  }, [recetteId]);

  function basculerCuisinePartage(id) {
    const idNum = Number(id);
    if (partagesChoisis.includes(idNum)) {
      setPartagesChoisis(partagesChoisis.filter((item) => item !== idNum));
    } else {
      setPartagesChoisis([...partagesChoisis, idNum]);
    }
  }

  async function enregistrerPartage(nouveauxIds) {
    if (!recette?.estCreateur) return;
    setErreur("");
    setMessage("");

    try {
      const response = await fetch(`/api/recettes/${recette.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          cuisinesPartageesIds: nouveauxIds,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data?.erreur || "Impossible de mettre à jour le partage.");
      }
      setRecette(data.recette);
      setPartagesChoisis(
        Array.isArray(data.recette.partages)
          ? data.recette.partages.map((p) => p.id)
          : []
      );
      setMessage(
        nouveauxIds.length > 0
          ? "Partage mis à jour."
          : "Recette rendue privée."
      );
    } catch (error) {
      setErreur(error.message);
    }
  }

  async function planifierRepas(e) {
    e.preventDefault();
    if (!recetteId) return;
    setErreur("");
    setMessage("");
    setPlanifEnCours(true);

    try {
      const response = await fetch("/api/planning", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          recetteId,
          dateRepas,
          momentRepas,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data?.erreur || "Impossible de planifier ce repas.");
      }
      setAfficherPlanif(false);
      setMessage(
        `Repas planifié le ${dateRepas} (${momentRepas}).`
      );
    } catch (error) {
      setErreur(error.message);
    } finally {
      setPlanifEnCours(false);
    }
  }

  async function supprimerRecette() {
    if (!recette?.estCreateur) return;
    try {
      const response = await fetch(`/api/recettes/${recette.id}`, {
        method: "DELETE",
        credentials: "include",
      });
      if (!response.ok) {
        throw new Error("Impossible de supprimer cette recette.");
      }
      onNavigate("recettes");
    } catch (error) {
      setErreur(error.message);
    }
  }

  if (erreur) {
    return (
      <div className="rc-wrap rc-page">
        <button
          className="rc-btn rc-btn--ghost rc-mb-16"
          type="button"
          onClick={() => onNavigate("recettes")}
        >
          ← Retour aux recettes
        </button>
        <div className="rc-alert rc-alert--error">{erreur}</div>
      </div>
    );
  }

  if (!recette) {
    return (
      <div className="rc-wrap rc-page">
        <p className="rc-muted">Chargement de la recette...</p>
      </div>
    );
  }

  const ingredients = normaliserIngredients(recette.ingredients);
  const texteEtapes = recette.etapes || recette.description;
  const preparation = decouperPreparation(texteEtapes);
  const partagesActuels = Array.isArray(recette.partages)
    ? recette.partages
    : [];

  return (
    <div className="rc-wrap rc-page">
      <div className="rc-row-between rc-mb-16">
        <button
          className="rc-btn rc-btn--ghost"
          type="button"
          onClick={() => onNavigate("recettes")}
        >
          ← Retour aux recettes
        </button>

        <div className="rc-btn-group">
          <button
            className="rc-btn rc-btn--primary rc-btn--sm"
            type="button"
            onClick={() => setAfficherPlanif((v) => !v)}
          >
            {afficherPlanif ? "Fermer la planification" : "Planifier ce repas"}
          </button>

          {recette.source === "perso" && recette.estCreateur && (
            <button
              className="rc-btn rc-btn--outline rc-btn--sm"
              type="button"
              style={{ color: "#d9534f", borderColor: "#d9534f" }}
              onClick={supprimerRecette}
            >
              Supprimer la recette
            </button>
          )}
        </div>
      </div>

      {message && (
        <div className="rc-alert rc-mb-16">
          <span>{message} </span>
          <button
            type="button"
            className="rc-btn rc-btn--ghost rc-btn--sm"
            onClick={() => onNavigate?.("planning")}
          >
            Voir le planning →
          </button>
        </div>
      )}

      {afficherPlanif && (
        <form
          onSubmit={planifierRepas}
          className="rc-card rc-card--pad rc-stack rc-stack-16 rc-mb-24"
        >
          <h3 style={{ margin: 0 }}>Planifier « {recette.nom} »</h3>

          <div className="rc-grid rc-grid-2">
            <label className="rc-field">
              <span className="rc-label">Date du repas</span>
              <input
                className="rc-input"
                type="date"
                value={dateRepas}
                onChange={(e) => setDateRepas(e.target.value)}
                required
              />
            </label>

            <label className="rc-field">
              <span className="rc-label">Moment du repas</span>
              <select
                className="rc-input"
                value={momentRepas}
                onChange={(e) => setMomentRepas(e.target.value)}
              >
                <option value="déjeuner">Déjeuner</option>
                <option value="dîner">Dîner</option>
                <option value="souper">Souper</option>
                <option value="collation">Collation</option>
              </select>
            </label>
          </div>

          <div className="rc-btn-group">
            <button
              type="button"
              className="rc-btn rc-btn--outline rc-btn--sm"
              onClick={() => setAfficherPlanif(false)}
            >
              Annuler
            </button>
            <button
              type="submit"
              className="rc-btn rc-btn--primary rc-btn--sm"
              disabled={planifEnCours}
            >
              {planifEnCours ? "Ajout..." : "Confirmer la planification"}
            </button>
          </div>
        </form>
      )}

      <article className="rc-card rc-recipe">
        <div className="rc-recipe__cover big">🍳</div>

        <div className="rc-recipe__body">
          <span className="rc-badge rc-badge--green">{recette.categorie}</span>

          <h1 className="rc-title rc-mt-16">{recette.nom}</h1>

          {recette.description && (
            <p className="rc-subtitle rc-mt-8">{recette.description}</p>
          )}

          <div className="rc-row-wrap rc-mt-16">
            <span className="rc-chip">🍽️ {recette.portions} portions</span>
            <span className="rc-chip">⭐ {recette.difficulte}</span>
            {recette.dureeMinutes && (
              <span className="rc-chip">⏱️ {recette.dureeMinutes} min</span>
            )}
            {recette.createurNom && (
              <span className="rc-chip">👤 {recette.createurNom}</span>
            )}
            {recette.source === "perso" && (
              <span className="rc-chip">
                {partagesActuels.length > 0
                  ? `🔗 Partagée : ${partagesActuels.map((p) => p.nom).join(", ")}`
                  : "🔒 Privée"}
              </span>
            )}
          </div>
        </div>
      </article>

      {recette.source === "perso" && recette.estCreateur && (
        <article className="rc-card rc-card--pad rc-mt-24">
          <h3 style={{ marginTop: 0 }}>Partage et visibilité</h3>

          {partagesActuels.length > 0 ? (
            <p className="rc-muted">
              Actuellement partagée avec :{" "}
              <strong>{partagesActuels.map((p) => p.nom).join(", ")}</strong>.
            </p>
          ) : (
            <p className="rc-muted">
              Cette recette est actuellement visible uniquement par vous.
            </p>
          )}

          {cuisinesPartagees.length > 0 ? (
            <div className="rc-stack rc-stack-16 rc-mt-16">
              <div className="rc-row-wrap">
                {cuisinesPartagees.map((c) => (
                  <label
                    key={c.id}
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 8,
                      cursor: "pointer",
                    }}
                  >
                    <input
                      type="checkbox"
                      checked={partagesChoisis.includes(c.id)}
                      onChange={() => basculerCuisinePartage(c.id)}
                    />
                    <span>{c.nom}</span>
                  </label>
                ))}
              </div>

              <div className="rc-btn-group">
                <button
                  type="button"
                  className="rc-btn rc-btn--primary rc-btn--sm"
                  onClick={() => enregistrerPartage(partagesChoisis)}
                >
                  Enregistrer le partage
                </button>

                {partagesActuels.length > 0 && (
                  <button
                    type="button"
                    className="rc-btn rc-btn--outline rc-btn--sm"
                    onClick={() => enregistrerPartage([])}
                  >
                    Rendre privée
                  </button>
                )}
              </div>
            </div>
          ) : (
            <p className="rc-muted rc-mt-8">
              Aucune cuisine partagée disponible.
            </p>
          )}
        </article>
      )}

      <div className="rc-grid rc-grid-2 rc-mt-24">
        <article className="rc-card">
          <h3>🥕 Ingrédients</h3>

          <div className="rc-stack rc-stack-12">
            {ingredients.map((ingredient, index) => {
              const quantiteAff =
                ingredient.quantite !== null &&
                ingredient.quantite !== undefined &&
                ingredient.quantite !== ""
                  ? `${ingredient.quantite} ${ingredient.unite || ""}`.trim()
                  : "";

              return (
                <div key={index} className="rc-ingredient">
                  <span className="rc-ingredient__emoji">🥗</span>
                  <p style={{ margin: 0 }}>{ingredient.nom}</p>
                  {quantiteAff && (
                    <span className="rc-ingredient__qty">{quantiteAff}</span>
                  )}
                </div>
              );
            })}

            {ingredients.length === 0 && (
              <p className="rc-muted">Aucun ingrédient disponible.</p>
            )}
          </div>
        </article>

        <article className="rc-card">
          <h3>👨‍🍳 Préparation</h3>

          <ol>
            {preparation.map((etape, index) => (
              <li key={index} className="rc-mb-8">
                {etape}
              </li>
            ))}
          </ol>

          {preparation.length === 0 && (
            <p className="rc-muted">Aucune étape disponible.</p>
          )}
        </article>
      </div>
    </div>
  );
}
