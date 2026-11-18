import { useEffect, useState } from "react";
import Inventaire from "./Inventaire.jsx";

// Onglet « Inventaire » : l'inventaire de toutes vos cuisines,
// les partagées d'abord, puis votre cuisine privée.
export default function InventaireGlobal({ onNavigate }) {
  const [cuisines, setCuisines] = useState(null); // null = chargement
  const [erreur, setErreur] = useState("");
  const [filtre, setFiltre] = useState("toutes");

  useEffect(() => {
    let annule = false;

    async function charger() {
      try {
        const reponse = await fetch("/api/cuisines", { credentials: "include" });
        if (!reponse.ok) {
          throw new Error("Impossible de récupérer vos cuisines.");
        }
        const donnees = await reponse.json();
        if (!annule) setCuisines(donnees);
      } catch (e) {
        console.error(e);
        if (!annule) {
          setErreur(e.message);
          setCuisines([]);
        }
      }
    }

    charger();
    return () => {
      annule = true;
    };
  }, []);

  const partagees = (cuisines || []).filter((c) => c.type === "partagee");
  const privees = (cuisines || []).filter((c) => c.type === "personnelle");
  const visibles = [
    ...(filtre === "personnelle" ? [] : partagees),
    ...(filtre === "partagee" ? [] : privees),
  ];

  return (
    <div className="rc-wrap rc-page">
      <div className="rc-row-between rc-mb-24">
        <div>
          <p className="rc-kicker">Inventaire</p>
          <h1 className="rc-title">Tous mes inventaires</h1>
          <p className="rc-subtitle rc-mt-8">
            Les ingrédients de vos cuisines partagées et de votre cuisine privée, au même endroit.
          </p>
        </div>

        <div className="rc-btn-group">
          {[
            ["toutes", "Toutes"],
            ["partagee", "Partagées"],
            ["personnelle", "Privée"],
          ].map(([valeur, libelle]) => (
            <button
              key={valeur}
              type="button"
              className={`rc-btn rc-btn--sm ${filtre === valeur ? "rc-btn--primary" : "rc-btn--outline"}`}
              onClick={() => setFiltre(valeur)}
            >
              {libelle}
            </button>
          ))}
        </div>
      </div>

      {erreur && <div className="rc-alert rc-alert--error" role="alert">{erreur}</div>}

      {cuisines === null ? (
        <p className="rc-muted">Chargement…</p>
      ) : cuisines.length === 0 ? (
        <div className="rc-empty">
          <h3 style={{ margin: "0 0 8px" }}>Aucune cuisine pour l'instant</h3>
          <p className="rc-muted" style={{ margin: "0 auto 20px", maxWidth: 420 }}>
            Créez une cuisine ou rejoignez une cuisine partagée avec un code d'invitation.
          </p>
          <div className="rc-btn-group" style={{ justifyContent: "center" }}>
            <button className="rc-btn rc-btn--outline" type="button" onClick={() => onNavigate("rejoindre")}>
              Rejoindre
            </button>
            <button className="rc-btn rc-btn--primary" type="button" onClick={() => onNavigate("nouvelle")}>
              Nouvelle cuisine
            </button>
          </div>
        </div>
      ) : visibles.length === 0 ? (
        <div className="rc-empty">
          <p className="rc-muted" style={{ margin: 0 }}>
            {filtre === "partagee"
              ? "Vous n'avez aucune cuisine partagée."
              : "Vous n'avez pas de cuisine privée."}
          </p>
        </div>
      ) : (
        <div className="rc-stack rc-stack-24">
          {visibles.map((cuisine) => (
            <section
              key={cuisine.id}
              style={{ borderBottom: "1px solid var(--rc-line)", paddingBottom: 32 }}
            >
              <Inventaire cuisine={cuisine} integre />
            </section>
          ))}
        </div>
      )}
    </div>
  );
}