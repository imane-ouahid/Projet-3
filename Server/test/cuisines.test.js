
import test from "node:test";
import assert from "node:assert/strict";
import { db } from "../src/db.js";
import { creerApp } from "../src/app.js";
import { verifierBaseTest } from "./verifier-base-test.js";

// Vérifie qu'on utilise uniquement la base de test
verifierBaseTest();

test("La base utilisée est richcook_test", async () => {
  const resultat = await db.query(
    "SELECT current_database() AS nom"
  );

  assert.equal(resultat.rows[0].nom, "richcook_test");
});

test("US-05 : créer une cuisine partagée", async () => {
  // Vérifie aussi le nom réel de la base PostgreSQL
  const base = await db.query("SELECT current_database() AS nom");
  assert.equal(base.rows[0].nom, "richcook_test");

  const app = creerApp();

  // Utilise un courriel différent à chaque exécution
  const courriel = `test-${crypto.randomUUID()}@richcook.test`;

  // Crée un utilisateur de test
  const inscription = await fetchAvecApp(app, "/api/inscription", {
    method: "POST",
    body: {
      nom: "Testeur",
      courriel,
      motDePasse: "motdepasse123"
    }
  });

  assert.equal(inscription.status, 201);

  const cookie = inscription.cookie;
  assert.ok(cookie);

  // Crée une cuisine partagée
  const creation = await fetchAvecApp(app, "/api/cuisines", {
    method: "POST",
    cookie,
    body: {
      nom: "Cuisine de test",
      type: "partagee"
    }
  });

  assert.equal(creation.status, 201);
  assert.equal(creation.body.nom, "Cuisine de test");
  assert.equal(creation.body.type, "partagee");

  // Vérifie que le code d'invitation existe
  assert.match(creation.body.codeInvitation, /^RC-[A-Z2-9]{5}$/);

  // Vérifie que le créateur est propriétaire
  const resultat = await db.query(
    `SELECT role FROM membre_cuisine
     WHERE utilisateur_id = $1 AND cuisine_id = $2`,
    [inscription.body.utilisateur.id, creation.body.id]
  );

  assert.equal(resultat.rows[0].role, "proprietaire");

  // Supprime uniquement les données créées par ce test
  await db.query("DELETE FROM utilisateur WHERE id = $1", [
    inscription.body.utilisateur.id
  ]);
  await db.query("DELETE FROM cuisine WHERE id = $1", [
    creation.body.id
  ]);
});


test("US-06 : rejoindre une cuisine partagée", async () => {
  // Vérifie la base avant toute modification
  verifierBaseTest();

  const base = await db.query("SELECT current_database() AS nom");
  assert.equal(base.rows[0].nom, "richcook_test");

  const app = creerApp();
  const identifiant = crypto.randomUUID();

  const utilisateurs = [];
  let cuisineId = null;

  try {
    // 1. Inscrire le propriétaire
    const proprietaire = await fetchAvecApp(app, "/api/inscription", {
      method: "POST",
      body: {
        nom: "Propriétaire Test",
        courriel: `proprio-${identifiant}@richcook.test`,
        motDePasse: "motdepasse123"
      }
    });

    assert.equal(proprietaire.status, 201);
    utilisateurs.push(proprietaire.body.utilisateur.id);
    assert.ok(proprietaire.cookie);

    // 2. Créer une cuisine partagée
    const creation = await fetchAvecApp(app, "/api/cuisines", {
      method: "POST",
      cookie: proprietaire.cookie,
      body: {
        nom: "Cuisine partagée US-06",
        type: "partagee"
      }
    });

    assert.equal(creation.status, 201);

    cuisineId = creation.body.id;
    const codeInvitation = creation.body.codeInvitation;

    assert.ok(codeInvitation);

    // 3. Inscrire un deuxième utilisateur
    const invite = await fetchAvecApp(app, "/api/inscription", {
      method: "POST",
      body: {
        nom: "Invité Test",
        courriel: `invite-${identifiant}@richcook.test`,
        motDePasse: "motdepasse123"
      }
    });

    assert.equal(invite.status, 201);
    utilisateurs.push(invite.body.utilisateur.id);
    assert.ok(invite.cookie);

    // 4. Rejoindre la cuisine avec le code
    const rejoindre = await fetchAvecApp(
      app,
      "/api/cuisines/rejoindre",
      {
        method: "POST",
        cookie: invite.cookie,
        body: { codeInvitation }
      }
    );

    assert.equal(rejoindre.status, 200);
    assert.equal(rejoindre.body.id, cuisineId);
    assert.equal(rejoindre.body.role, "membre");

    // 5. Vérifier le rôle dans PostgreSQL
    const membres = await db.query(
      `SELECT role FROM membre_cuisine
       WHERE utilisateur_id = $1 AND cuisine_id = $2`,
      [invite.body.utilisateur.id, cuisineId]
    );

    assert.equal(membres.rows[0].role, "membre");

    // 6. Refuser une deuxième inscription à la même cuisine
    const doublon = await fetchAvecApp(
      app,
      "/api/cuisines/rejoindre",
      {
        method: "POST",
        cookie: invite.cookie,
        body: { codeInvitation }
      }
    );

    assert.equal(doublon.status, 409);

    // 7. Refuser un code invalide
    const invalide = await fetchAvecApp(
      app,
      "/api/cuisines/rejoindre",
      {
        method: "POST",
        cookie: invite.cookie,
        body: { codeInvitation: "RC-INVALIDE" }
      }
    );

    assert.equal(invalide.status, 404);

    // 8. Refuser un code manquant
    const manquant = await fetchAvecApp(
      app,
      "/api/cuisines/rejoindre",
      {
        method: "POST",
        cookie: invite.cookie,
        body: {}
      }
    );

    assert.equal(manquant.status, 400);

  } finally {
    // Nettoyage : supprimer les données du test uniquement
    if (cuisineId !== null) {
      await db.query(
        "DELETE FROM membre_cuisine WHERE cuisine_id = $1",
        [cuisineId]
      );

      await db.query(
        "DELETE FROM cuisine WHERE id = $1",
        [cuisineId]
      );
    }

    for (const id of utilisateurs) {
      await db.query(
        "DELETE FROM utilisateur WHERE id = $1",
        [id]
      );
    }
  }
});


// Petit outil pour envoyer des requêtes à notre application
async function fetchAvecApp(app, url, options = {}) {
  const serveur = app.listen(0);

  try {
    const port = serveur.address().port;

    const reponse = await fetch(`http://127.0.0.1:${port}${url}`, {
      method: options.method || "GET",
      headers: {
        "Content-Type": "application/json",
        ...(options.cookie ? { Cookie: options.cookie } : {})
      },
      body: options.body ? JSON.stringify(options.body) : undefined
    });

    const body = await reponse.json();
    const cookie = reponse.headers.get("set-cookie")?.split(";")[0];

    return {
      status: reponse.status,
      body,
      cookie
    };
  } finally {
    await new Promise((resolve) => serveur.close(resolve));
  }
  
}
