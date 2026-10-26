
import { Router } from "express";
import bcrypt from "bcryptjs";

const COURRIEL_OK = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function creerRouteurAuth(store) {
  const router = Router();

  // Inscription avec courriel et mot de passe
  router.post("/inscription", async (req, res) => {
    try {
      const nom = String(req.body?.nom || "").trim();
      const courriel = String(req.body?.courriel || "")
        .trim()
        .toLowerCase();
      const motDePasse = String(req.body?.motDePasse || "");

      if (!nom) {
        return res.status(400).json({
          message: "Le nom est obligatoire.",
        });
      }

      if (!courriel || !COURRIEL_OK.test(courriel)) {
        return res.status(400).json({
          message: "Le courriel est invalide.",
        });
      }

      if (motDePasse.length < 8) {
        return res.status(400).json({
          message: "Le mot de passe doit contenir au moins 8 caractères.",
        });
      }

      // Vérifie dans PostgreSQL si le courriel existe déjà
      const compteExistant = await store.trouverParCourriel(courriel);

      if (compteExistant) {
        return res.status(400).json({
          message: "Ce courriel est déjà utilisé.",
        });
      }

      // Protège le mot de passe avant de l'enregistrer
      const motDePasseHash = await bcrypt.hash(motDePasse, 10);

      // Enregistre le compte dans PostgreSQL
      const utilisateur = await store.creer({
        nom,
        courriel,
        motDePasseHash,
      });

      // Garde l'ID de l'utilisateur dans la session
      req.session.utilisateurId = utilisateur.id;

      return res.status(201).json({
        utilisateur: store.publicUtilisateur(utilisateur),
      });
    } catch (erreur) {
      console.error(erreur);
      return res.status(500).json({
        message: "Impossible de créer le compte.",
      });
    }
  });

  // Connexion avec courriel et mot de passe
  router.post("/connexion", async (req, res) => {
    try {
      const courriel = String(req.body?.courriel || "")
        .trim()
        .toLowerCase();
      const motDePasse = String(req.body?.motDePasse || "");

      if (!courriel || !motDePasse) {
        return res.status(400).json({
          message: "Courriel ou mot de passe incorrect.",
        });
      }

      // Cherche le compte dans PostgreSQL
      const utilisateur = await store.trouverParCourriel(courriel);

      // Un compte GitHub peut ne pas avoir de mot de passe
      if (!utilisateur || !utilisateur.mot_de_passe_hash) {
        return res.status(400).json({
          message: "Courriel ou mot de passe incorrect.",
        });
      }

      // Compare le mot de passe avec son hash
      const ok = await bcrypt.compare(
        motDePasse,
        utilisateur.mot_de_passe_hash
      );

      if (!ok) {
        return res.status(400).json({
          message: "Courriel ou mot de passe incorrect.",
        });
      }

      req.session.utilisateurId = utilisateur.id;

      return res.json({
        utilisateur: store.publicUtilisateur(utilisateur),
      });
    } catch (erreur) {
      console.error(erreur);
      return res.status(500).json({
        message: "Impossible de se connecter.",
      });
    }
  });

  // Déconnexion
  router.post("/deconnexion", (req, res) => {
    req.session.destroy(() => {
      res.clearCookie("connect.sid");
      res.status(204).end();
    });
  });

  // Récupère l'utilisateur actuellement connecté
  router.get("/moi", async (req, res) => {
    try {
      const id = req.session?.utilisateurId;

      const utilisateur = id
        ? await store.trouverParId(id)
        : null;

      if (!utilisateur) {
        return res.status(401).json({
          message: "Authentification requise.",
        });
      }

      return res.json({
        utilisateur: store.publicUtilisateur(utilisateur),
      });
    } catch (erreur) {
      console.error(erreur);
      return res.status(500).json({
        message: "Impossible de récupérer le compte.",
      });
    }
  });

  return router;
}
