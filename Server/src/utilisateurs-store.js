import fs from "node:fs";
import path from "node:path";

export function creerStoreUtilisateurs(fichier) {
  const dossier = path.dirname(fichier);

  function lire() {
    if (!fs.existsSync(fichier)) {
      return [];
    }
    return JSON.parse(fs.readFileSync(fichier, "utf8"));
  }

  function ecrire(liste) {
    fs.mkdirSync(dossier, { recursive: true });
    fs.writeFileSync(fichier, JSON.stringify(liste, null, 2), "utf8");
  }

  function publicUtilisateur(u) {
    return { id: u.id, nom: u.nom, courriel: u.courriel };
  }

  return {
    publicUtilisateur,

    lister() {
      return lire();
    },

    trouverParCourriel(courriel) {
      const cible = String(courriel || "").trim().toLowerCase();
      return lire().find((u) => u.courriel === cible) || null;
    },

    trouverParId(id) {
      return lire().find((u) => u.id === id) || null;
    },

    creer({ nom, courriel, motDePasseHash }) {
      const liste = lire();
      const utilisateur = {
        id: liste.length ? Math.max(...liste.map((u) => u.id)) + 1 : 1,
        nom: nom.trim(),
        courriel: courriel.trim().toLowerCase(),
        mot_de_passe_hash: motDePasseHash,
      };
      liste.push(utilisateur);
      ecrire(liste);
      return utilisateur;
    },
  };
}
