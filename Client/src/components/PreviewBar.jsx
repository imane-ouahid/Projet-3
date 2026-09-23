const SCREENS = [
  ["accueil", "Accueil"],
  ["connexion", "Connexion"],
  ["inscription", "Inscription"],
  ["cuisines", "Mes cuisines"],
  ["nouvelle", "Nouvelle cuisine"],
  ["rejoindre", "Rejoindre"],
  ["fiche", "Fiche cuisine"],
  ["inventaire", "Inventaire"],
  ["membres", "Membres"],
  ["recettes", "Recettes"],
  ["recette", "Détail recette"],
  ["planning", "Planning"],
  ["plats", "Plats"],
];

export default function PreviewBar({ page, onNavigate }) {
  return (
    <div className="rc-preview" aria-label="Aperçu des écrans">
      {SCREENS.map(([id, label]) => (
        <button
          key={id}
          type="button"
          className={page === id ? "is-active" : ""}
          onClick={() => onNavigate(id)}
        >
          {label}
        </button>
      ))}
    </div>
  );
}
