import { useAuth } from "../AuthContext.jsx";

export default function MesCuisines({ onNavigate }) {
  const { utilisateur } = useAuth();

  return (
    <div className="rc-wrap rc-page">
      <div className="rc-row-between rc-mb-24">
        <div>
          <p className="rc-kicker">Tableau de bord</p>
          <h1 className="rc-title">Mes cuisines</h1>
          <p className="rc-subtitle rc-mt-8">
            {utilisateur?.nom
              ? `${utilisateur.nom}, vos cuisines personnelles et partagées, au même endroit.`
              : "Vos cuisines personnelles et partagées, au même endroit."}
          </p>
        </div>
        <div className="rc-btn-group">
          <button className="rc-btn rc-btn--outline" type="button" onClick={() => onNavigate("rejoindre")}>
            Rejoindre
          </button>
          <button className="rc-btn rc-btn--primary" type="button" onClick={() => onNavigate("nouvelle")}>
            Nouvelle cuisine
          </button>
        </div>
      </div>

      <div className="rc-empty">
        <div className="rc-icon-box rc-icon-box--lg" style={{ margin: "0 auto 16px" }}>
          🏠
        </div>
        <h3 style={{ margin: "0 0 8px" }}>Aucune cuisine pour l’instant</h3>
        <p className="rc-muted" style={{ maxWidth: 420, margin: "0 auto 20px" }}>
          Créez une cuisine personnelle ou rejoignez une cuisine partagée avec un code d’invitation.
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
    </div>
  );
}
