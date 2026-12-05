import { useEffect, useMemo, useRef, useState } from "react";
import { useAuth } from "../AuthContext.jsx";
import PublicationCarte from "../components/PublicationCarte.jsx";

const MAX = 1000;
const MEDIAS_MAX = 4;
const TAILLE_IMAGE_MAX = 10 * 1024 * 1024;
const TAILLE_VIDEO_MAX = 50 * 1024 * 1024;
const FORMATS = "image/jpeg,image/png,image/gif,image/webp,video/mp4,video/webm,video/quicktime";
const FORMATS_LISTE = FORMATS.split(",");

const TYPES = {
  partagee: { label: "Cuisine partagée", icone: "👥" },
  personnelle: { label: "Cuisine privée", icone: "🏠" },
};

function formaterTaille(octets) {
  return octets >= 1024 * 1024
    ? `${(octets / (1024 * 1024)).toFixed(1)} Mo`
    : `${Math.max(1, Math.round(octets / 1024))} Ko`;
}

export default function Post({ onNavigate }) {
  const { utilisateur } = useAuth();

  const [cuisines, setCuisines] = useState([]);
  const [publications, setPublications] = useState([]);
  const [filtre, setFiltre] = useState("toutes");
  // "partagee" | "personnelle" | "toutes"
  const [audience, setAudience] = useState("partagee");
  const [cuisineId, setCuisineId] = useState("");
  const [contenu, setContenu] = useState("");
  const [fichiers, setFichiers] = useState([]); // { cle, fichier, apercu, video }
  const [erreur, setErreur] = useState("");
  const [etape, setEtape] = useState(""); // texte affiché pendant l'envoi
  const [envoi, setEnvoi] = useState(false);
  const [chargement, setChargement] = useState(true);
  const champFichier = useRef(null);
  const apercusRef = useRef([]);

  useEffect(() => {
    let annule = false;

    async function charger() {
      try {
        const [rc, rp] = await Promise.all([
          fetch("/api/cuisines", { credentials: "include" }),
          fetch("/api/publications", { credentials: "include" }),
        ]);
        if (annule) return;
        if (rc.ok) setCuisines(await rc.json());
        if (rp.ok) setPublications(await rp.json());
      } catch (e) {
        console.error(e);
        if (!annule) setErreur("Impossible de charger les publications.");
      } finally {
        if (!annule) setChargement(false);
      }
    }

    charger();
    return () => {
      annule = true;
    };
  }, []);

  // Libère les aperçus quand on quitte la page
  useEffect(() => {
    apercusRef.current = fichiers.map((f) => f.apercu);
  }, [fichiers]);
  useEffect(
    () => () => apercusRef.current.forEach((url) => URL.revokeObjectURL(url)),
    [],
  );

  const cuisinesDuType = useMemo(
    () => (audience === "toutes" ? [] : cuisines.filter((c) => c.type === audience)),
    [cuisines, audience],
  );
  const nbPartagees = cuisines.filter((c) => c.type === "partagee").length;
  const nbPrivees = cuisines.filter((c) => c.type === "personnelle").length;

  // Cuisine choisie : celle du menu, ou la première du type par défaut
  const toutesDuTypeDispo = cuisinesDuType.length > 1;
  const cuisineChoisie =
    (cuisineId === "toutes" && toutesDuTypeDispo) ||
    cuisinesDuType.some((c) => String(c.id) === cuisineId)
      ? cuisineId
      : cuisinesDuType[0]
        ? String(cuisinesDuType[0].id)
        : "";
  const publierPartoutDuType = audience !== "toutes" && cuisineChoisie === "toutes";
  const nomDuType = audience === "partagee" ? "partagées" : "privées";

  function choisirFichiers(e) {
    const choisis = Array.from(e.target.files || []);
    e.target.value = "";
    if (choisis.length === 0) return;

    setErreur("");
    const acceptes = [];
    let message = "";

    for (const fichier of choisis) {
      const video = fichier.type.startsWith("video/");
      if (!FORMATS_LISTE.includes(fichier.type)) {
        message = `« ${fichier.name} » : format non accepté (JPEG, PNG, GIF, WebP, MP4, WebM ou MOV).`;
      } else if (fichier.size > (video ? TAILLE_VIDEO_MAX : TAILLE_IMAGE_MAX)) {
        message = `« ${fichier.name} » est trop gros (${formaterTaille(fichier.size)}). Maximum : ${video ? "50 Mo pour une vidéo" : "10 Mo pour une photo"}.`;
      } else if (fichiers.length + acceptes.length >= MEDIAS_MAX) {
        message = `Maximum ${MEDIAS_MAX} photos ou vidéos par publication.`;
      } else {
        acceptes.push({
          cle: `${Date.now()}-${Math.random()}`,
          fichier,
          apercu: URL.createObjectURL(fichier),
          video,
        });
      }
    }

    if (acceptes.length > 0) setFichiers((liste) => [...liste, ...acceptes]);
    if (message) setErreur(message);
  }

  function retirerFichier(cle) {
    setFichiers((liste) => {
      const retire = liste.find((f) => f.cle === cle);
      if (retire) URL.revokeObjectURL(retire.apercu);
      return liste.filter((f) => f.cle !== cle);
    });
  }

  async function lireErreur(res, defaut) {
    const data = await res.json().catch(() => null);
    return data?.erreur || defaut;
  }

  async function envoyerFichier(fichier) {
    const res = await fetch("/api/medias", {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": fichier.type },
      body: fichier,
    });
    if (!res.ok) {
      throw new Error(await lireErreur(res, `Envoi de « ${fichier.name} » impossible.`));
    }
    return res.json();
  }

  async function publier(e) {
    e.preventDefault();
    setErreur("");

    if (audience === "toutes") {
      if (cuisines.length === 0) {
        setErreur("Crée ou rejoins d'abord une cuisine.");
        return;
      }
    } else if (!cuisineChoisie) {
      setErreur(
        audience === "partagee"
          ? "Crée ou rejoins d'abord une cuisine partagée."
          : "Crée d'abord ta cuisine privée.",
      );
      return;
    }
    if (!contenu.trim() && fichiers.length === 0) {
      setErreur("Écris un texte ou ajoute une photo ou une vidéo.");
      return;
    }

    setEnvoi(true);
    const envoyes = [];
    try {
      for (let i = 0; i < fichiers.length; i++) {
        setEtape(`Envoi du fichier ${i + 1} sur ${fichiers.length}…`);
        envoyes.push(await envoyerFichier(fichiers[i].fichier));
      }

      setEtape("Publication…");
      const res = await fetch("/api/publications", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contenu,
          mediaIds: envoyes.map((m) => m.id),
          ...(audience === "toutes"
            ? { toutes: true }
            : {
                cuisineIds: publierPartoutDuType
                  ? cuisinesDuType.map((c) => c.id)
                  : [Number(cuisineChoisie)],
              }),
        }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) throw new Error(data?.erreur || "Publication impossible.");

      setPublications((liste) => [data, ...liste]);
      setContenu("");
      fichiers.forEach((f) => URL.revokeObjectURL(f.apercu));
      setFichiers([]);
    } catch (err) {
      // Retire les fichiers déjà envoyés si la publication n'a pas abouti
      await Promise.all(
        envoyes.map((m) =>
          fetch(`/api/medias/${m.id}`, { method: "DELETE", credentials: "include" }).catch(() => {}),
        ),
      );
      setErreur(err.message);
    } finally {
      setEnvoi(false);
      setEtape("");
    }
  }

  async function supprimer(id) {
    try {
      const res = await fetch(`/api/publications/${id}`, {
        method: "DELETE",
        credentials: "include",
      });
      if (!res.ok && res.status !== 204) {
        throw new Error(await lireErreur(res, "Suppression impossible."));
      }
      setPublications((liste) => liste.filter((p) => p.id !== id));
    } catch (err) {
      setErreur(err.message);
    }
  }

  const visibles = publications.filter(
    (p) => filtre === "toutes" || p.cuisines.some((c) => c.type === filtre),
  );

  const aucuneCuisine =
    audience === "toutes" ? cuisines.length === 0 : cuisinesDuType.length === 0;

  return (
    <div className="rc-page--narrow">
      <p className="rc-kicker">Accueil</p>
      <h1 className="rc-title">
        {utilisateur?.nom ? `Bonjour ${utilisateur.nom}` : "Bonjour"}
      </h1>
      <p className="rc-subtitle rc-mt-8">
        Partagez une nouvelle, une photo ou une vidéo avec vos cuisines partagées, gardez-la dans votre cuisine privée, ou publiez partout à la fois.
      </p>

      <form className="rc-card rc-card--pad rc-stack rc-stack-16 rc-mt-32" onSubmit={publier}>
        <h3 style={{ margin: 0 }}>Ajouter une publication</h3>

        <div className="rc-btn-group" role="group" aria-label="Où publier">
          {[
            ["partagee", `${TYPES.partagee.icone} ${TYPES.partagee.label}`],
            ["personnelle", `${TYPES.personnelle.icone} ${TYPES.personnelle.label}`],
            ["toutes", "📣 Toutes mes cuisines"],
          ].map(([valeur, libelle]) => (
            <button
              key={valeur}
              type="button"
              className={`rc-btn rc-btn--sm ${audience === valeur ? "rc-btn--primary" : "rc-btn--outline"}`}
              aria-pressed={audience === valeur}
              onClick={() => setAudience(valeur)}
            >
              {libelle}
            </button>
          ))}
        </div>

        {audience === "toutes" ? (
          cuisines.length === 0 ? (
            <div className="rc-alert">
              Vous n'avez encore aucune cuisine.{" "}
              <button type="button" className="rc-btn rc-btn--ghost rc-btn--sm" onClick={() => onNavigate("nouvelle")}>
                Créer une cuisine
              </button>
            </div>
          ) : (
            <p className="rc-muted" style={{ margin: 0 }}>
              Sera publié dans vos {cuisines.length} cuisines
              ({nbPrivees} privée{nbPrivees > 1 ? "s" : ""}, {nbPartagees} partagée{nbPartagees > 1 ? "s" : ""}).
              Les membres des cuisines partagées verront la publication.
            </p>
          )
        ) : cuisinesDuType.length === 0 ? (
          <div className="rc-alert">
            {audience === "partagee"
              ? "Vous n'avez aucune cuisine partagée. "
              : "Vous n'avez pas encore de cuisine privée. "}
            <button
              type="button"
              className="rc-btn rc-btn--ghost rc-btn--sm"
              onClick={() => onNavigate(audience === "partagee" ? "rejoindre" : "nouvelle")}
            >
              {audience === "partagee" ? "Rejoindre ou créer" : "Créer une cuisine"}
            </button>
          </div>
        ) : (
          <div className="rc-field">
            <label className="rc-label" htmlFor="pub-cuisine">Cuisine</label>
            <select
              id="pub-cuisine"
              className="rc-select"
              value={cuisineChoisie}
              onChange={(e) => setCuisineId(e.target.value)}
            >
              {toutesDuTypeDispo && (
                <option value="toutes">
                  Toutes mes cuisines {nomDuType} ({cuisinesDuType.length})
                </option>
              )}
              {cuisinesDuType.map((c) => (
                <option key={c.id} value={c.id}>{c.nom}</option>
              ))}
            </select>
            {publierPartoutDuType && (
              <small className="rc-muted">
                Sera publié dans vos {cuisinesDuType.length} cuisines {nomDuType} :{" "}
                {cuisinesDuType.map((c) => c.nom).join(", ")}.
              </small>
            )}
          </div>
        )}

        <div className="rc-field">
          <label className="rc-label" htmlFor="pub-contenu">Votre publication</label>
          <textarea
            id="pub-contenu"
            className="rc-textarea"
            rows={3}
            maxLength={MAX}
            placeholder={
              audience === "personnelle"
                ? "Ex. : Penser à utiliser les tomates avant vendredi."
                : "Ex. : J'ai acheté du lait, servez-vous !"
            }
            value={contenu}
            onChange={(e) => setContenu(e.target.value)}
          />
          <small className="rc-muted">{contenu.length}/{MAX}</small>
        </div>

        <div className="rc-stack rc-stack-12">
          <input
            ref={champFichier}
            type="file"
            accept={FORMATS}
            multiple
            hidden
            onChange={choisirFichiers}
          />
          <div className="rc-row-between">
            <button
              type="button"
              className="rc-btn rc-btn--outline rc-btn--sm"
              disabled={envoi || fichiers.length >= MEDIAS_MAX}
              onClick={() => champFichier.current?.click()}
            >
              📷 Ajouter une photo ou une vidéo
            </button>
            <small className="rc-muted">
              {fichiers.length}/{MEDIAS_MAX} · photo 10 Mo, vidéo 50 Mo max
            </small>
          </div>

          {fichiers.length > 0 && (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(120px, 1fr))", gap: 8 }}>
              {fichiers.map((f) => (
                <div key={f.cle} style={{ position: "relative" }}>
                  {f.video ? (
                    <video src={f.apercu} muted playsInline preload="metadata" style={{ width: "100%", height: 110, objectFit: "cover", borderRadius: 12, background: "#000" }} />
                  ) : (
                    <img src={f.apercu} alt={f.fichier.name} style={{ width: "100%", height: 110, objectFit: "cover", borderRadius: 12 }} />
                  )}
                  <button
                    type="button"
                    aria-label={`Retirer ${f.fichier.name}`}
                    disabled={envoi}
                    onClick={() => retirerFichier(f.cle)}
                    style={{ position: "absolute", top: 6, right: 6, width: 26, height: 26, borderRadius: 13, border: "none", background: "rgba(0,0,0,0.65)", color: "white", cursor: "pointer", lineHeight: 1 }}
                  >
                    ✕
                  </button>
                  <small className="rc-muted" style={{ display: "block", marginTop: 2 }}>
                    {f.video ? "🎬 " : ""}{formaterTaille(f.fichier.size)}
                  </small>
                </div>
              ))}
            </div>
          )}
        </div>

        {erreur && <div className="rc-alert rc-alert--error" role="alert">{erreur}</div>}

        <div className="rc-btn-group" style={{ alignItems: "center" }}>
          <button
            className="rc-btn rc-btn--primary"
            type="submit"
            disabled={envoi || aucuneCuisine}
          >
            {envoi
              ? etape || "Publication…"
              : audience === "toutes" || publierPartoutDuType
                ? "Publier partout"
                : "Publier"}
          </button>
        </div>
      </form>

      <div className="rc-row-between rc-mt-32 rc-mb-16">
        <h2 className="rc-title" style={{ fontSize: 24 }}>Publications</h2>
        <div className="rc-btn-group">
          {[
            ["toutes", "Toutes"],
            ["partagee", "Partagées"],
            ["personnelle", "Privées"],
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

      {chargement ? (
        <p className="rc-muted">Chargement…</p>
      ) : visibles.length === 0 ? (
        <div className="rc-empty">
          <p className="rc-muted" style={{ margin: 0 }}>Aucune publication pour l'instant.</p>
        </div>
      ) : (
        <div className="rc-stack rc-stack-16">
          {visibles.map((p) => (
            <PublicationCarte key={p.id} publication={p} onSupprimer={supprimer} />
          ))}
        </div>
      )}
    </div>
  );
}