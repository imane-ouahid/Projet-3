import { useEffect, useState } from "react";
import { useAuth } from "../AuthContext.jsx";
import { usePresence } from "../PresenceContext.jsx";
import PublicationsMembre from "../components/PublicationsMembre.jsx";

export default function Membres({ onNavigate, cuisine }) {
  const { utilisateur } = useAuth();
  const [membres, setMembres] = useState([]);
  const [role, setRole] = useState(null);
  const [erreur, setErreur] = useState("");
  const [membreARetirer, setMembreARetirer] = useState(null);
  const [membreVu, setMembreVu] = useState(null);
  const { enLigne, versionMembres } = usePresence();
  const idsEnLigne = new Set((enLigne[cuisine?.id] || []).map((m) => m.id));

  const estProprietaire = role === "proprietaire";

  async function chargerMembres() {
    if (!cuisine?.id) {
      return;
    }

    try {
      const reponse = await fetch(
        `/api/cuisines/${cuisine.id}/membres`,
        { credentials: "include" },
      );

      if (!reponse.ok) {
        throw new Error("Impossible de récupérer les membres.");
      }

      const donnees = await reponse.json();
      setRole(donnees.role);
      setMembres(donnees.membres);
      setErreur("");
    } catch (err) {
      console.error(err);
      setErreur(err.message);
    }
  }

  useEffect(() => {
    chargerMembres();
  }, [cuisine?.id, versionMembres]);

  async function retirerMembre() {
    if (!cuisine?.id || !membreARetirer) {
      return;
    }

    try {
      const reponse = await fetch(
        `/api/cuisines/${cuisine.id}/membres/${membreARetirer.id}`,
        {
          method: "DELETE",
          credentials: "include",
        },
      );

      if (reponse.status === 403) {
        throw new Error("Seul le propriétaire peut retirer un membre.");
      }
      if (!reponse.ok) {
        throw new Error("Impossible de retirer le membre.");
      }

      setMembreARetirer(null);
      await chargerMembres();
    } catch (err) {
      console.error(err);
      setErreur(err.message);
      setMembreARetirer(null);
    }
  }

  if (!cuisine) {
    return (
      <div className="rc-wrap rc-page">
        <div className="rc-empty">
          <h3>Aucune cuisine sélectionnée</h3>
          <p className="rc-muted">Ouvrez d’abord une cuisine partagée.</p>
          <button className="rc-btn rc-btn--primary" type="button" onClick={() => onNavigate("cuisines")}>
            Mes cuisines
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="rc-wrap rc-page">
      <div className="rc-row-between rc-mb-24">
        <div>
          <p className="rc-kicker">{cuisine.nom}</p>
          <h1 className="rc-title">Membres</h1>
          <p className="rc-subtitle rc-mt-8">
            {estProprietaire
              ? "Seul le propriétaire peut retirer un membre ou partager le code."
              : "Vous pouvez consulter les membres. Seul le propriétaire peut les gérer."}
          </p>
        </div>
        <button className="rc-btn rc-btn--outline" type="button" onClick={() => onNavigate("fiche")}>
          Retour à la cuisine
        </button>
      </div>

      {erreur ? <div className="rc-alert rc-alert--error rc-mb-16">{erreur}</div> : null}

      {membreVu ? (
        <PublicationsMembre
          key={membreVu.id}
          membre={membreVu}
          estVous={membreVu.id === utilisateur?.id}
          onRetour={() => setMembreVu(null)}
        />
      ) : null}

      {!membreVu && estProprietaire && cuisine.codeInvitation ? (
        <div className="rc-card rc-card--pad rc-mb-24">
          <h3 style={{ marginTop: 0 }}>Code d’invitation</h3>
          <p className="rc-muted">Partagez ce code pour faire rejoindre un membre.</p>
          <div className="rc-row-wrap rc-mt-16">
            <span className="rc-code">{cuisine.codeInvitation}</span>
            <button
              className="rc-btn rc-btn--soft rc-btn--sm"
              type="button"
              onClick={() => navigator.clipboard.writeText(cuisine.codeInvitation)}
            >
              Copier
            </button>
          </div>
        </div>
      ) : null}

      {membreVu ? null : membres.length === 0 ? (
        <div className="rc-empty">
          <h3>Aucun membre</h3>
        </div>
      ) : (
        <div className="rc-card">
          <div className="rc-members-list">
            {membres.map((membre) => {
              const estVous = membre.id === utilisateur?.id;
              return (
                <div className="rc-member" key={membre.id}>
                  <div className="rc-row" style={{ gap: 12 }}>
                    <div className="rc-avatar rc-avatar--lg">
                      {(membre.nom || "?").trim().charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <button
                        type="button"
                        title="Voir ses publications"
                        aria-label={`Voir les publications de ${membre.nom}`}
                        onClick={() => setMembreVu(membre)}
                        style={{
                          background: "none",
                          border: "none",
                          padding: 0,
                          font: "inherit",
                          color: "inherit",
                          cursor: "pointer",
                          textDecoration: "underline dotted",
                          textUnderlineOffset: 4,
                        }}
                      >
                        <strong>{membre.nom}</strong>
                      </button>
                      <span
                        className={`rc-badge ${idsEnLigne.has(membre.id) ? "rc-badge--green" : ""}`}
                        style={{ marginLeft: 8 }}
                      >
                        {idsEnLigne.has(membre.id) ? "● En ligne" : "Hors ligne"}
                      </span>
                      <p className="rc-tiny">
                        {membre.courriel ? `${membre.courriel} · ` : ""}
                        {membre.role === "proprietaire" ? "Propriétaire" : "Membre"}
                      </p>
                    </div>
                  </div>
                  {estVous ? (
                    <span className="rc-badge rc-badge--green">Vous</span>
                  ) : estProprietaire && membre.role !== "proprietaire" ? (
                    <button
                      className="rc-btn rc-btn--danger rc-btn--sm"
                      type="button"
                      onClick={() => setMembreARetirer(membre)}
                    >
                      Retirer
                    </button>
                  ) : (
                    <span className="rc-badge">
                      {membre.role === "proprietaire" ? "Propriétaire" : "Membre"}
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {membreARetirer && (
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
          <div className="rc-card rc-card--pad" style={{ maxWidth: 400, width: "100%", background: "white" }}>
            <h3>Retirer ce membre ?</h3>
            <p className="rc-muted rc-mt-8">
              <strong>{membreARetirer.nom}</strong> n’aura plus accès à cette cuisine.
            </p>
            <div className="rc-btn-group rc-mt-24" style={{ justifyContent: "flex-end", gap: 10 }}>
              <button className="rc-btn rc-btn--outline" type="button" onClick={() => setMembreARetirer(null)}>
                Annuler
              </button>
              <button
                className="rc-btn rc-btn--primary"
                type="button"
                style={{ backgroundColor: "#d9534f", borderColor: "#d9534f" }}
                onClick={retirerMembre}
              >
                Retirer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}