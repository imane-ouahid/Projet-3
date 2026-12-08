import { useEffect, useState } from "react";

const JOURS_SEMAINE = ["Lun", "Mar", "Mer", "Jeu", "Ven", "Sam", "Dim"];

function formaterDateISO(dateObj) {
  const annee = dateObj.getFullYear();
  const mois = String(dateObj.getMonth() + 1).padStart(2, "0");
  const jour = String(dateObj.getDate()).padStart(2, "0");
  return `${annee}-${mois}-${jour}`;
}

function parserDateISO(isoStr) {
  const [a, m, j] = String(isoStr).split("-").map(Number);
  return new Date(a, (m || 1) - 1, j || 1);
}

function obtenirLundiDeLaSemaine(dateObj) {
  const copie = new Date(
    dateObj.getFullYear(),
    dateObj.getMonth(),
    dateObj.getDate()
  );
  const jourSemaine = copie.getDay();
  const decalage = jourSemaine === 0 ? -6 : 1 - jourSemaine;
  copie.setDate(copie.getDate() + decalage);
  return copie;
}

function construireJoursSemaine(dateReference) {
  const lundi = obtenirLundiDeLaSemaine(dateReference);
  return Array.from({ length: 7 }, (_, index) => {
    const d = new Date(
      lundi.getFullYear(),
      lundi.getMonth(),
      lundi.getDate() + index
    );
    return {
      iso: formaterDateISO(d),
      numero: d.getDate(),
      dansMois: d.getMonth() === dateReference.getMonth(),
    };
  });
}

function construireGrilleMois(dateReference) {
  const premierJourMois = new Date(
    dateReference.getFullYear(),
    dateReference.getMonth(),
    1
  );
  const debutGrille = obtenirLundiDeLaSemaine(premierJourMois);

  return Array.from({ length: 42 }, (_, index) => {
    const d = new Date(
      debutGrille.getFullYear(),
      debutGrille.getMonth(),
      debutGrille.getDate() + index
    );
    return {
      iso: formaterDateISO(d),
      numero: d.getDate(),
      dansMois: d.getMonth() === dateReference.getMonth(),
    };
  });
}

function formaterTitrePeriode(dateReference, modeVue) {
  if (modeVue === "semaine") {
    const jours = construireJoursSemaine(dateReference);
    const debut = parserDateISO(jours[0].iso);
    const fin = parserDateISO(jours[6].iso);
    const opts = { day: "numeric", month: "short" };
    return `${debut.toLocaleDateString("fr-CA", opts)} – ${fin.toLocaleDateString(
      "fr-CA",
      { ...opts, year: "numeric" }
    )}`;
  }
  return dateReference.toLocaleDateString("fr-CA", {
    month: "long",
    year: "numeric",
  });
}

export default function Planning({ onNavigate, onOuvrirRecette }) {
  const aujourdHuiISO = formaterDateISO(new Date());

  const [repasListe, setRepasListe] = useState([]);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState("");
  const [message, setMessage] = useState("");

  const [modeVue, setModeVue] = useState("semaine");
  const [dateReference, setDateReference] = useState(() => new Date());
  const [dateSelectionnee, setDateSelectionnee] = useState(aujourdHuiISO);

  const [repasEnEditionId, setRepasEnEditionId] = useState(null);
  const [editDate, setEditDate] = useState("");
  const [editMoment, setEditMoment] = useState("souper");
  const [editNote, setEditNote] = useState("");
  const [sauvegardeEnCours, setSauvegardeEnCours] = useState(false);

  async function chargerPlanning() {
    const response = await fetch("/api/planning", {
      credentials: "include",
    });
    const data = await response.json();
    if (!response.ok) {
      throw new Error(data?.erreur || "Impossible de charger le planning.");
    }
    setRepasListe(data.repas || []);
  }

  useEffect(() => {
    async function init() {
      try {
        await chargerPlanning();
      } catch (error) {
        setErreur(error.message);
      } finally {
        setChargement(false);
      }
    }
    init();
  }, []);

  function naviguerPeriode(delta) {
    const copie = new Date(
      dateReference.getFullYear(),
      dateReference.getMonth(),
      dateReference.getDate()
    );
    if (modeVue === "semaine") {
      copie.setDate(copie.getDate() + delta * 7);
    } else {
      copie.setMonth(copie.getMonth() + delta);
    }
    setDateReference(copie);
  }

  function allerAujourdhui() {
    const maintenant = new Date();
    setDateReference(maintenant);
    setDateSelectionnee(formaterDateISO(maintenant));
  }

  function demarrerEdition(repas) {
    setErreur("");
    setMessage("");
    setRepasEnEditionId(repas.id);
    setEditDate(repas.dateRepas);
    setEditMoment(repas.momentRepas);
    setEditNote(repas.note || "");
  }

  async function enregistrerEdition(e, repasId) {
    e.preventDefault();
    setErreur("");
    setMessage("");
    setSauvegardeEnCours(true);

    try {
      const response = await fetch(`/api/planning/${repasId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          dateRepas: editDate,
          momentRepas: editMoment,
          note: editNote,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(
          data?.erreur || "Impossible de mettre à jour ce repas."
        );
      }

      setRepasListe((actuels) =>
        actuels.map((item) => (item.id === repasId ? data.repas : item))
      );
      setDateSelectionnee(data.repas.dateRepas);
      setRepasEnEditionId(null);
      setMessage("Repas mis à jour.");
    } catch (error) {
      setErreur(error.message);
    } finally {
      setSauvegardeEnCours(false);
    }
  }

  async function supprimerRepas(repasId) {
    setErreur("");
    setMessage("");

    try {
      const response = await fetch(`/api/planning/${repasId}`, {
        method: "DELETE",
        credentials: "include",
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data?.erreur || "Impossible de supprimer ce repas.");
      }

      setRepasListe((actuels) => actuels.filter((item) => item.id !== repasId));
      if (repasEnEditionId === repasId) {
        setRepasEnEditionId(null);
      }
      setMessage("Repas retiré du planning.");
    } catch (error) {
      setErreur(error.message);
    }
  }

  if (chargement) {
    return (
      <div className="rc-wrap rc-page">
        <p>Chargement du planning...</p>
      </div>
    );
  }

  const joursCalendrier =
    modeVue === "semaine"
      ? construireJoursSemaine(dateReference)
      : construireGrilleMois(dateReference);

  const repasParDate = new Map();
  for (const r of repasListe) {
    if (!repasParDate.has(r.dateRepas)) {
      repasParDate.set(r.dateRepas, []);
    }
    repasParDate.get(r.dateRepas).push(r);
  }

  const repasJourSelectionne = repasParDate.get(dateSelectionnee) || [];

  return (
    <div className="rc-wrap rc-page">
      <div className="rc-row-between rc-mb-24">
        <div>
          <h1 className="rc-title">Planning</h1>
          <p className="rc-subtitle rc-mt-8">
            Visualisez vos repas planifiés et ajoutez des notes pour chaque jour.
          </p>
        </div>

        <button
          type="button"
          className="rc-btn rc-btn--outline rc-btn--sm"
          onClick={() => onNavigate?.("recettes")}
        >
          ← Voir les recettes
        </button>
      </div>

      {erreur && (
        <div className="rc-alert rc-alert--error rc-mb-16">{erreur}</div>
      )}
      {message && <div className="rc-alert rc-mb-16">{message}</div>}

      <div className="rc-card rc-card--pad rc-mb-24">
        <div className="rc-row-between rc-mb-16">
          <div className="rc-row-wrap">
            <button
              type="button"
              className="rc-btn rc-btn--outline rc-btn--sm"
              onClick={() => naviguerPeriode(-1)}
            >
              ←
            </button>
            <button
              type="button"
              className="rc-btn rc-btn--outline rc-btn--sm"
              onClick={allerAujourdhui}
            >
              Aujourd&apos;hui
            </button>
            <button
              type="button"
              className="rc-btn rc-btn--outline rc-btn--sm"
              onClick={() => naviguerPeriode(1)}
            >
              →
            </button>
            <h2 className="rc-title" style={{ fontSize: 20, marginLeft: 8 }}>
              {formaterTitrePeriode(dateReference, modeVue)}
            </h2>
          </div>

          <div className="rc-btn-group">
            <button
              type="button"
              className={`rc-btn rc-btn--sm ${
                modeVue === "semaine" ? "rc-btn--primary" : "rc-btn--outline"
              }`}
              onClick={() => setModeVue("semaine")}
            >
              Semaine
            </button>
            <button
              type="button"
              className={`rc-btn rc-btn--sm ${
                modeVue === "mois" ? "rc-btn--primary" : "rc-btn--outline"
              }`}
              onClick={() => setModeVue("mois")}
            >
              Mois
            </button>
          </div>
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(7, minmax(0, 1fr))",
            gap: 8,
            marginBottom: 8,
          }}
        >
          {JOURS_SEMAINE.map((jour) => (
            <div
              key={jour}
              className="rc-tiny"
              style={{ textAlign: "center", fontWeight: 600 }}
            >
              {jour}
            </div>
          ))}
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(7, minmax(0, 1fr))",
            gap: 8,
          }}
        >
          {joursCalendrier.map((jour) => {
            const itemsJour = repasParDate.get(jour.iso) || [];
            const estSelectionne = jour.iso === dateSelectionnee;
            const estAujourdhui = jour.iso === aujourdHuiISO;

            return (
              <div
                key={jour.iso}
                onClick={() => {
                  setDateSelectionnee(jour.iso);
                  setRepasEnEditionId(null);
                }}
                style={{
                  minHeight: modeVue === "semaine" ? 130 : 96,
                  padding: 8,
                  borderRadius: 10,
                  cursor: "pointer",
                  border: estSelectionne
                    ? "2px solid var(--rc-primary, #2b7a4b)"
                    : "1px solid var(--rc-line, #e2e8f0)",
                  backgroundColor: estSelectionne
                    ? "rgba(43, 122, 75, 0.06)"
                    : jour.dansMois
                      ? "transparent"
                      : "rgba(0, 0, 0, 0.02)",
                  display: "flex",
                  flexDirection: "column",
                  gap: 6,
                }}
              >
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                  }}
                >
                  <span
                    style={{
                      fontWeight: estAujourdhui || estSelectionne ? 700 : 500,
                      opacity: jour.dansMois ? 1 : 0.45,
                    }}
                  >
                    {jour.numero}
                  </span>
                  {estAujourdhui && (
                    <span className="rc-badge rc-badge--green">Auj.</span>
                  )}
                </div>

                <div className="rc-stack rc-stack-8">
                  {itemsJour.map((repas) => (
                    <div
                      key={repas.id}
                      style={{
                        fontSize: 12,
                        padding: "4px 6px",
                        borderRadius: 6,
                        backgroundColor: "rgba(43, 122, 75, 0.12)",
                      }}
                    >
                      <div style={{ fontWeight: 600 }}>{repas.nom}</div>
                      <div className="rc-tiny">{repas.momentRepas}</div>
                      {repas.note && (
                        <div className="rc-tiny" style={{ fontStyle: "italic" }}>
                          📝 {repas.note}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <section className="rc-card rc-card--pad">
        <div className="rc-row-between rc-mb-16">
          <h3 style={{ margin: 0 }}>
            Repas et notes du {dateSelectionnee}
          </h3>
          <button
            type="button"
            className="rc-btn rc-btn--soft rc-btn--sm"
            onClick={() => onNavigate?.("recettes")}
          >
            + Ajouter un repas depuis une recette
          </button>
        </div>

        {repasJourSelectionne.length === 0 ? (
          <p className="rc-muted" style={{ margin: 0 }}>
            Aucun repas planifié pour cette date. Ouvrez une recette et
            cliquez sur « Planifier ce repas » pour en ajouter un.
          </p>
        ) : (
          <div className="rc-stack rc-stack-16">
            {repasJourSelectionne.map((repas) => {
              const enEdition = repasEnEditionId === repas.id;

              return (
                <div
                  key={repas.id}
                  style={{
                    padding: 14,
                    borderRadius: 10,
                    border: "1px solid var(--rc-line, #e2e8f0)",
                  }}
                >
                  {enEdition ? (
                    <form
                      onSubmit={(e) => enregistrerEdition(e, repas.id)}
                      className="rc-stack rc-stack-12"
                    >
                      <div className="rc-grid rc-grid-2">
                        <label className="rc-field">
                          <span className="rc-label">Date</span>
                          <input
                            className="rc-input"
                            type="date"
                            value={editDate}
                            onChange={(e) => setEditDate(e.target.value)}
                            required
                          />
                        </label>

                        <label className="rc-field">
                          <span className="rc-label">Moment du repas</span>
                          <select
                            className="rc-input"
                            value={editMoment}
                            onChange={(e) => setEditMoment(e.target.value)}
                          >
                            <option value="déjeuner">Déjeuner</option>
                            <option value="dîner">Dîner</option>
                            <option value="souper">Souper</option>
                            <option value="collation">Collation</option>
                          </select>
                        </label>
                      </div>

                      <label className="rc-field">
                        <span className="rc-label">Note</span>
                        <input
                          className="rc-input"
                          type="text"
                          value={editNote}
                          onChange={(e) => setEditNote(e.target.value)}
                          placeholder="Ex. Penser à acheter du fromage ou décongeler la veille..."
                        />
                      </label>

                      <div className="rc-btn-group">
                        <button
                          type="button"
                          className="rc-btn rc-btn--outline rc-btn--sm"
                          onClick={() => setRepasEnEditionId(null)}
                        >
                          Annuler
                        </button>
                        <button
                          type="submit"
                          className="rc-btn rc-btn--primary rc-btn--sm"
                          disabled={sauvegardeEnCours}
                        >
                          {sauvegardeEnCours
                            ? "Enregistrement..."
                            : "Enregistrer"}
                        </button>
                      </div>
                    </form>
                  ) : (
                    <div className="rc-row-between">
                      <div>
                        <div className="rc-row-wrap">
                          <strong
                            style={{ cursor: "pointer" }}
                            onClick={() => onOuvrirRecette?.(repas.recetteId)}
                          >
                            {repas.nom}
                          </strong>
                          <span className="rc-badge rc-badge--green">
                            {repas.momentRepas}
                          </span>
                        </div>

                        <p className="rc-muted rc-mt-8" style={{ marginBottom: 0 }}>
                          {repas.note
                            ? `📝 ${repas.note}`
                            : "Aucune note pour ce repas."}
                        </p>
                      </div>

                      <div className="rc-btn-group">
                        <button
                          type="button"
                          className="rc-btn rc-btn--outline rc-btn--sm"
                          onClick={() => demarrerEdition(repas)}
                        >
                          Note / Modifier
                        </button>
                        <button
                          type="button"
                          className="rc-btn rc-btn--outline rc-btn--sm"
                          style={{
                            color: "#d9534f",
                            borderColor: "#d9534f",
                          }}
                          onClick={() => supprimerRepas(repas.id)}
                        >
                          Supprimer
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
