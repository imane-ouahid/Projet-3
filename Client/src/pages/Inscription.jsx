import { useState } from "react";
import { useAuth } from "../AuthContext.jsx";

export default function Inscription({ onNavigate }) {
  const { inscription } = useAuth();
  const [nom, setNom] = useState("");
  const [courriel, setCourriel] = useState("");
  const [motDePasse, setMotDePasse] = useState("");
  const [erreur, setErreur] = useState("");
  const [enCours, setEnCours] = useState(false);

  async function soumettre(e) {
    e.preventDefault();
    setErreur("");
    if (motDePasse.length < 8) {
      setErreur("Le mot de passe doit contenir au moins 8 caractères.");
      return;
    }
    setEnCours(true);
    try {
      await inscription({ nom, courriel, motDePasse });
      onNavigate?.("cuisines");
    } catch (err) {
      setErreur(err.message);
    } finally {
      setEnCours(false);
    }
  }

  return (
    <div className="rc-split">
      <aside className="rc-auth-panel">
        <div className="rc-brand" style={{ color: "white" }}>
          <img src="/bonLogo.png" alt="" className="rc-logo" />
          RichCook
        </div>
        <div>
          <p className="rc-badge rc-badge--ink">Nouveau</p>
          <h1>Rejoignez la cuisine collaborative.</h1>
          <p style={{ opacity: 0.82, maxWidth: 420, lineHeight: 1.7 }}>
            Un compte pour gérer vos ingrédients, inviter vos proches et cuisiner ce que vous avez vraiment.
          </p>
        </div>
        <p className="rc-tiny" style={{ color: "rgba(255,255,255,.7)" }}>
          Gratuit. Pensé pour les colocs, les familles et les amis.
        </p>
      </aside>

      <section className="rc-auth-form">
        <p className="rc-kicker">Inscription</p>
        <h2 className="rc-title">Créer un compte</h2>
        <p className="rc-subtitle rc-mt-8">Quelques infos, et votre cuisine personnelle est prête.</p>

        <form className="rc-stack rc-stack-16 rc-mt-32" onSubmit={soumettre}>
          <label className="rc-field">
            <span className="rc-label">Nom</span>
            <input
              className={`rc-input${erreur && !nom.trim() ? " is-invalid" : ""}`}
              type="text"
              name="nom"
              autoComplete="name"
              value={nom}
              onChange={(e) => setNom(e.target.value)}
              placeholder="Votre nom"
              required
            />
          </label>
          <label className="rc-field">
            <span className="rc-label">Courriel</span>
            <input
              className="rc-input"
              type="email"
              name="courriel"
              autoComplete="email"
              value={courriel}
              onChange={(e) => setCourriel(e.target.value)}
              placeholder="vous@exemple.com"
              required
            />
          </label>
          <label className="rc-field">
            <span className="rc-label">Mot de passe</span>
            <input
              className={`rc-input${erreur.includes("mot de passe") ? " is-invalid" : ""}`}
              type="password"
              name="motDePasse"
              autoComplete="new-password"
              value={motDePasse}
              onChange={(e) => setMotDePasse(e.target.value)}
              placeholder="Au moins 8 caractères"
              required
            />
          </label>
          {erreur ? <div className="rc-alert rc-alert--error">{erreur}</div> : null}
          <button className="rc-btn rc-btn--primary rc-btn--lg rc-w-full" type="submit" disabled={enCours}>
            {enCours ? "Création…" : "Créer mon compte"}
          </button>
        </form>

        <p className="rc-tiny rc-mt-24">
          Déjà inscrit ?{" "}
          <button className="rc-btn rc-btn--ghost rc-btn--sm" type="button" onClick={() => onNavigate?.("connexion")}>
            Se connecter
          </button>
        </p>
      </section>
    </div>
  );
}
