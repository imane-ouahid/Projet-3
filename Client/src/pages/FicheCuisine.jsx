export default function FicheCuisine({ onNavigate }) {
  return (
    <div className="rc-wrap rc-page">
      <div className="rc-row-between rc-mb-24">
        <div>
          <p className="rc-kicker">Cuisine</p>
          <h1 className="rc-title">Cuisine</h1>
          <p className="rc-subtitle rc-mt-8">Les détails d’une cuisine s’afficheront ici.</p>
        </div>
        <button className="rc-btn rc-btn--outline" type="button" onClick={() => onNavigate("cuisines")}>
          Retour
        </button>
      </div>

      <div className="rc-empty">
        <div className="rc-icon-box rc-icon-box--lg" style={{ margin: "0 auto 16px" }}>
          🏡
        </div>
        <h3 style={{ margin: "0 0 8px" }}>Aucune cuisine sélectionnée</h3>
        <p className="rc-muted" style={{ maxWidth: 420, margin: "0 auto" }}>
          Créez ou rejoignez une cuisine pour voir les membres et l’inventaire.
        </p>
      </div>
    </div>
  );
}
