import { useEffect, useState } from "react";
import PublicationCarte from "./PublicationCarte.jsx";

// Les publications d'un membre, limitées à celles que vous avez le droit de voir
// (les cuisines que vous partagez avec lui).
export default function PublicationsMembre({ membre, estVous, onRetour }) {
  const [publications, setPublications] = useState(null); // null = chargement
  const [erreur, setErreur] = useState("");

  useEffect(() => {
    let annule = false;

    async function charger() {
      try {
        const reponse = await fetch(`/api/publications?auteurId=${membre.id}`, {
          credentials: "include",
        });
        if (!reponse.ok) {
          throw new Error("Impossible de récupérer les publications.");
        }
        const donnees = await reponse.json();
        if (!annule) setPublications(donnees);
      } catch (e) {
        console.error(e);
        if (!annule) {
          setErreur(e.message);
          setPublications([]);
        }
      }
    }

    charger();
    return () => {
      annule = true;
    };
  }, [membre.id]);

  async function supprimer(id) {
    try {
      const reponse = await fetch(`/api/publications/${id}`, {
        method: "DELETE",
        credentials: "include",
      });
      if (!reponse.ok && reponse.status !== 204) {
        const data = await reponse.json().catch(() => null);
        throw new Error(data?.erreur || "Suppression impossible.");
      }
      setPublications((liste) => liste.filter((p) => p.id !== id));
    } catch (e) {
      setErreur(e.message);
    }
  }

  return (
    <div>
      <div className="rc-row-between rc-mb-16">
        <div className="rc-row" style={{ gap: 12 }}>
          <div className="rc-avatar rc-avatar--lg" aria-hidden="true">
            {(membre.nom || "?").trim().charAt(0).toUpperCase()}
          </div>
          <div>
            <h2 className="rc-title" style={{ fontSize: 26 }}>
              {estVous ? "Mes publications" : `Publications de ${membre.nom}`}
            </h2>
            <p className="rc-muted" style={{ margin: 0 }}>
              Seulement celles des cuisines que vous partagez.
            </p>
          </div>
        </div>
        <button className="rc-btn rc-btn--outline rc-btn--sm" type="button" onClick={onRetour}>
          ← Retour aux membres
        </button>
      </div>

      {erreur && <div className="rc-alert rc-alert--error rc-mb-16" role="alert">{erreur}</div>}

      {publications === null ? (
        <p className="rc-muted">Chargement…</p>
      ) : publications.length === 0 ? (
        <div className="rc-empty">
          <p className="rc-muted" style={{ margin: 0 }}>
            {estVous ? "Vous n'avez" : `${membre.nom} n'a`} aucune publication pour l'instant.
          </p>
        </div>
      ) : (
        <div className="rc-stack rc-stack-16">
          {publications.map((p) => (
            <PublicationCarte key={p.id} publication={p} onSupprimer={supprimer} />
          ))}
        </div>
      )}
    </div>
  );
}
