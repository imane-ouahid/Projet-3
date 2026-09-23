export default function Inventaire() {
    return (
      <div className="rc-wrap rc-page">
        <div className="rc-row-between rc-mb-24">
          <div>
            <p className="rc-kicker">Inventaire</p>
            <h1 className="rc-title">Inventaire</h1>
            <p className="rc-subtitle rc-mt-8">Les ingrédients de votre cuisine apparaîtront ici.</p>
          </div>
          <button className="rc-btn rc-btn--primary" type="button" disabled>
            Ajouter un ingrédient
          </button>
        </div>
  
        <div className="rc-empty">
          <div className="rc-icon-box rc-icon-box--lg" style={{ margin: "0 auto 16px" }}>
            🥬
          </div>
          <h3 style={{ margin: "0 0 8px" }}>Aucun ingrédient</h3>
          <p className="rc-muted" style={{ maxWidth: 420, margin: "0 auto" }}>
            L’inventaire est vide. Vous pourrez ajouter des aliments une fois cette fonction branchée.
          </p>
        </div>
      </div>
    );
  }
  