import { Router } from "express";
import bcrypt from "bcryptjs";

const COURRIEL_OK = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function creerRouteurAuth(store) {
  const router = Router();

  router.post("/inscription", async (req, res) => {
    const nom = String(req.body?.nom || "").trim();
    const courriel = String(req.body?.courriel || "").trim().toLowerCase();
    const motDePasse = String(req.body?.motDePasse || "");

    if (!nom) {
      res.status(400).json({ message: "Le nom est obligatoire." });
      return;
    }
    if (!courriel || !COURRIEL_OK.test(courriel)) {
      res.status(400).json({ message: "Le courriel est invalide." });
      return;
    }
    if (motDePasse.length < 8) {
      res.status(400).json({ message: "Le mot de passe doit contenir au moins 8 caractères." });
      return;
    }
    if (store.trouverParCourriel(courriel)) {
      res.status(400).json({ message: "Ce courriel est déjà utilisé." });
      return;
    }

    const motDePasseHash = await bcrypt.hash(motDePasse, 10);
    const utilisateur = store.creer({ nom, courriel, motDePasseHash });
    req.session.utilisateurId = utilisateur.id;
    res.status(201).json({ utilisateur: store.publicUtilisateur(utilisateur) });
  });

  router.post("/connexion", async (req, res) => {
    const courriel = String(req.body?.courriel || "").trim().toLowerCase();
    const motDePasse = String(req.body?.motDePasse || "");

    if (!courriel || !motDePasse) {
      res.status(400).json({ message: "Courriel ou mot de passe incorrect." });
      return;
    }

    const utilisateur = store.trouverParCourriel(courriel);
    if (!utilisateur) {
      res.status(400).json({ message: "Courriel ou mot de passe incorrect." });
      return;
    }

    const ok = await bcrypt.compare(motDePasse, utilisateur.mot_de_passe_hash);
    if (!ok) {
      res.status(400).json({ message: "Courriel ou mot de passe incorrect." });
      return;
    }

    req.session.utilisateurId = utilisateur.id;
    res.json({ utilisateur: store.publicUtilisateur(utilisateur) });
  });

  router.post("/deconnexion", (req, res) => {
    req.session.destroy(() => {
      res.clearCookie("connect.sid");
      res.status(204).end();
    });
  });

  router.get("/moi", (req, res) => {
    const id = req.session?.utilisateurId;
    const utilisateur = id ? store.trouverParId(id) : null;
    if (!utilisateur) {
      res.status(401).json({ message: "Authentification requise." });
      return;
    }
    res.json({ utilisateur: store.publicUtilisateur(utilisateur) });
  });

  return router;
}
