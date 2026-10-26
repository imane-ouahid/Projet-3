
import { useState } from "react";

export default function RejoindreCuisine({ onNavigate }) {
  const [codeInvitation, setCodeInvitation] = useState("");
  const [erreur, setErreur] = useState("");
  const [chargement, setChargement] = useState(false);

  async function rejoindreCuisine(e) {
    e.preventDefault();
    setErreur("");
    setChargement(true);

    try {
      const reponse = await fetch(
        "http://localhost:3001/api/cuisines/rejoindre",
        {
          method: "POST",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            codeInvitation: codeInvitation.trim().toUpperCase(),
          }),
        }
      );

      const donnees = await reponse.json();

      if (!reponse.ok) {
        throw new Error(
          donnees.erreur || "Impossible de rejoindre la cuisine."
        );
      }

      // Retourne à la liste des cuisines
      onNavigate("cuisines");
    } catch (err) {
      setErreur(err.message);
    } finally {
      setChargement(false);
    }
  }

  return (
    <div className="rc-wrap rc-page">
      <h1 className="rc-title">Rejoindre une cuisine</h1>

      <p className="rc-subtitle rc-mt-8">
        Entre le code d'invitation reçu du propriétaire.
      </p>

      <form onSubmit={rejoindreCuisine} className="rc-card rc-card--pad">
        <label htmlFor="codeInvitation">Code d'invitation</label>

        <input
          id="codeInvitation"
          type="text"
          placeholder="RC-XXXXX"
          value={codeInvitation}
          onChange={(e) => setCodeInvitation(e.target.value)}
          required
        />

        {erreur && (
          <p style={{ color: "red" }}>{erreur}</p>
        )}

        <div className="rc-btn-group">
          <button
            type="button"
            className="rc-btn rc-btn--outline"
            onClick={() => onNavigate("cuisines")}
          >
            Annuler
          </button>

          <button
            type="submit"
            className="rc-btn rc-btn--primary"
            disabled={chargement}
          >
            {chargement ? "Chargement..." : "Rejoindre"}
          </button>
        </div>
      </form>
    </div>
  );
}
