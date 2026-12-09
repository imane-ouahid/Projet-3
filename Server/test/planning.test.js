import test from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";

import { db } from "../src/db.js";
import { creerApp } from "../src/app.js";
import { verifierBaseTest } from "./verifier-base-test.js";

verifierBaseTest();

async function requete(app, chemin, options = {}) {
  const serveur = app.listen(0);

  try {
    const port = serveur.address().port;

    const reponse = await fetch(
      `http://127.0.0.1:${port}${chemin}`,
      {
        method: options.method || "GET",
        headers: {
          "Content-Type": "application/json",
          ...(options.cookie
            ? { Cookie: options.cookie }
            : {})
        },
        body: options.body
          ? JSON.stringify(options.body)
          : undefined
      }
    );

    const texte = await reponse.text();

    return {
      status: reponse.status,
      body: texte ? JSON.parse(texte) : null,
      cookie: reponse.headers
        .get("set-cookie")
        ?.split(";")[0]
    };
  } finally {
    await new Promise((resolve) =>
      serveur.close(resolve)
    );
  }
}

async function creerUtilisateurTest(app) {
  const resultat = await requete(
    app,
    "/api/inscription",
    {
      method: "POST",
      body: {
        nom: "Test Planning",
        courriel: `planning-${randomUUID()}@richcook.test`,
        motDePasse: "motdepasse123"
      }
    }
  );

  assert.equal(resultat.status, 201);
  assert.ok(resultat.cookie);

  return {
    id: resultat.body.utilisateur.id,
    cookie: resultat.cookie
  };
}

async function supprimerUtilisateur(id) {
  await db.query(
    "DELETE FROM utilisateur WHERE id = $1",
    [id]
  );
}

test("PLANNING : refuse l'accès sans connexion", async () => {
  const app = creerApp();

  const res = await requete(app, "/api/planning");
  assert.equal(res.status, 401);
});

test("PLANNING : valider les entrées invalides", async () => {
  const app = creerApp();
  const utilisateur = await creerUtilisateurTest(app);

  try {
    const mauvaiseRecette = await requete(
      app,
      "/api/planning",
      {
        method: "POST",
        cookie: utilisateur.cookie,
        body: {
          recetteId: "0",
          dateRepas: "2026-12-11",
          momentRepas: "souper"
        }
      }
    );
    assert.equal(mauvaiseRecette.status, 400);

    const mauvaiseDate = await requete(
      app,
      "/api/planning",
      {
        method: "POST",
        cookie: utilisateur.cookie,
        body: {
          recetteId: 1,
          dateRepas: "11-12-2026",
          momentRepas: "souper"
        }
      }
    );
    assert.equal(mauvaiseDate.status, 400);

    const mauvaisMoment = await requete(
      app,
      "/api/planning",
      {
        method: "POST",
        cookie: utilisateur.cookie,
        body: {
          recetteId: 1,
          dateRepas: "2026-12-11",
          momentRepas: "goûter"
        }
      }
    );
    assert.equal(mauvaisMoment.status, 400);
  } finally {
    await supprimerUtilisateur(utilisateur.id);
  }
});

test("PLANNING : ajouter, lister, modifier et supprimer un repas planifié", async () => {
  const app = creerApp();
  const utilisateur = await creerUtilisateurTest(app);

  try {
    const ajout = await requete(
      app,
      "/api/planning",
      {
        method: "POST",
        cookie: utilisateur.cookie,
        body: {
          recetteId: 1,
          dateRepas: "2026-12-11",
          momentRepas: "souper",
          note: "Préparer tôt"
        }
      }
    );

    assert.equal(ajout.status, 201);
    assert.ok(ajout.body.repas);
    assert.equal(ajout.body.repas.recetteId, "1");
    assert.equal(ajout.body.repas.dateRepas, "2026-12-11");
    assert.equal(ajout.body.repas.momentRepas, "souper");
    assert.equal(ajout.body.repas.note, "Préparer tôt");

    const repasId = ajout.body.repas.id;

    const liste = await requete(
      app,
      "/api/planning",
      {
        cookie: utilisateur.cookie
      }
    );

    assert.equal(liste.status, 200);
    assert.ok(Array.isArray(liste.body.repas));
    assert.ok(
      liste.body.repas.some((r) => r.id === repasId)
    );

    const modif = await requete(
      app,
      `/api/planning/${repasId}`,
      {
        method: "PUT",
        cookie: utilisateur.cookie,
        body: {
          momentRepas: "dîner",
          note: "Note mise à jour"
        }
      }
    );

    assert.equal(modif.status, 200);
    assert.equal(modif.body.repas.momentRepas, "dîner");
    assert.equal(modif.body.repas.note, "Note mise à jour");

    const suppr = await requete(
      app,
      `/api/planning/${repasId}`,
      {
        method: "DELETE",
        cookie: utilisateur.cookie
      }
    );

    assert.equal(suppr.status, 200);
    assert.equal(suppr.body.supprime, true);

    const apres = await requete(
      app,
      "/api/planning",
      {
        cookie: utilisateur.cookie
      }
    );

    assert.equal(apres.status, 200);
    assert.ok(
      !apres.body.repas.some((r) => r.id === repasId)
    );
  } finally {
    await supprimerUtilisateur(utilisateur.id);
  }
});