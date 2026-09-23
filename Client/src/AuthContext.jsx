import { createContext, useContext, useEffect, useMemo, useState } from "react";

const opts = { credentials: "include", headers: { "Content-Type": "application/json" } };

async function lireJson(res) {
  const texte = await res.text();
  return texte ? JSON.parse(texte) : null;
}

async function inscrire({ nom, courriel, motDePasse }) {
  const res = await fetch("/api/inscription", {
    ...opts,
    method: "POST",
    body: JSON.stringify({ nom, courriel, motDePasse }),
  });
  const data = await lireJson(res);
  if (!res.ok) {
    throw new Error(data?.message || "Inscription impossible.");
  }
  return data.utilisateur;
}

async function connecter({ courriel, motDePasse }) {
  const res = await fetch("/api/connexion", {
    ...opts,
    method: "POST",
    body: JSON.stringify({ courriel, motDePasse }),
  });
  const data = await lireJson(res);
  if (!res.ok) {
    throw new Error(data?.message || "Connexion impossible.");
  }
  return data.utilisateur;
}

async function deconnecter() {
  await fetch("/api/deconnexion", { ...opts, method: "POST" });
}

async function moi() {
  try {
    const res = await fetch("/api/moi", { credentials: "include" });
    if (!res.ok) {
      return null;
    }
    const data = await lireJson(res);
    return data.utilisateur;
  } catch {
    return null;
  }
}

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [utilisateur, setUtilisateur] = useState(null);
  const [chargement, setChargement] = useState(true);

  useEffect(() => {
    moi()
      .then(setUtilisateur)
      .catch(() => setUtilisateur(null))
      .finally(() => setChargement(false));
  }, []);

  const valeur = useMemo(
    () => ({
      utilisateur,
      chargement,
      async inscription(champs) {
        const u = await inscrire(champs);
        setUtilisateur(u);
        return u;
      },
      async connexion(champs) {
        const u = await connecter(champs);
        setUtilisateur(u);
        return u;
      },
      async deconnexion() {
        await deconnecter();
        setUtilisateur(null);
      },
    }),
    [utilisateur, chargement],
  );

  return <AuthContext.Provider value={valeur}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    return {
      utilisateur: null,
      chargement: false,
      inscription: async () => {
        throw new Error("Auth non initialisée.");
      },
      connexion: async () => {
        throw new Error("Auth non initialisée.");
      },
      deconnexion: async () => {},
    };
  }
  return ctx;
}
