import { useState } from "react";

export default function NouvelleCuisine({ onNavigate }) {
  const [nom, setNom] = useState("");

  return (
    <div className="rc-page--narrow">
      <p className="rc-kicker">Création</p>
      <h1 className="rc-title">Nouvelle cuisine</h1>
      <p className="rc-subtitle rc-mt-8">Donnez-lui un nom, puis choisissez si elle est personnelle ou partagée.</p>

      <form
        className="rc-card rc-card--pad rc-stack rc-stack-20 rc-mt-32"
        onSubmit={(e) => {
          e.preventDefault();
          onNavigate("cuisines");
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
            <button className="rc-choice-card is-selected" type="button">
              <span className="rc-icon-box">🏠</span>
              <strong>Personnelle</strong>
              <span className="rc-tiny">Pour vous seul, votre inventaire privé.</span>
            </button>
            <button className="rc-choice-card" type="button">
              <span className="rc-icon-box rc-icon-box--butter">👥</span>
              <strong>Partagée</strong>
              <span className="rc-tiny">Invitez des membres avec un code.</span>
            </button>
          </div>
        </div>

        <div className="rc-btn-group">
          <button className="rc-btn rc-btn--outline" type="button" onClick={() => onNavigate("cuisines")}>
            Annuler
          </button>
          <button className="rc-btn rc-btn--primary rc-grow" type="submit" disabled={!nom.trim()}>
            Créer la cuisine
          </button>
        </div>
      </form>
    </div>
  );
}
