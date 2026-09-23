export default function Accueil({ onNavigate }) {
  return (
    <div className="rc-wrap">
      <section className="rc-hero">
        <div className="rc-stack rc-stack-24">
          <span className="rc-badge">Cuisine mieux, gaspille moins</span>
          <h1 className="rc-display rc-display--xl">
            Cuisinez avec
            <span className="rc-accent"> ce que vous avez déjà.</span>
          </h1>
          <p className="rc-subtitle">
            RichCook vous aide à gérer vos ingrédients, partager une cuisine avec vos proches
            et découvrir des recettes adaptées à votre inventaire.
          </p>
          <div className="rc-btn-group">
            <button className="rc-btn rc-btn--primary rc-btn--lg" type="button" onClick={() => onNavigate("inscription")}>
              Commencer
            </button>
            <button className="rc-btn rc-btn--outline rc-btn--lg" type="button" onClick={() => onNavigate("connexion")}>
              Se connecter
            </button>
          </div>
        </div>

        <article className="rc-card rc-card--pad rc-card--tilt">
          <h3 className="rc-title" style={{ fontSize: 24 }}>Dans votre cuisine</h3>
          <div className="rc-empty rc-mt-16" style={{ padding: 28 }}>
            <p className="rc-muted" style={{ margin: 0 }}>
              Votre inventaire et vos recettes apparaîtront ici une fois votre compte créé.
            </p>
          </div>
        </article>
      </section>

      <section className="rc-grid rc-grid-3">
        <article className="rc-card">
          <div className="rc-icon-box">🥬</div>
          <h3 className="rc-mt-16" style={{ marginBottom: 8 }}>Gérez vos ingrédients</h3>
          <p className="rc-muted">Gardez un œil sur les aliments disponibles dans votre cuisine, personnelle ou partagée.</p>
        </article>
        <article className="rc-card">
          <div className="rc-icon-box rc-icon-box--butter">🍝</div>
          <h3 className="rc-mt-16" style={{ marginBottom: 8 }}>Trouvez des recettes</h3>
          <p className="rc-muted">Découvrez des idées de repas selon les ingrédients que vous avez déjà.</p>
        </article>
        <article className="rc-card">
          <div className="rc-icon-box rc-icon-box--tomato">👥</div>
          <h3 className="rc-mt-16" style={{ marginBottom: 8 }}>Cuisinez ensemble</h3>
          <p className="rc-muted">Partagez une cuisine avec vos amis, votre famille ou vos colocataires.</p>
        </article>
      </section>

      <section className="rc-mt-48 rc-grid rc-grid-2" style={{ alignItems: "center" }}>
        <div>
          <p className="rc-kicker">Comment ça marche</p>
          <h2 className="rc-title">Trois gestes, une cuisine plus simple</h2>
        </div>
        <div className="rc-stack rc-stack-24">
          <div className="rc-step">
            <div className="rc-step__num">1</div>
            <div>
              <strong>Créez votre cuisine</strong>
              <p className="rc-muted">Personnelle pour vous, ou partagée avec un code d’invitation.</p>
            </div>
          </div>
          <div className="rc-step">
            <div className="rc-step__num">2</div>
            <div>
              <strong>Ajoutez vos ingrédients</strong>
              <p className="rc-muted">L’inventaire se met à jour en direct pour tous les membres.</p>
            </div>
          </div>
          <div className="rc-step">
            <div className="rc-step__num">3</div>
            <div>
              <strong>Cuisinez ce qui est possible</strong>
              <p className="rc-muted">RichCook propose des recettes selon ce que vous avez vraiment.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="rc-card rc-card--green rc-card--pad rc-mt-48">
        <div className="rc-row-between">
          <div>
            <h2 className="rc-title">Prêt à ouvrir votre cuisine ?</h2>
            <p className="rc-mt-8" style={{ maxWidth: 460 }}>
              Créez un compte, invitez vos proches et commencez à cuisiner avec ce que vous avez.
            </p>
          </div>
          <button className="rc-btn rc-btn--lg" type="button" onClick={() => onNavigate("inscription")} style={{ background: "white", color: "var(--rc-green)" }}>
            Créer un compte
          </button>
        </div>
      </section>
    </div>
  );
}
