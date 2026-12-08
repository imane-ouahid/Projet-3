import test from "node:test";
import assert from "node:assert/strict";
import { determinerPriorite } from "../src/priorite-quantite.js";

function demande(quantite, progression, date) {
  return {
    quantiteDemandee: quantite,
    progressionRecette: progression,
    dateDebutRecette: date
  };
}

const dateA = "2026-12-07T10:00:00Z";
const dateB = "2026-12-07T11:00:00Z";

test("US-17 : quantité suffisante pour les deux utilisateurs", () => {
  const resultat = determinerPriorite(
    demande(3, 50, dateA),
    demande(4, 60, dateB),
    10
  );

  assert.equal(resultat.statut, "disponible");
  assert.equal(resultat.prioritaire, null);
});

test("US-17 : priorité à la recette A plus avancée", () => {
  const resultat = determinerPriorite(
    demande(7, 80, dateA),
    demande(6, 30, dateB),
    10
  );

  assert.equal(resultat.statut, "priorite");
  assert.equal(resultat.prioritaire, "A");
});

test("US-17 : priorité à la recette B plus avancée", () => {
  const resultat = determinerPriorite(
    demande(7, 20, dateA),
    demande(6, 90, dateB),
    10
  );

  assert.equal(resultat.statut, "priorite");
  assert.equal(resultat.prioritaire, "B");
});

test("US-17 : priorité à la recette commencée en premier", () => {
  const resultat = determinerPriorite(
    demande(7, 50, dateA),
    demande(6, 50, dateB),
    10
  );

  assert.equal(resultat.statut, "priorite");
  assert.equal(resultat.prioritaire, "A");
});

test("US-17 : conflit lorsque les priorités sont identiques", () => {
  const resultat = determinerPriorite(
    demande(7, 50, dateA),
    demande(6, 50, dateA),
    10
  );

  assert.equal(resultat.statut, "conflit");
  assert.equal(resultat.prioritaire, null);
});

test("US-17 : refus d'une quantité négative", () => {
  const resultat = determinerPriorite(
    demande(-5, 50, dateA),
    demande(6, 50, dateB),
    10
  );

  assert.equal(resultat.statut, "erreur");
});

test("US-17 : refus d'une progression invalide", () => {
  const resultat = determinerPriorite(
    demande(5, 120, dateA),
    demande(6, 50, dateB),
    10
  );

  assert.equal(resultat.statut, "erreur");
});

test("US-17 : quantité disponible exactement suffisante", () => {
  const resultat = determinerPriorite(
    demande(5, 50, dateA),
    demande(5, 50, dateB),
    10
  );

  assert.equal(resultat.statut, "disponible");
  assert.equal(resultat.prioritaire, null);
});

import { db } from "../src/db.js";
import { creerApp } from "../src/app.js";
import { verifierBaseTest } from "./verifier-base-test.js";

test("US-17 : modifications simultanées par deux membres", async () => {
  verifierBaseTest();

  const base = await db.query(
    "SELECT current_database() AS nom"
  );

  assert.equal(base.rows[0].nom, "richcook_test");

  const app = creerApp();
  const serveur = app.listen(0);
  const adresse = `http://127.0.0.1:${serveur.address().port}`;

  const utilisateurs = [];
  let cuisineId = null;

  async function requete(url, method, body, cookie) {
    const reponse = await fetch(`${adresse}/api${url}`, {
      method,
      headers: {
        "Content-Type": "application/json",
        ...(cookie ? { Cookie: cookie } : {})
      },
      body: body === undefined
        ? undefined
        : JSON.stringify(body)
    });

    return {
      status: reponse.status,
      body: await reponse.json(),
      cookie: reponse.headers
        .get("set-cookie")?.split(";")[0]
    };
  }

  try {
    // Création de deux utilisateurs indépendants
    const identifiant = crypto.randomUUID();

    const utilisateurA = await requete(
      "/inscription",
      "POST",
      {
        nom: "Utilisateur A",
        courriel: `a-${identifiant}@richcook.test`,
        motDePasse: "motdepasse123"
      }
    );

    assert.equal(utilisateurA.status, 201);
    utilisateurs.push(utilisateurA.body.utilisateur.id);
    assert.ok(utilisateurA.cookie);

    const utilisateurB = await requete(
      "/inscription",
      "POST",
      {
        nom: "Utilisateur B",
        courriel: `b-${identifiant}@richcook.test`,
        motDePasse: "motdepasse123"
      }
    );

    assert.equal(utilisateurB.status, 201);
    utilisateurs.push(utilisateurB.body.utilisateur.id);
    assert.ok(utilisateurB.cookie);

    // Création d'une cuisine partagée
    const cuisine = await requete(
      "/cuisines",
      "POST",
      {
        nom: "Cuisine concurrence US-17",
        type: "partagee"
      },
      utilisateurA.cookie
    );

    assert.equal(cuisine.status, 201);
    cuisineId = cuisine.body.id;

    // Le deuxième utilisateur rejoint la cuisine
    const rejoindre = await requete(
      "/cuisines/rejoindre",
      "POST",
      {
        codeInvitation: cuisine.body.codeInvitation
      },
      utilisateurB.cookie
    );

    assert.equal(rejoindre.status, 200);

    // Création d'un ingrédient avec 10 unités
    const ingredient = await requete(
      `/cuisines/${cuisineId}/ingredients`,
      "POST",
      {
        nom: "Tomates",
        quantite: 10,
        unite: "unité",
        dateExpiration: "2030-12-31"
      },
      utilisateurA.cookie
    );

    assert.equal(ingredient.status, 201);

    const ingredientId = ingredient.body.id;

    const route =
      `/cuisines/${cuisineId}/ingredients/${ingredientId}/quantite`;

    // Deux modifications envoyées simultanément
    const [modificationA, modificationB] = await Promise.all([
      requete(
        route,
        "PATCH",
        { quantite: 7, quantiteInitiale: 10 },
        utilisateurA.cookie
      ),
      requete(
        route,
        "PATCH",
        { quantite: 6, quantiteInitiale: 10 },
        utilisateurB.cookie
      )
    ]);

    const statuts = [
      modificationA.status,
      modificationB.status
    ].sort((a, b) => a - b);

    assert.deepEqual(statuts, [200, 409]);

    const gagnant = modificationA.status === 200
      ? modificationA
      : modificationB;

    const perdant = modificationA.status === 409
      ? modificationA
      : modificationB;

    assert.equal(
      perdant.body.ingredient.quantite,
      gagnant.body.quantite
    );

    // Vérification de la quantité enregistrée
    const resultat = await db.query(
      "SELECT quantite FROM ingredient WHERE id = $1",
      [ingredientId]
    );

    const quantiteFinale = Number(
      resultat.rows[0].quantite
    );

    assert.ok(
      quantiteFinale === gagnant.body.quantite,
      "La quantité finale doit correspondre à une modification valide."
    );

    console.log(
      "Quantité finale après concurrence :",
      quantiteFinale
    );

  } finally {
    // Nettoyage des données créées par le test
    try {
      if (cuisineId !== null) {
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
    } finally {
      await new Promise(resolve => serveur.close(resolve));
    }
  }
});