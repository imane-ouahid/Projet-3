import { useEffect, useState } from "react";
import { AuthProvider, useAuth } from "./AuthContext.jsx";
import Navbar from "./components/Navbar.jsx";
import Footer from "./components/Footer.jsx";
import { PresenceProvider } from "./PresenceContext.jsx";
import Accueil from "./pages/Accueil.jsx";
import Post from "./pages/Post.jsx";
import Connexion from "./pages/Connexion.jsx";
import Inscription from "./pages/Inscription.jsx";
import MesCuisines from "./pages/MesCuisines.jsx";
import NouvelleCuisine from "./pages/NouvelleCuisine.jsx";
import FicheCuisine from "./pages/FicheCuisine.jsx";
import Inventaire from "./pages/Inventaire.jsx";
import InventaireGlobal from "./pages/InventaireGlobal.jsx";
import RejoindreCuisine from "./pages/RejoindreCuisine.jsx";
import Membres from "./pages/Membres.jsx";
import Recettes from "./pages/Recettes.jsx";
import RecetteDetail from "./pages/RecetteDetail.jsx";
import Planning from "./pages/Planning.jsx";
import Chat from "./pages/Chat.jsx";

const PAGES_PUBLIQUES = ["accueil", "connexion", "inscription"];

function AppShell() {
  const { utilisateur } = useAuth();
  const [page, setPage] = useState("accueil");
  const [cuisineSelectionnee, setCuisineSelectionnee] = useState(null);
  const [recetteId, setRecetteId] = useState(null);
  const isAuth = page === "connexion" || page === "inscription";

  useEffect(() => {
    if (!utilisateur && !PAGES_PUBLIQUES.includes(page)) {
      setPage("connexion");
    }
    if (utilisateur && page === "accueil") {
      setPage("post");
    }
  }, [utilisateur, page]);

  function aller(cible) {
    if (!utilisateur && !PAGES_PUBLIQUES.includes(cible)) {
      setPage("connexion");
      return;
    }
    setPage(cible);
  }

  function ouvrirCuisine(cuisine) {
    setCuisineSelectionnee(cuisine);
    setPage("fiche");
  }

  function ouvrirRecette(id) {
    setRecetteId(id);
    setPage("recette");
  }

  return (
    <PresenceProvider page={page}>
    <div className="rc-app">
      {!isAuth && <Navbar page={page} onNavigate={aller} />}

      <div className="rc-grow">
        {page === "accueil" && <Accueil onNavigate={aller} />}
        {page === "post" && <Post onNavigate={aller} />}
        {page === "connexion" && <Connexion onNavigate={aller} />}
        {page === "inscription" && <Inscription onNavigate={aller} />}
        {page === "cuisines" && (
          <MesCuisines onNavigate={aller} onOuvrirCuisine={ouvrirCuisine} />
        )}
        {page === "nouvelle" && <NouvelleCuisine onNavigate={aller} />}
        {page === "fiche" && (
          <FicheCuisine onNavigate={aller} cuisine={cuisineSelectionnee} />
        )}
        {page === "inventaire-tout" && (
          <InventaireGlobal onNavigate={aller} />
        )}
        {page === "inventaire" && (
          <Inventaire onNavigate={aller} cuisine={cuisineSelectionnee} />
        )}
        {page === "rejoindre" && <RejoindreCuisine onNavigate={aller} />}
        {page === "membres" && (
          <Membres onNavigate={aller} cuisine={cuisineSelectionnee} />
        )}
        {page === "chat" && (
          <Chat onNavigate={aller} cuisine={cuisineSelectionnee} />
        )}
        {page === "recettes" && (
          <Recettes onNavigate={aller} onOuvrirRecette={ouvrirRecette} />
        )}
        {page === "recette" && (
          <RecetteDetail onNavigate={aller} recetteId={recetteId} />
        )}
        {page === "planning" && (
          <Planning onNavigate={aller} onOuvrirRecette={ouvrirRecette} />
        )}
      </div>

      {!isAuth && <Footer />}
    </div>
    </PresenceProvider>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppShell />
    </AuthProvider>
  );
}
