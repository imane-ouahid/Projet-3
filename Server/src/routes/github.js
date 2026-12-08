
import { Router } from "express";
import { randomBytes } from "node:crypto";

export function creerRouteurGithub(store) {
  const router = Router();

  // Étape 1 : envoyer l'utilisateur vers GitHub
  router.get("/auth/github", (req, res) => {
    const clientId = process.env.GITHUB_CLIENT_ID;

    if (!clientId) {
      return res.status(500).json({
        message: "GitHub OAuth n'est pas configuré.",
      });
    }

    // Crée un code aléatoire pour sécuriser la connexion
    const state = randomBytes(16).toString("hex");

    // Garde ce code dans la session
    req.session.oauthState = state;

    const params = new URLSearchParams({
      client_id: clientId,
      state,
      scope: "read:user user:email",
    });

    // Envoie l'utilisateur vers GitHub
    return res.redirect(
      `https://github.com/login/oauth/authorize?${params.toString()}`
    );
  });

  // Étape 2 : GitHub renvoie l'utilisateur vers RichCook
  router.get("/auth/github/callback", async (req, res) => {
    const { code, state } = req.query;

    // Vérifie que GitHub a renvoyé le bon state
    if (
      typeof code !== "string" ||
      typeof state !== "string" ||
      !req.session.oauthState ||
      state !== req.session.oauthState
    ) {
      return res.status(400).json({
        message: "Connexion GitHub invalide.",
      });
    }

    // Le state ne peut servir qu'une seule fois
    delete req.session.oauthState;

    const clientId = process.env.GITHUB_CLIENT_ID;
    const clientSecret = process.env.GITHUB_CLIENT_SECRET;

    if (!clientId || !clientSecret) {
      return res.status(500).json({
        message: "Configuration GitHub manquante.",
      });
    }

    try {
      // Échange le code reçu contre un token GitHub
      const reponse = await fetch(
        "https://github.com/login/oauth/access_token",
        {
          method: "POST",
          headers: {
            Accept: "application/json",
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            client_id: clientId,
            client_secret: clientSecret,
            code,
            redirect_uri: process.env.GITHUB_CALLBACK_URL,
          }),
        }
      );

      const donnees = await reponse.json();

      if (!reponse.ok || !donnees.access_token) {
        return res.status(401).json({
          message: "GitHub a refusé la connexion.",
        });
      }

      // Récupère le profil GitHub
      const reponseProfil = await fetch(
        "https://api.github.com/user",
        {
          headers: {
            Authorization: `Bearer ${donnees.access_token}`,
            Accept: "application/vnd.github+json",
            "User-Agent": "RichCook",
          },
        }
      );

      if (!reponseProfil.ok) {
        return res.status(502).json({
          message: "Impossible de récupérer le profil GitHub.",
        });
      }

      const profil = await reponseProfil.json();

      if (profil.id == null) {
        return res.status(502).json({
          message: "Identifiant GitHub manquant.",
        });
      }

      // Cherche le compte GitHub dans PostgreSQL
      let utilisateur = await store.trouverParGithubId(profil.id);

      // Si le compte n'existe pas, on le crée dans PostgreSQL
      if (!utilisateur) {
        utilisateur = await store.creerAvecGithub({
          nom: profil.name || profil.login,
          githubId: profil.id,
        });
      }

      // Crée une nouvelle session après la connexion
      req.session.regenerate((erreur) => {
        if (erreur) {
          return res.status(500).json({
            message: "Impossible de créer la session.",
          });
        }

        // Garde l'ID PostgreSQL dans la session
        req.session.utilisateurId = utilisateur.id;

        // Sauvegarde la session avant la redirection
        req.session.save((erreur) => {
          if (erreur) {
            return res.status(500).json({
              message: "Impossible de sauvegarder la session.",
            });
          }

          // Retourne vers RichCook
          return res.redirect(process.env.APP_URL || "http://localhost:5173/");
        });
      });
    } catch (erreur) {
      console.error("Erreur pendant OAuth GitHub :", erreur);

      return res.status(500).json({
        message: "Impossible de terminer la connexion GitHub.",
      });
    }
  });

  return router;
}
