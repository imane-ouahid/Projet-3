import { useEffect, useState } from "react";

function analyserIngredients(texte) {
  if (!texte?.trim()) {
    return [];
  }

  return texte
    .split(",")
    .map((morceau) => morceau.trim())
    .filter(Boolean)
    .map((morceau) => {
      const parties = morceau.split(":");
      return {
        nom: (parties[0] || "").trim(),
        quantite: parties[1] ? parties[1].trim() : "",
        unite: parties[2] ? parties[2].trim() : "",
      };
    })
    .filter((ing) => ing.nom);
}

function formaterIngredientsPourInput(ingredients) {
  if (!Array.isArray(ingredients) || ingredients.length === 0) {
    return "";
  }
  return ingredients
    .map((ing) => {
      const parties = [ing.nom];
      if (
        ing.quantite !== null &&
        ing.quantite !== undefined &&
        ing.quantite !== ""
      ) {
        parties.push(ing.quantite);
        if (ing.unite) {
          parties.push(ing.unite);
        }
      }
      return parties.join(":");
    })
    .join(", ");
}

function couperTexte(text) {
  if (!text) return "Aucune description";
  return text.length > 130 ? text.substring(0, 130) + "..." : text;
}

// Chaque filtre regroupe les variantes présentes dans le catalogue.
const CATEGORIES = {
  "Plat principal": ["plat principal", "plats principaux"],
  Entrées: ["entrées"],
  Soupes: ["soupes"],
  Desserts: ["desserts"],
  Déjeuner: ["déjeuner"],
  Végétarien: ["végétarien"],
  Poulet: ["poulet"],
  Bœuf: ["bœuf"],
  Poisson: ["poisson"],
  "Fruits de mer": ["fruits de mer"],
  Pâtes: ["pâtes"],
  Mexicain: ["mexicain"],
  Grec: ["grec"],
};

function correspondCategorie(recette, choix) {
  if (!choix) return true;
  // Les recettes personnelles n'ont pas de catégorie.
  if (recette.source === "perso") return false;

  return String(recette.categorie || "")
    .split(/[,;]/)
    .some((c) => CATEGORIES[choix].includes(c.trim().toLowerCase()));
}

function correspondRecherche(recette, terme) {
  const q = terme.toLowerCase().trim();
  if (!q) return true;

  const nom = String(recette.nom || "").toLowerCase();
  const categorie = String(recette.categorie || "").toLowerCase();
  const description = String(recette.description || "").toLowerCase();
  const createur = String(recette.createurNom || "").toLowerCase();
  const ingredients = Array.isArray(recette.ingredients)
    ? recette.ingredients.map((i) => String(i.nom || "").toLowerCase()).join(" ")
    : "";

  return (
    nom.includes(q) ||
    categorie.includes(q) ||
    description.includes(q) ||
    createur.includes(q) ||
    ingredients.includes(q)
  );
}

export default function Recettes({ onOuvrirRecette }) {
  const [recettesCatalogue, setRecettesCatalogue] = useState([]);
  const [recettesInventaire, setRecettesInventaire] = useState([]);
  const [mesRecettes, setMesRecettes] = useState([]);
  const [mesRecettesInventaire, setMesRecettesInventaire] = useState([]);
  const [cuisines, setCuisines] = useState([]);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState("");

  const [onglet, setOnglet] = useState("toutes");
  const [filtrePerso, setFiltrePerso] = useState("toutes");
  const [recherche, setRecherche] = useState("");
  const [categorie, setCategorie] = useState("");

  const [afficherCreation, setAfficherCreation] = useState(false);
  const [nom, setNom] = useState("");
  const [description, setDescription] = useState("");
  const [portions, setPortions] = useState("2");
  const [dureeMinutes, setDureeMinutes] = useState("");
  const [difficulte, setDifficulte] = useState("Facile");
  const [modeCreation, setModeCreation] = useState("privee");
  const [cuisinePriveeOrigineId, setCuisinePriveeOrigineId] = useState("");
  const [cuisinesPartageesChoisies, setCuisinesPartageesChoisies] = useState([]);
  const [etapes, setEtapes] = useState("");
  const [ingredientsTexte, setIngredientsTexte] = useState("");
  const [envoiEnCours, setEnvoiEnCours] = useState(false);

  const [recetteEnEdition, setRecetteEnEdition] = useState(null);
  const [editNom, setEditNom] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [editPortions, setEditPortions] = useState("2");
  const [editDuree, setEditDuree] = useState("");
  const [editDifficulte, setEditDifficulte] = useState("Facile");
  const [editCuisineOrigineId, setEditCuisineOrigineId] = useState("");
  const [editPartagesIds, setEditPartagesIds] = useState([]);
  const [editEtapes, setEditEtapes] = useState("");
  const [editIngredients, setEditIngredients] = useState("");

  const cuisinesPartagees = cuisines.filter((c) => c.type === "partagee");
  const cuisinesPrivees = cuisines.filter((c) => c.type === "personnelle");

  async function chargerCatalogue() {
    const response = await fetch("/api/recettes", { credentials: "include" });
    if (!response.ok) {
      throw new Error("Impossible de charger les recettes.");
    }
    const data = await response.json();
    const liste = data.recettes || [];
    setRecettesCatalogue(liste);
    return liste;
  }

  async function chargerInventaire() {
    const response = await fetch("/api/recettes?inventaire=true", {
      credentials: "include",
    });
    if (!response.ok) {
      throw new Error(
        "Impossible de charger les recettes avec votre inventaire."
      );
    }
    const data = await response.json();
    const catalogueFiltre = data.recettes || [];
    const persoFiltre = data.recettesPerso || [];
    setRecettesInventaire(catalogueFiltre);
    setMesRecettesInventaire(persoFiltre);
    return catalogueFiltre;
  }

  async function chargerMesRecettes() {
    const response = await fetch("/api/recettes/mes-recettes", {
      credentials: "include",
    });
    const data = await response.json();
    if (!response.ok) {
      throw new Error(data?.erreur || "Impossible de charger vos recettes.");
    }
    const liste = data.recettes || [];
    setMesRecettes(liste);
    return liste;
  }

  async function chargerCuisines() {
    const response = await fetch("/api/cuisines", { credentials: "include" });
    if (!response.ok) {
      return [];
    }
    const data = await response.json();
    const liste = Array.isArray(data) ? data : data.cuisines || [];
    setCuisines(liste);

    const privees = liste.filter((c) => c.type === "personnelle");
    const partagees = liste.filter((c) => c.type === "partagee");
    if (privees.length > 0) {
      setCuisinePriveeOrigineId((prev) => prev || String(privees[0].id));
    }
    if (partagees.length > 0) {
      setCuisinesPartageesChoisies((prev) =>
        prev.length > 0 ? prev : [partagees[0].id]
      );
    }
    return liste;
  }

  useEffect(() => {
    async function init() {
      try {
        await Promise.all([
          chargerCatalogue(),
          chargerCuisines(),
          chargerMesRecettes().catch(() => []),
        ]);
      } catch (error) {
        setErreur(error.message);
      } finally {
        setChargement(false);
      }
    }
    init();
  }, []);

  async function changerOnglet(nouvelOnglet) {
    setOnglet(nouvelOnglet);
    setErreur("");
    if (nouvelOnglet !== "mes-recettes") {
      setAfficherCreation(false);
    }

    try {
      if (nouvelOnglet === "inventaire") {
        await chargerInventaire();
      } else if (nouvelOnglet === "toutes") {
        await Promise.all([
          chargerCatalogue(),
          chargerMesRecettes().catch(() => []),
        ]);
      } else if (nouvelOnglet === "mes-recettes") {
        await Promise.all([chargerCuisines(), chargerMesRecettes()]);
      }
    } catch (error) {
      setErreur(error.message);
    }
  }

  function basculerCase(listeActuelle, setListe, id) {
    const idNum = Number(id);
    if (listeActuelle.includes(idNum)) {
      setListe(listeActuelle.filter((item) => item !== idNum));
    } else {
      setListe([...listeActuelle, idNum]);
    }
  }

  async function creerRecette(e) {
    e.preventDefault();
    setErreur("");

    if (modeCreation === "partagee" && cuisinesPartageesChoisies.length === 0) {
      setErreur("Sélectionnez au moins une cuisine partagée.");
      return;
    }

    setEnvoiEnCours(true);
    try {
      const response = await fetch("/api/recettes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          nom,
          description,
          portions: portions ? Number(portions) : null,
          dureeMinutes: dureeMinutes ? Number(dureeMinutes) : null,
          difficulte,
          cuisineOrigineId: cuisinePriveeOrigineId
            ? Number(cuisinePriveeOrigineId)
            : null,
          cuisinesPartageesIds:
            modeCreation === "partagee" ? cuisinesPartageesChoisies : [],
          etapes,
          ingredients: analyserIngredients(ingredientsTexte),
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data?.erreur || "Impossible de créer la recette.");
      }

      setMesRecettes((actuelles) => [data.recette, ...actuelles]);
      setNom("");
      setDescription("");
      setPortions("2");
      setDureeMinutes("");
      setDifficulte("Facile");
      setEtapes("");
      setIngredientsTexte("");
      setAfficherCreation(false);
    } catch (error) {
      setErreur(error.message);
    } finally {
      setEnvoiEnCours(false);
    }
  }

  function demarrerEdition(recette) {
    setAfficherCreation(false);
    setRecetteEnEdition(recette);
    setEditNom(recette.nom || "");
    setEditDescription(recette.description || "");
    setEditPortions(
      recette.portions && recette.portions !== "Non précisé"
        ? String(recette.portions)
        : "2"
    );
    setEditDuree(recette.dureeMinutes ? String(recette.dureeMinutes) : "");
    setEditDifficulte(recette.difficulte || "Facile");
    setEditCuisineOrigineId(
      recette.cuisineOrigineId ? String(recette.cuisineOrigineId) : ""
    );
    setEditPartagesIds(
      Array.isArray(recette.partages) ? recette.partages.map((p) => p.id) : []
    );
    setEditEtapes(recette.etapes || "");
    setEditIngredients(formaterIngredientsPourInput(recette.ingredients));
  }

  async function enregistrerModification(e) {
    e.preventDefault();
    if (!recetteEnEdition) return;
    setErreur("");

    setEnvoiEnCours(true);
    try {
      const response = await fetch(`/api/recettes/${recetteEnEdition.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          nom: editNom,
          description: editDescription,
          portions: editPortions ? Number(editPortions) : null,
          dureeMinutes: editDuree ? Number(editDuree) : null,
          difficulte: editDifficulte,
          cuisineOrigineId: editCuisineOrigineId
            ? Number(editCuisineOrigineId)
            : null,
          cuisinesPartageesIds: editPartagesIds,
          etapes: editEtapes,
          ingredients: analyserIngredients(editIngredients),
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data?.erreur || "Impossible de modifier la recette.");
      }

      setMesRecettes((actuelles) =>
        actuelles.map((r) => (r.id === data.recette.id ? data.recette : r))
      );
      setRecetteEnEdition(null);
    } catch (error) {
      setErreur(error.message);
    } finally {
      setEnvoiEnCours(false);
    }
  }

  async function supprimerRecettePerso(id) {
    setErreur("");
    try {
      const response = await fetch(`/api/recettes/${id}`, {
        method: "DELETE",
        credentials: "include",
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(
          data?.erreur || "Impossible de supprimer cette recette."
        );
      }

      setMesRecettes((actuelles) => actuelles.filter((r) => r.id !== id));
      setMesRecettesInventaire((actuelles) =>
        actuelles.filter((r) => r.id !== id)
      );
      if (recetteEnEdition?.id === id) {
        setRecetteEnEdition(null);
      }
    } catch (error) {
      setErreur(error.message);
    }
  }

  if (chargement) {
    return (
      <div className="rc-wrap rc-page">
        <p>Chargement des recettes...</p>
      </div>
    );
  }

  const mesRecettesFiltrees = mesRecettes.filter((r) => {
    if (filtrePerso === "partagees") {
      return Array.isArray(r.partages) && r.partages.length > 0;
    }
    if (filtrePerso === "privees") {
      return r.estCreateur && (!r.partages || r.partages.length === 0);
    }
    return true;
  });

  const listeBase =
    onglet === "mes-recettes"
      ? mesRecettesFiltrees
      : onglet === "inventaire"
        ? [...mesRecettesInventaire, ...recettesInventaire]
        : [...mesRecettes, ...recettesCatalogue];

  // Le filtre par catégorie ne s'applique pas à l'onglet « Mes recettes ».
  const categorieActive = onglet === "mes-recettes" ? "" : categorie;

  const listeAffichee = listeBase.filter(
    (recette) =>
      correspondRecherche(recette, recherche) &&
      correspondCategorie(recette, categorieActive)
  );

  return (
    <div className="rc-wrap rc-page">
      <div className="rc-mb-24">
        <h1 className="rc-title">Recettes</h1>
        <p className="rc-subtitle rc-mt-8">
          Parcourez toutes les recettes ou gérez vos propres recettes.
        </p>
      </div>

      <div className="rc-mb-24" style={{ display: "flex", gap: 10 }}>
        <input
          className="rc-input"
          type="search"
          value={recherche}
          onChange={(e) => setRecherche(e.target.value)}
          placeholder="Rechercher une recette par nom, ingrédient ou catégorie..."
        />
        {onglet !== "mes-recettes" && (
          <select
            className="rc-input"
            style={{ maxWidth: 220 }}
            aria-label="Filtrer par catégorie"
            value={categorie}
            onChange={(e) => setCategorie(e.target.value)}
          >
            <option value="">Toutes les catégories</option>
            {Object.keys(CATEGORIES).map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        )}
        {recherche && (
          <button
            type="button"
            className="rc-btn rc-btn--outline rc-btn--sm"
            onClick={() => setRecherche("")}
          >
            Effacer
          </button>
        )}
      </div>

      <div className="rc-row-between rc-mb-24">
        <div className="rc-row-wrap">
          <button
            type="button"
            className={
              onglet === "toutes"
                ? "rc-btn rc-btn--primary"
                : "rc-btn rc-btn--soft"
            }
            onClick={() => changerOnglet("toutes")}
          >
            Toutes les recettes
          </button>

          <button
            type="button"
            className={
              onglet === "inventaire"
                ? "rc-btn rc-btn--primary"
                : "rc-btn rc-btn--soft"
            }
            onClick={() => changerOnglet("inventaire")}
          >
            Avec mon inventaire
          </button>

          <button
            type="button"
            className={
              onglet === "mes-recettes"
                ? "rc-btn rc-btn--primary"
                : "rc-btn rc-btn--soft"
            }
            onClick={() => changerOnglet("mes-recettes")}
          >
            Mes recettes
          </button>
        </div>

        {onglet === "mes-recettes" && (
          <div className="rc-row-wrap">
            <div className="rc-btn-group">
              {[
                ["toutes", "Toutes"],
                ["partagees", "Partagées"],
                ["privees", "Privées"],
              ].map(([valeur, libelle]) => (
                <button
                  key={valeur}
                  type="button"
                  className={`rc-btn rc-btn--sm ${
                    filtrePerso === valeur
                      ? "rc-btn--primary"
                      : "rc-btn--outline"
                  }`}
                  onClick={() => setFiltrePerso(valeur)}
                >
                  {libelle}
                </button>
              ))}
            </div>

            <button
              type="button"
              className="rc-btn rc-btn--primary rc-btn--sm"
              onClick={() => {
                setRecetteEnEdition(null);
                setAfficherCreation((v) => !v);
              }}
            >
              {afficherCreation ? "Fermer" : "Créer une recette"}
            </button>
          </div>
        )}
      </div>

      {erreur && (
        <div className="rc-alert rc-alert--error rc-mb-24">{erreur}</div>
      )}

      {onglet === "mes-recettes" && afficherCreation && (
        <form
          className="rc-card rc-card--pad rc-stack rc-stack-20 rc-mb-24"
          onSubmit={creerRecette}
        >
          <h3 style={{ margin: 0 }}>Nouvelle recette</h3>

          <label className="rc-field">
            <span className="rc-label">Nom de la recette</span>
            <input
              className="rc-input"
              type="text"
              value={nom}
              onChange={(e) => setNom(e.target.value)}
              placeholder="Ex. Riz sauté aux légumes"
              required
            />
          </label>

          <label className="rc-field">
            <span className="rc-label">Description courte</span>
            <input
              className="rc-input"
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Ex. Rapide et pratique"
            />
          </label>

          <div className="rc-grid rc-grid-2">
            <label className="rc-field">
              <span className="rc-label">Cuisine privée d'origine</span>
              <select
                className="rc-input"
                value={cuisinePriveeOrigineId}
                onChange={(e) => setCuisinePriveeOrigineId(e.target.value)}
              >
                <option value="">Aucune cuisine privée</option>
                {cuisinesPrivees.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.nom}
                  </option>
                ))}
              </select>
            </label>

            <label className="rc-field">
              <span className="rc-label">Visibilité</span>
              <select
                className="rc-input"
                value={modeCreation}
                onChange={(e) => setModeCreation(e.target.value)}
              >
                <option value="privee">Privée (moi uniquement)</option>
                <option value="partagee">Partagée dans des cuisines</option>
              </select>
            </label>
          </div>

          {modeCreation === "partagee" && (
            <div className="rc-field">
              <span className="rc-label">Cuisines partagées</span>
              {cuisinesPartagees.length === 0 ? (
                <p className="rc-muted" style={{ margin: 0 }}>
                  Vous n'avez aucune cuisine partagée.
                </p>
              ) : (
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
                        checked={cuisinesPartageesChoisies.includes(c.id)}
                        onChange={() =>
                          basculerCase(
                            cuisinesPartageesChoisies,
                            setCuisinesPartageesChoisies,
                            c.id
                          )
                        }
                      />
                      <span>{c.nom}</span>
                    </label>
                  ))}
                </div>
              )}
            </div>
          )}

          <div className="rc-grid rc-grid-3">
            <label className="rc-field">
              <span className="rc-label">Portions</span>
              <input
                className="rc-input"
                type="number"
                min="1"
                value={portions}
                onChange={(e) => setPortions(e.target.value)}
              />
            </label>

            <label className="rc-field">
              <span className="rc-label">Durée (minutes)</span>
              <input
                className="rc-input"
                type="number"
                min="1"
                value={dureeMinutes}
                onChange={(e) => setDureeMinutes(e.target.value)}
                placeholder="Ex. 20"
              />
            </label>

            <label className="rc-field">
              <span className="rc-label">Difficulté</span>
              <select
                className="rc-input"
                value={difficulte}
                onChange={(e) => setDifficulte(e.target.value)}
              >
                <option value="Facile">Facile</option>
                <option value="Moyen">Moyen</option>
                <option value="Difficile">Difficile</option>
              </select>
            </label>
          </div>

          <label className="rc-field">
            <span className="rc-label">
              Ingrédients (ex. Riz:200 g, Œufs:2 unité)
            </span>
            <input
              className="rc-input"
              type="text"
              value={ingredientsTexte}
              onChange={(e) => setIngredientsTexte(e.target.value)}
              placeholder="Ex. Riz:200:g, Œufs:2:unité"
            />
          </label>

          <label className="rc-field">
            <span className="rc-label">Étapes de préparation</span>
            <textarea
              className="rc-textarea"
              rows="4"
              value={etapes}
              onChange={(e) => setEtapes(e.target.value)}
              placeholder="Décrivez les étapes de préparation..."
              required
            />
          </label>

          <div className="rc-btn-group">
            <button
              className="rc-btn rc-btn--outline"
              type="button"
              onClick={() => setAfficherCreation(false)}
            >
              Annuler
            </button>
            <button
              className="rc-btn rc-btn--primary"
              type="submit"
              disabled={envoiEnCours}
            >
              {envoiEnCours ? "Enregistrement..." : "Enregistrer la recette"}
            </button>
          </div>
        </form>
      )}

      {recetteEnEdition && (
        <form
          className="rc-card rc-card--pad rc-stack rc-stack-20 rc-mb-24"
          onSubmit={enregistrerModification}
        >
          <h3 style={{ margin: 0 }}>Modifier : {recetteEnEdition.nom}</h3>

          <label className="rc-field">
            <span className="rc-label">Nom de la recette</span>
            <input
              className="rc-input"
              type="text"
              value={editNom}
              onChange={(e) => setEditNom(e.target.value)}
              required
            />
          </label>

          <label className="rc-field">
            <span className="rc-label">Description courte</span>
            <input
              className="rc-input"
              type="text"
              value={editDescription}
              onChange={(e) => setEditDescription(e.target.value)}
            />
          </label>

          <div className="rc-grid rc-grid-2">
            <label className="rc-field">
              <span className="rc-label">Cuisine privée d'origine</span>
              <select
                className="rc-input"
                value={editCuisineOrigineId}
                onChange={(e) => setEditCuisineOrigineId(e.target.value)}
              >
                <option value="">Aucune cuisine privée</option>
                {cuisinesPrivees.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.nom}
                  </option>
                ))}
              </select>
            </label>

            <div className="rc-field">
              <span className="rc-label">Partagée dans les cuisines</span>
              {cuisinesPartagees.length === 0 ? (
                <p className="rc-muted" style={{ margin: 0 }}>
                  Aucune cuisine partagée.
                </p>
              ) : (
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
                        checked={editPartagesIds.includes(c.id)}
                        onChange={() =>
                          basculerCase(
                            editPartagesIds,
                            setEditPartagesIds,
                            c.id
                          )
                        }
                      />
                      <span>{c.nom}</span>
                    </label>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="rc-grid rc-grid-3">
            <label className="rc-field">
              <span className="rc-label">Portions</span>
              <input
                className="rc-input"
                type="number"
                min="1"
                value={editPortions}
                onChange={(e) => setEditPortions(e.target.value)}
              />
            </label>

            <label className="rc-field">
              <span className="rc-label">Durée (minutes)</span>
              <input
                className="rc-input"
                type="number"
                min="1"
                value={editDuree}
                onChange={(e) => setEditDuree(e.target.value)}
              />
            </label>

            <label className="rc-field">
              <span className="rc-label">Difficulté</span>
              <select
                className="rc-input"
                value={editDifficulte}
                onChange={(e) => setEditDifficulte(e.target.value)}
              >
                <option value="Facile">Facile</option>
                <option value="Moyen">Moyen</option>
                <option value="Difficile">Difficile</option>
              </select>
            </label>
          </div>

          <label className="rc-field">
            <span className="rc-label">Ingrédients</span>
            <input
              className="rc-input"
              type="text"
              value={editIngredients}
              onChange={(e) => setEditIngredients(e.target.value)}
            />
          </label>

          <label className="rc-field">
            <span className="rc-label">Étapes de préparation</span>
            <textarea
              className="rc-textarea"
              rows="4"
              value={editEtapes}
              onChange={(e) => setEditEtapes(e.target.value)}
              required
            />
          </label>

          <div className="rc-btn-group">
            <button
              className="rc-btn rc-btn--outline"
              type="button"
              onClick={() => setRecetteEnEdition(null)}
            >
              Annuler
            </button>
            <button
              className="rc-btn rc-btn--primary"
              type="submit"
              disabled={envoiEnCours}
            >
              {envoiEnCours ? "Mise à jour..." : "Enregistrer"}
            </button>
          </div>
        </form>
      )}

      {listeAffichee.length === 0 ? (
        <div className="rc-empty">
          <h3 style={{ margin: "0 0 8px" }}>Aucune recette à afficher</h3>
          <p className="rc-muted" style={{ margin: 0 }}>
            Aucune recette ne correspond à votre recherche.
          </p>
        </div>
      ) : (
        <div className="rc-grid rc-grid-3">
          {listeAffichee.map((recette) => {
            const estPerso = recette.source === "perso";
            const aPartages =
              estPerso &&
              Array.isArray(recette.partages) &&
              recette.partages.length > 0;

            const badge = estPerso
              ? aPartages
                ? `Partagée · ${recette.partages.map((p) => p.nom).join(", ")}`
                : "Privée"
              : recette.categorie;

            return (
              <article key={recette.id} className="rc-card rc-recipe">
                <div
                  className="rc-recipe__cover"
                  style={{ cursor: "pointer" }}
                  onClick={() => onOuvrirRecette?.(recette.id)}
                >
                  🍳
                </div>

                <div className="rc-recipe__body">
                  <span className="rc-badge rc-badge--green">{badge}</span>

                  <h3
                    className="rc-mt-12"
                    style={{ cursor: "pointer" }}
                    onClick={() => onOuvrirRecette?.(recette.id)}
                  >
                    {recette.nom}
                  </h3>

                  <p className="rc-tiny">
                    {recette.portions} portions
                    {estPerso ? ` · Par ${recette.createurNom}` : ""}
                  </p>

                  <p className="rc-muted">
                    {couperTexte(recette.description || recette.etapes)}
                  </p>

                  <div className="rc-stack rc-stack-8">
                    <button
                      className="rc-btn rc-btn--soft rc-w-full"
                      type="button"
                      onClick={() => onOuvrirRecette?.(recette.id)}
                    >
                      Voir détails
                    </button>

                    {estPerso && recette.estCreateur && (
                      <div className="rc-btn-group">
                        <button
                          className="rc-btn rc-btn--outline rc-btn--sm rc-grow"
                          type="button"
                          onClick={() => demarrerEdition(recette)}
                        >
                          Modifier
                        </button>

                        <button
                          className="rc-btn rc-btn--outline rc-btn--sm rc-grow"
                          type="button"
                          style={{
                            color: "#d9534f",
                            borderColor: "#d9534f",
                          }}
                          onClick={() => supprimerRecettePerso(recette.id)}
                        >
                          Supprimer
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
