import test from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { db } from "../src/db.js";
import { creerApp } from "../src/app.js";
import { verifierBaseTest } from "./verifier-base-test.js";

// US-03 : contrôler les permissions côté serveur, avec la base de test uniquement.
verifierBaseTest();

async function requete(app, chemin, { method = "GET", cookie, body } = {}) {
  const serveur = app.listen(0);
  try {
    const port = serveur.address().port;
    const reponse = await fetch(`http://127.0.0.1:${port}${chemin}`, {
      method,
      headers: {
        "Content-Type": "application/json",
        ...(cookie ? { Cookie: cookie } : {}),
      },
      ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
    });
    const contenu = await reponse.text();
    return {
      status: reponse.status,
      body: contenu ? JSON.parse(contenu) : null,
      cookie: reponse.headers.get("set-cookie")?.split(";")[0],
    };
  } finally {
    await new Promise(resolve => serveur.close(resolve));
  }
}

test("US-03 : les permissions propriétaire, membre et non-membre", async () => {
  verifierBaseTest();
  const app = creerApp();
  const suffixe = randomUUID();
  const utilisateurs = [];
  let cuisineId;

  async function inscrire(nom) {
    const resultat = await requete(app, "/api/inscription", {
      method: "POST",
      body: {
        nom,
        courriel: `${nom.toLowerCase()}-${suffixe}@richcook.test`,
        motDePasse: "motdepasse123",
      },
    });
    assert.equal(resultat.status, 201);
    assert.ok(resultat.cookie);
    utilisateurs.push(resultat.body.utilisateur.id);
    return { id: resultat.body.utilisateur.id, cookie: resultat.cookie };
  }

  try {
    const proprietaire = await inscrire("Proprietaire");
    const membre = await inscrire("Membre");
    const externe = await inscrire("Externe");

    const creation = await requete(app, "/api/cuisines", {
      method: "POST",
      cookie: proprietaire.cookie,
      body: { nom: "Cuisine permissions", type: "partagee" },
    });
    assert.equal(creation.status, 201);
    cuisineId = creation.body.id;
    assert.equal(creation.body.role, "proprietaire");

    const adhesion = await requete(app, "/api/cuisines/rejoindre", {
      method: "POST",
      cookie: membre.cookie,
      body: { codeInvitation: creation.body.codeInvitation },
    });
    assert.equal(adhesion.status, 200);
    assert.equal(adhesion.body.role, "membre");

    const cheminMembres = `/api/cuisines/${cuisineId}/membres`;
    const cheminSuppression = `${cheminMembres}/${membre.id}`;

    // Une session est obligatoire, même pour une simple consultation.
    assert.equal((await requete(app, cheminMembres)).status, 401);
    assert.equal((await requete(app, cheminSuppression, { method: "DELETE" })).status, 401);

    // Un utilisateur qui n'appartient pas à la cuisine est refusé.
    assert.equal((await requete(app, cheminMembres, { cookie: externe.cookie })).status, 403);
    assert.equal((await requete(app, cheminSuppression, { method: "DELETE", cookie: externe.cookie })).status, 403);

    // Le membre peut consulter, mais pas administrer les autres membres.
    const consultation = await requete(app, cheminMembres, { cookie: membre.cookie });
    assert.equal(consultation.status, 200);
    assert.equal(consultation.body.role, "membre");
    assert.equal((await requete(app, cheminSuppression, { method: "DELETE", cookie: membre.cookie })).status, 403);

    // Un propriétaire peut consulter et retirer un membre, mais pas lui-même.
    const listeProprietaire = await requete(app, cheminMembres, { cookie: proprietaire.cookie });
    assert.equal(listeProprietaire.status, 200);
    assert.equal(listeProprietaire.body.role, "proprietaire");
    assert.equal((await requete(app, `${cheminMembres}/${proprietaire.id}`, {
      method: "DELETE", cookie: proprietaire.cookie,
    })).status, 400);

    const suppression = await requete(app, cheminSuppression, {
      method: "DELETE", cookie: proprietaire.cookie,
    });
    assert.equal(suppression.status, 204);
    assert.equal((await requete(app, cheminMembres, { cookie: membre.cookie })).status, 403);

    // Vérifie la base : le propriétaire est conservé, le membre retiré.
    const roles = await db.query(
      "SELECT utilisateur_id, role FROM membre_cuisine WHERE cuisine_id = $1",
      [cuisineId],
    );
    assert.deepEqual(roles.rows.map(r => [r.utilisateur_id, r.role]), [
      [proprietaire.id, "proprietaire"],
    ]);
  } finally {
    // Nettoie seulement les données de ce test, même en cas d'échec.
    if (cuisineId !== undefined) {
      await db.query("DELETE FROM cuisine WHERE id = $1", [cuisineId]);
    }
    for (const id of utilisateurs) {
      await db.query("DELETE FROM utilisateur WHERE id = $1", [id]);
    }
  }
});
