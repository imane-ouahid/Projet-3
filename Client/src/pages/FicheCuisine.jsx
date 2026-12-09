import { usePresence } from "../PresenceContext.jsx";

export default function FicheCuisine({ onNavigate, cuisine }) {
  const { enLigne } = usePresence();
  const presents = enLigne[cuisine?.id] || [];

  return (
    <div className="rc-wrap rc-page">
      <div className="rc-row-between rc-mb-24">
        <div>
          <p className="rc-kicker">Cuisine</p>

          <h1 className="rc-title">
            {cuisine?.nom || "Cuisine"}
          </h1>

          <p className="rc-subtitle rc-mt-8">
            Gérez votre inventaire, vos recettes et vos repas depuis votre cuisine.
          </p>
        </div>
        

        <button
          className="rc-btn rc-btn--outline"
          type="button"
          onClick={() => onNavigate("cuisines")}
        >
          Retour
        </button>
      </div>
      {cuisine?.type === "partagee" && cuisine?.role === "proprietaire" && cuisine?.codeInvitation && (
  <div className="rc-card rc-card--pad">
    <p className="rc-kicker">Code d'invitation</p>

    <h2 style={{ margin: "8px 0" }}>
      {cuisine.codeInvitation}
    </h2>

    <p className="rc-muted">
      Partagez ce code avec les personnes que vous voulez inviter dans cette cuisine.
    </p>

    <button
      className="rc-btn rc-btn--outline"
      type="button"
      onClick={() => navigator.clipboard.writeText(cuisine.codeInvitation)}
    >
      Copier le code
    </button>
  </div>
)}

      <div className="rc-card rc-card--pad rc-stack rc-stack-20">
        <div>
          <div className="rc-icon-box rc-icon-box--lg">
            {cuisine?.type === "personnelle" ? "🏠" : "👥"}
          </div>

          <h2 style={{ marginBottom: "6px" }}>
            {cuisine?.nom}
          </h2>

          <p className="rc-muted" style={{ margin: 0 }}>
            {cuisine?.type === "personnelle"
              ? "Cuisine personnelle"
              : "Cuisine partagée"}
          </p>

          {cuisine?.type === "partagee" && presents.length > 0 && (
            <p className="rc-mt-8" style={{ marginBottom: 0 }}>
              <span className="rc-badge rc-badge--green">● En ligne</span>{" "}
              {presents.map((membre) => membre.nom).join(", ")}
            </p>
          )}
        </div>

        <div className="rc-choice">
          <div className="rc-card rc-card--pad">
            <div className="rc-icon-box">
              🥬
            </div>

            <h3>Inventaire</h3>

            <p className="rc-muted">
              Gérez les ingrédients disponibles dans votre cuisine.
            </p>

            <button
              className="rc-btn rc-btn--primary"
              type="button"
              onClick={() => onNavigate("inventaire")}
            >
              Voir l'inventaire
            </button>
          </div>

          <div className="rc-card rc-card--pad">
            <div className="rc-icon-box rc-icon-box--butter">
              🍳
            </div>

            <h3>Recettes</h3>

            <p className="rc-muted">
              Découvrez des recettes à préparer avec vos ingrédients.
            </p>

            <button
              className="rc-btn rc-btn--outline"
              type="button"
              onClick={() => onNavigate("recettes")}
            >
              Voir les recettes
            </button>
          </div>

          <div className="rc-card rc-card--pad">
            <div className="rc-icon-box">
              📅
            </div>

            <h3>Planning</h3>

            <p className="rc-muted">
              Organisez les repas prévus pour votre cuisine.
            </p>

            <button
              className="rc-btn rc-btn--outline"
              type="button"
              onClick={() => onNavigate("planning")}
            >
              Voir le planning
            </button>
          </div>
          

          {cuisine?.type === "partagee" && (
            <div className="rc-card rc-card--pad">
              <div className="rc-icon-box">💬</div>

              <h3>Chat</h3>

              <p className="rc-muted">Discutez avec les membres de cette cuisine.</p>

              <button
                className="rc-btn rc-btn--outline"
                type="button"
                onClick={() => onNavigate("chat")}
              >
                Ouvrir le chat
              </button>
            </div>
          )}

          {cuisine?.type === "partagee" && (
            <div className="rc-card rc-card--pad">
              <div className="rc-icon-box rc-icon-box--butter">
                👥
              </div>

              <h3>Membres</h3>

              <p className="rc-muted">
                {cuisine?.role === "proprietaire"
                  ? "Gérez les membres et partagez le code d’invitation."
                  : "Consultez les membres de cette cuisine."}
              </p>

              <button
                className="rc-btn rc-btn--outline"
                type="button"
                onClick={() => onNavigate("membres")}
              >
                {cuisine?.role === "proprietaire" ? "Gérer les membres" : "Voir les membres"}
              </button>
            </div>
            
          )}
        </div>
      </div>
    </div>
  );
}