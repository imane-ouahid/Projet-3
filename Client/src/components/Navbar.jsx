import { useAuth } from "../AuthContext.jsx";

const TABS = [
  {
    id: "post",
    label: "Accueil",
    pages: ["post"],
    icon: (
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="M5 5h14a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H10l-4 3.5V16H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1Z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
      </svg>
    ),
  },
  {
    id: "cuisines",
    label: "Cuisines",
    pages: ["cuisines", "nouvelle", "rejoindre", "fiche", "membres"],
    icon: (
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="M4 10.5 12 4l8 6.5V20a1 1 0 0 1-1 1h-5.2v-6.2H10.2V21H5a1 1 0 0 1-1-1v-9.5Z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
      </svg>
    ),
  },
  {
    id: "inventaire-tout",
    label: "Inventaire",
    pages: ["inventaire-tout", "inventaire"],
    icon: (
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="M4.8 8.2h14.4M7 8.2 8.4 19h7.2L17 8.2M9.5 8.2V5.8A2.5 2.5 0 0 1 12 3.3h0a2.5 2.5 0 0 1 2.5 2.5v2.4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
  {
    id: "recettes",
    label: "Recettes",
    pages: ["recettes", "recette"],
    icon: (
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="M6 4.5h9.5A2.5 2.5 0 0 1 18 7v13H8a2 2 0 0 1-2-2V4.5Z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
        <path d="M18 7h1.2A1.8 1.8 0 0 1 21 8.8V18a2 2 0 0 1-2 2h-1M9 9h5.5M9 13h5.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    id: "planning",
    label: "Planning",
    pages: ["planning"],
    icon: (
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <rect x="3.5" y="5" width="17" height="15.5" rx="2.2" stroke="currentColor" strokeWidth="1.8" />
        <path d="M3.5 9.5h17M8 3.5v3M16 3.5v3" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    id: "plats",
    label: "Plats",
    pages: ["plats"],
    icon: (
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="M4 15.5c1.8 3 4.7 4.6 8 4.6s6.2-1.6 8-4.6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        <path d="M12 4.2c2.6 0 4.8 2.6 4.8 5.2S14.6 14 12 14 7.2 12 7.2 9.4 9.4 4.2 12 4.2Z" stroke="currentColor" strokeWidth="1.8" />
      </svg>
    ),
  },
];

export default function Navbar({ page, onNavigate }) {
  const { utilisateur, deconnexion } = useAuth();
  const isVisitor = !utilisateur;

  return (
    <header className={`rc-navbar${isVisitor ? " rc-navbar--guest" : " rc-navbar--app"}`}>
      <div className="rc-navbar__inner">
        <button
          className="rc-brand"
          type="button"
          onClick={() => onNavigate(isVisitor ? "accueil" : "post")}
        >
          <img src="/bonLogo.png" alt="" className="rc-logo" />
          RichCook
        </button>

        {!isVisitor && (
          <nav className="rc-nav" aria-label="Navigation membre">
            {TABS.map((tab) => {
              const active = tab.pages.includes(page);
              return (
                <button
                  key={tab.id}
                  className={`rc-nav-link${active ? " is-active" : ""}`}
                  type="button"
                  onClick={() => onNavigate(tab.id)}
                >
                  {tab.icon}
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </nav>
        )}

        {isVisitor ? (
          <div className="rc-btn-group">
            <button className="rc-btn rc-btn--ghost" type="button" onClick={() => onNavigate("connexion")}>
              Connexion
            </button>
            <button className="rc-btn rc-btn--primary" type="button" onClick={() => onNavigate("inscription")}>
              Commencer
            </button>
          </div>
        ) : (
          <div className="rc-navbar__session">
            <div className="rc-userchip" title={utilisateur.courriel}>
              <span className="rc-userchip__meta">
                <strong>{utilisateur.nom}</strong>
                <small>Connecté</small>
              </span>
              <span className="rc-avatar" aria-hidden="true">
                {(utilisateur.nom || "?").trim().charAt(0).toUpperCase()}
              </span>
            </div>
            <button
              className="rc-btn rc-btn--logout rc-btn--sm"
              type="button"
              onClick={async () => {
                await deconnexion();
                onNavigate("accueil");
              }}
            >
              Déconnexion
            </button>
          </div>
        )}
      </div>
    </header>
  );
}