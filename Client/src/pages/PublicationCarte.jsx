const ICONES = { partagee: "👥", personnelle: "🏠" };

function formaterDate(valeur) {
  const date = new Date(valeur);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleString("fr-CA", { dateStyle: "medium", timeStyle: "short" });
}

function Medias({ medias }) {
  if (!medias || medias.length === 0) return null;
  const colonnes = medias.length === 1 ? "1fr" : "1fr 1fr";
  const style = { width: "100%", maxHeight: 420, objectFit: "cover", borderRadius: 14, background: "#000" };

  return (
    <div style={{ display: "grid", gridTemplateColumns: colonnes, gap: 8, marginTop: 12 }}>
      {medias.map((m) =>
        m.type === "video" ? (
          <video key={m.id} src={m.url} controls preload="metadata" playsInline style={style} />
        ) : (
          <a key={m.id} href={m.url} target="_blank" rel="noreferrer">
            <img src={m.url} alt="Photo de la publication" loading="lazy" style={style} />
          </a>
        ),
      )}
    </div>
  );
}

// Une publication : auteur, cuisines, date, texte, photos et vidéos.
export default function PublicationCarte({ publication: p, onSupprimer }) {
  return (
    <article className="rc-card rc-card--pad">
      <div className="rc-row-between">
        <div>
          <strong>{p.auteur.nom}</strong>
          <p className="rc-muted" style={{ margin: 0 }}>
            {p.cuisines.map((c) => `${ICONES[c.type]} ${c.nom}`).join(" · ")} · {formaterDate(p.dateCreation)}
          </p>
        </div>
        {p.peutSupprimer && onSupprimer && (
          <button
            className="rc-btn rc-btn--ghost rc-btn--sm"
            type="button"
            onClick={() => onSupprimer(p.id)}
          >
            Supprimer
          </button>
        )}
      </div>
      {p.contenu && (
        <p style={{ whiteSpace: "pre-wrap", margin: "12px 0 0" }}>{p.contenu}</p>
      )}
      <Medias medias={p.medias} />
    </article>
  );
}
