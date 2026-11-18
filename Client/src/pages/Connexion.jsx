
import { useState } from "react";
import { useAuth } from "../AuthContext.jsx";
 
export default function Connexion({ onNavigate }) {
  const { connexion } = useAuth();
  const [courriel, setCourriel] = useState("");
  const [motDePasse, setMotDePasse] = useState("");
  const [erreur, setErreur] = useState("");
  const [enCours, setEnCours] = useState(false);
 
  async function soumettre(e) {
    e.preventDefault();
    setErreur("");
    setEnCours(true);
    try {
      await connexion({ courriel, motDePasse });
      onNavigate?.("post");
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
          <p className="rc-badge">Bon retour</p>
          <h1>Votre cuisine vous attend.</h1>
          <p style={{ opacity: 0.82, maxWidth: 420, lineHeight: 1.7 }}>
            Retrouvez vos inventaires, vos recettes possibles et vos cuisines partagées.
          </p>
        </div>
        <p className="rc-tiny" style={{ color: "rgba(255,255,255,.7)" }}>
          Moins de gaspillage. Plus de repas partagés.
        </p>
      </aside>
 
      <section className="rc-auth-form">
        <p className="rc-kicker">Connexion</p>
        <h2 className="rc-title">Ouvrir une session</h2>
        <p className="rc-subtitle rc-mt-8">Entrez votre courriel et votre mot de passe.</p>
 
        <form className="rc-stack rc-stack-16 rc-mt-32" onSubmit={soumettre}>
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
              className="rc-input"
              type="password"
              name="motDePasse"
              autoComplete="current-password"
              value={motDePasse}
              onChange={(e) => setMotDePasse(e.target.value)}
              placeholder="••••••••"
              required
            />
          </label>
          {erreur ? <div className="rc-alert rc-alert--error">{erreur}</div> : null}
          <button className="rc-btn rc-btn--primary rc-btn--lg rc-w-full" type="submit" disabled={enCours}>
            {enCours ? "Connexion…" : "Se connecter"}
          </button>
        </form>
 
        <div className="rc-mt-24">
          <p className="rc-tiny" style={{ textAlign: "center" }}>
            Ou continuer avec
          </p>
 
          <button
            className="rc-btn rc-btn--outline rc-btn--lg rc-w-full"
            type="button"
            onClick={() => {
              window.location.href = "http://localhost:3001/api/auth/github";
            }}
          >
            Se connecter avec GitHub
          </button>
        </div>
 
        <p className="rc-tiny rc-mt-24">
          Pas encore de compte ?{" "}
          <button className="rc-btn rc-btn--ghost rc-btn--sm" type="button" onClick={() => onNavigate?.("inscription")}>
            S’inscrire
          </button>
        </p>
      </section>
    </div>
  );
}