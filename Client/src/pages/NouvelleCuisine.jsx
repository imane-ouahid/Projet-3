import { useState } from "react";

export default function NouvelleCuisine({ onNavigate }) {
  const [nom, setNom] = useState("");
  const [type, setType] = useState("personnelle");

  return (
    <div className="rc-page--narrow">
      <p className="rc-kicker">Création</p>

      <h1 className="rc-title">Nouvelle cuisine</h1>

      <p className="rc-subtitle rc-mt-8">
        Donnez-lui un nom, puis choisissez si elle est personnelle ou partagée.
      </p>

      <form
        className="rc-card rc-card--pad rc-stack rc-stack-20 rc-mt-32"
        onSubmit={async (e) => {
          e.preventDefault();
          try {
            const reponse = await fetch("http://localhost:3001/api/cuisines", {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
              },
              credentials: "include",
              body: JSON.stringify({
                nom: nom,
                type: type,
              }),
            });
            if (!reponse.ok) {
              throw new Error("Impossible de créer la cuisine.");
            }

    const cuisine = await reponse.json();

    console.log("Cuisine créée :", cuisine);

    onNavigate("cuisines");
  } catch (erreur) {
    console.error("Erreur :", erreur);
  }
}}
        
          
      >
        <label className="rc-field">
          <span className="rc-label">Nom de la cuisine</span>

          <input
            className="rc-input"
            type="text"
            name="nom"
            value={nom}
            onChange={(e) => setNom(e.target.value)}
            placeholder="Nom de la cuisine"
            required
          />
        </label>

        <div className="rc-field">
          <span className="rc-label">Type</span>

          <div className="rc-choice">
            <button
              className={`rc-choice-card ${
                type === "personnelle" ? "is-selected" : ""
              }`}
              type="button"
              onClick={() => setType("personnelle")}
            >
              <span className="rc-icon-box">🏠</span>
              <strong>Personnelle</strong>
              <span className="rc-tiny">
                Pour vous seul, votre inventaire privé.
              </span>
            </button>

            <button
              className={`rc-choice-card ${
                type === "partagee" ? "is-selected" : ""
              }`}
              type="button"
              onClick={() => setType("partagee")}
            >
              <span className="rc-icon-box rc-icon-box--butter">👥</span>
              <strong>Partagée</strong>
              <span className="rc-tiny">
                Invitez des membres avec un code.
              </span>
            </button>
          </div>
        </div>

        <div className="rc-btn-group">
          <button
            className="rc-btn rc-btn--outline"
            type="button"
            onClick={() => onNavigate("cuisines")}
          >
            Annuler
          </button>

          <button
            className="rc-btn rc-btn--primary rc-grow"
            type="submit"
            disabled={!nom.trim()}
          >
            Créer la cuisine
          </button>
        </div>
      </form>
    </div>
  );}