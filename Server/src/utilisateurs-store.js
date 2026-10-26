
import { db } from "./db.js";

export function creerStoreUtilisateurs() {
  function publicUtilisateur(u) {
    return {
      id: u.id,
      nom: u.nom,
      courriel: u.courriel,
    };
  }

  return {
    publicUtilisateur,

    async lister() {
      const resultat = await db.query(
        "SELECT * FROM utilisateur ORDER BY id"
      );
      return resultat.rows;
    },

    async trouverParCourriel(courriel) {
      const cible = String(courriel || "").trim().toLowerCase();

      const resultat = await db.query(
        "SELECT * FROM utilisateur WHERE courriel = $1",
        [cible]
      );

      return resultat.rows[0] || null;
    },

    async trouverParGithubId(githubId) {
      const resultat = await db.query(
        "SELECT * FROM utilisateur WHERE github_id = $1",
        [String(githubId)]
      );

      return resultat.rows[0] || null;
    },

    async trouverParId(id) {
      const resultat = await db.query(
        "SELECT * FROM utilisateur WHERE id = $1",
        [id]
      );

      return resultat.rows[0] || null;
    },

    async creerAvecGithub({ nom, githubId, courriel = null }) {
      const resultat = await db.query(
        `INSERT INTO utilisateur
          (nom, courriel, mot_de_passe_hash, github_id)
         VALUES ($1, $2, NULL, $3)
         RETURNING *`,
        [
          nom.trim(),
          courriel ? courriel.trim().toLowerCase() : null,
          String(githubId),
        ]
      );

      return resultat.rows[0];
    },

    async creer({ nom, courriel, motDePasseHash }) {
      const resultat = await db.query(
        `INSERT INTO utilisateur
          (nom, courriel, mot_de_passe_hash)
         VALUES ($1, $2, $3)
         RETURNING *`,
        [
          nom.trim(),
          courriel.trim().toLowerCase(),
          motDePasseHash,
        ]
      );

      return resultat.rows[0];
    },
  };
}
