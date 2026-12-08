import { useEffect, useState } from "react";
import { io } from "socket.io-client";

export default function Inventaire({ cuisine, integre = false }) {
  const [ingredients, setIngredients] = useState([]);
  const [nom, setNom] = useState("");
  const [quantite, setQuantite] = useState("");
  const [unite, setUnite] = useState("");
  const [dateExpiration, setDateExpiration] = useState("");
  const [afficherFormulaire, setAfficherFormulaire] = useState(false);

  const [ingredientEnEditionId, setIngredientEnEditionId] = useState(null);
  const [nomEdit, setNomEdit] = useState("");
  const [quantiteEdit, setQuantiteEdit] = useState("");
  const [uniteEdit, setUniteEdit] = useState("");
  const [dateExpirationEdit, setDateExpirationEdit] = useState("");

  const [ingredientASupprimer, setIngredientASupprimer] = useState(null);
  const [ingredientQuantiteId, setIngredientQuantiteId] = useState(null);
  const [quantiteSeule, setQuantiteSeule] = useState("");
  const [quantiteInitiale, setQuantiteInitiale] = useState(null);

  useEffect(() => {
    async function chargerIngredients() {
      if (!cuisine) {
        return;
      }

      try {
        const reponse = await fetch(
          `/api/cuisines/${cuisine.id}/ingredients`,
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

  useEffect(() => {
    if (!cuisine?.id) {
      return;
    }

    const socket = io(window.location.origin, { withCredentials: true });
    socket.on("connect", () => {
      socket.emit("cuisine:join", cuisine.id);
    });

    socket.on("ingredient:added", (ingredient) => {
      setIngredients((actuels) => {
        if (actuels.some((item) => item.id === ingredient.id)) {
          return actuels;
        }
        return [...actuels, ingredient];
      });
    });

    socket.on("ingredient:updated", (ingredient) => {
      setIngredients((actuels) =>
        actuels.map((item) =>
          item.id === ingredient.id ? ingredient : item,
        ),
      );
    });

    socket.on("ingredient:deleted", ({ id }) => {
      setIngredients((actuels) =>
        actuels.filter((item) => item.id !== id),
      );
    });

    return () => {
      socket.emit("cuisine:leave", cuisine.id);
      socket.disconnect();
    };
  }, [cuisine?.id]);

  async function ajouterIngredient(e) {
    e.preventDefault();

    if (!cuisine) {
      return;
    }

    try {
      const reponse = await fetch(
        `/api/cuisines/${cuisine.id}/ingredients`,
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
      // Le socket a pu l'ajouter avant la réponse : éviter le doublon.
      setIngredients((actuels) =>
        actuels.some((item) => item.id === nouvelIngredient.id)
          ? actuels
          : [...actuels, nouvelIngredient],
      );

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
        `/api/cuisines/${cuisine.id}/ingredients/${ingredientId}/quantite`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "include",
          body: JSON.stringify({
            quantite: quantiteNombre,
            quantiteInitiale,
          }),
        },
      );

      if (reponse.status === 409) {
        const conflit = await reponse.json();

        setIngredients((actuels) =>
          actuels.map((item) =>
            item.id === conflit.ingredient.id
              ? conflit.ingredient
              : item
          )
        );

        setIngredientQuantiteId(null);
        setIngredientEnEditionId(null);

        alert("Un autre utilisateur a modifié la quantité. Veuillez recommencer avec la quantité actualisée.");
        return;
      }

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
      setIngredientQuantiteId(null);
    } catch (erreur) {
      console.error("Erreur :", erreur);
      alert("Erreur lors de la modification de la quantité.");
    }
  }

  async function enregistrerModification(e, ingredientId) {
    e.preventDefault();

    if (!cuisine) {
      return;
    }

    try {
      const reponse = await fetch(
        `/api/cuisines/${cuisine.id}/ingredients/${ingredientId}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "include",
          body: JSON.stringify({
            nom: nomEdit,
            quantite: quantiteEdit,
            quantiteInitiale,
            unite: uniteEdit,
            dateExpiration: dateExpirationEdit,
          }),
        },
      );

      if (reponse.status === 409) {
        const conflit = await reponse.json();

        setIngredients((actuels) =>
          actuels.map((item) =>
            item.id === conflit.ingredient.id
              ? conflit.ingredient
              : item
          )
        );

        setIngredientQuantiteId(null);
        setIngredientEnEditionId(null);

        alert("Un autre utilisateur a modifié la quantité. Veuillez recommencer avec la quantité actualisée.");
        return;
      }

      if (!reponse.ok) {
        throw new Error("Impossible de modifier l'ingrédient.");
      }

      const ingredientModifie = await reponse.json();

      setIngredients((ingredientsActuels) =>
        ingredientsActuels.map((ingredient) =>
          ingredient.id === ingredientModifie.id
            ? ingredientModifie
            : ingredient,
        ),
      );

      setIngredientEnEditionId(null);
    } catch (erreur) {
      console.error("Erreur :", erreur);
      alert("Erreur lors de la modification.");
    }
  }

  async function supprimerIngredient() {
    if (!cuisine || !ingredientASupprimer) {
      return;
    }

    try {
      const reponse = await fetch(
        `/api/cuisines/${cuisine.id}/ingredients/${ingredientASupprimer.id}`,
        {
          method: "DELETE",
          credentials: "include",
        },
      );

      if (!reponse.ok) {
        throw new Error("Impossible de supprimer l'ingrédient.");
      }

      setIngredients((actuels) =>
        actuels.filter((item) => item.id !== ingredientASupprimer.id),
      );

      setIngredientASupprimer(null);
    } catch (erreur) {
      console.error("Erreur :", erreur);
      alert("Erreur lors de la suppression.");
    }
  }

  function afficherDate(date) {
    if (!date) {
      return "";
    }

    return new Date(date).toLocaleDateString("fr-CA", {
      day: "numeric",
      month: "long",
      year: "numeric",
      timeZone: "UTC",
    });
  }

  function datePourInput(date) {
    if (!date) {
      return "";
    }

    return String(date).split("T")[0];
  }

  return (
    <div className={integre ? "" : "rc-wrap rc-page"}>
      <div className="rc-row-between rc-mb-24">
        {integre ? (
          <div>
            <h2 className="rc-title" style={{ fontSize: 26 }}>
              {cuisine?.type === "personnelle" ? "🏠" : "👥"} {cuisine?.nom}
            </h2>
            <p className="rc-muted rc-mt-8">
              {cuisine?.type === "personnelle" ? "Cuisine privée" : "Cuisine partagée"}
            </p>
          </div>
        ) : (
          <div>
            <p className="rc-kicker">Inventaire</p>
            <h1 className="rc-title">Inventaire</h1>

            <p className="rc-subtitle rc-mt-8">
              Les ingrédients de votre cuisine apparaîtront ici.
            </p>
          </div>
        )}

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

            <button className="rc-btn rc-btn--primary" type="submit">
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

          <h3 style={{ margin: "0 0 8px" }}>Aucun ingrédient</h3>

          <p
            className="rc-muted"
            style={{ maxWidth: 420, margin: "0 auto" }}
          >
            L'inventaire est vide.
          </p>
        </div>
      ) : (
        <div
          className="rc-stack rc-stack-20"
          style={
            integre
              ? {
                  maxWidth: "700px",
                  maxHeight: "min(65vh, 600px)",
                  overflowY: "auto",
                  padding: "4px 10px 4px 4px",
                }
              : { maxWidth: "700px" }
          }
          {...(integre
            ? {
                tabIndex: 0,
                role: "region",
                "aria-label": `Ingrédients de ${cuisine?.nom ?? "la cuisine"}`,
              }
            : {})}
        >
          {ingredients.map((ingredient) => {
            const enEdition = ingredientEnEditionId === ingredient.id;
            const enEditionQuantite = ingredientQuantiteId === ingredient.id;

            return (
              <div
                className="rc-card rc-card--pad"
                key={ingredient.id}
                style={{ width: "100%" }}
              >
                {enEditionQuantite ? (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      modifierQuantite(ingredient.id, quantiteSeule);
                    }}
                    className="rc-stack rc-stack-20"
                  >
                    <h3>Modifier la quantité</h3>

                    <p className="rc-muted" style={{ margin: 0 }}>
                      {ingredient.nom}
                    </p>

                    <label className="rc-field">
                      <span className="rc-label">Quantité</span>
                      <input
                        className="rc-input"
                        type="number"
                        min="0"
                        step="0.01"
                        value={quantiteSeule}
                        onChange={(e) => setQuantiteSeule(e.target.value)}
                        required
                      />
                    </label>

                    <p className="rc-muted" style={{ margin: 0 }}>
                      Unité : {ingredient.unite}
                    </p>

                    <div className="rc-btn-group">
                      <button
                        className="rc-btn rc-btn--outline"
                        type="button"
                        onClick={() => setIngredientQuantiteId(null)}
                      >
                        Annuler
                      </button>
                      <button className="rc-btn rc-btn--primary" type="submit">
                        Enregistrer
                      </button>
                    </div>
                  </form>
                ) : enEdition ? (
                  <form
                    onSubmit={(e) =>
                      enregistrerModification(e, ingredient.id)
                    }
                    className="rc-stack rc-stack-20"
                  >
                    <h3>Modifier l'ingrédient</h3>

                    <label className="rc-field">
                      <span className="rc-label">
                        Nom de l'ingrédient
                      </span>

                      <input
                        className="rc-input"
                        type="text"
                        value={nomEdit}
                        onChange={(e) => setNomEdit(e.target.value)}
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
                        value={quantiteEdit}
                        onChange={(e) => setQuantiteEdit(e.target.value)}
                        required
                      />
                    </label>

                    <label className="rc-field">
                      <span className="rc-label">Unité</span>

                      <select
                        className="rc-input"
                        value={uniteEdit}
                        onChange={(e) => setUniteEdit(e.target.value)}
                        required
                      >
                        <option value="unité">Unité</option>
                        <option value="g">g</option>
                        <option value="kg">kg</option>
                        <option value="ml">ml</option>
                        <option value="L">L</option>
                      </select>
                    </label>

                    <label className="rc-field">
                      <span className="rc-label">
                        Date d'expiration
                      </span>

                      <input
                        className="rc-input"
                        type="date"
                        value={dateExpirationEdit}
                        onChange={(e) =>
                          setDateExpirationEdit(e.target.value)
                        }
                        required
                      />
                    </label>

                    <div className="rc-btn-group">
                      <button
                        className="rc-btn rc-btn--outline"
                        type="button"
                        onClick={() => setIngredientEnEditionId(null)}
                      >
                        Annuler
                      </button>

                      <button
                        className="rc-btn rc-btn--primary"
                        type="submit"
                      >
                        Modifier
                      </button>
                    </div>
                  </form>
                ) : (
                  <div>
                    <h3 style={{ marginTop: 0, marginBottom: "18px" }}>
                      {ingredient.nom}
                    </h3>

                    <div className="rc-field">
                      <span className="rc-label">Quantité</span>

                      <p style={{ margin: "0 0 12px", fontWeight: 700 }}>
                        {ingredient.quantite} {ingredient.unite}
                      </p>

                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "10px",
                          flexWrap: "wrap",
                        }}
                      >
                        <button
                          className="rc-btn rc-btn--outline"
                          type="button"
                          onClick={() => {
                            setIngredientEnEditionId(null);
                            setIngredientQuantiteId(ingredient.id);
                            setQuantiteSeule(String(ingredient.quantite));
                            setQuantiteInitiale(ingredient.quantite);
                          }}
                        >
                          Modifier la quantité
                        </button>

                        <button
                          className="rc-btn rc-btn--outline"
                          type="button"
                          onClick={() => {
                            setIngredientQuantiteId(null);
                            setIngredientEnEditionId(ingredient.id);
                            setNomEdit(ingredient.nom);
                            setQuantiteEdit(ingredient.quantite);
                            setQuantiteInitiale(ingredient.quantite);
                            setUniteEdit(ingredient.unite);
                            setDateExpirationEdit(
                              datePourInput(ingredient.dateExpiration),
                            );
                          }}
                        >
                          Modifier l'ingrédient
                        </button>

                        <button
                          className="rc-btn rc-btn--outline"
                          type="button"
                          style={{
                            color: "#d9534f",
                            borderColor: "#d9534f",
                          }}
                          onClick={() =>
                            setIngredientASupprimer(ingredient)
                          }
                        >
                          Supprimer
                        </button>
                      </div>
                    </div>

                    <p
                      className="rc-muted"
                      style={{
                        marginTop: "18px",
                        marginBottom: 0,
                      }}
                    >
                      Date d'expiration :{" "}
                      <strong>
                        {afficherDate(ingredient.dateExpiration)}
                      </strong>
                    </p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {ingredientASupprimer && (
        <div
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            width: "100vw",
            height: "100vh",
            backgroundColor: "rgba(0,0,0,0.5)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 1000,
          }}
        >
          <div
            className="rc-card rc-card--pad"
            style={{
              maxWidth: "400px",
              width: "100%",
              background: "white",
            }}
          >
            <h3>Confirmer la suppression</h3>

            <p className="rc-muted rc-mt-8">
              Êtes-vous sûr de vouloir supprimer l'ingrédient{" "}
              <strong>{ingredientASupprimer.nom}</strong> ?
            </p>

            <div
              className="rc-btn-group rc-mt-24"
              style={{
                display: "flex",
                justifyContent: "flex-end",
                gap: "10px",
              }}
            >
              <button
                className="rc-btn rc-btn--outline"
                type="button"
                onClick={() => setIngredientASupprimer(null)}
              >
                Annuler
              </button>

              <button
                className="rc-btn rc-btn--primary"
                type="button"
                style={{
                  backgroundColor: "#d9534f",
                  borderColor: "#d9534f",
                }}
                onClick={supprimerIngredient}
              >
                Supprimer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}