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
      cookie:
        reponse.headers
          .get("set-cookie")
          ?.split(";")[0]
    };


  } finally {

    await new Promise(resolve =>
      serveur.close(resolve)
    );

  }
}



async function creerUtilisateurTest(app) {

  const resultat =
    await requete(
      app,
      "/api/inscription",
      {
        method:"POST",

        body:{
          nom:"Test Recettes",

          courriel:
            `recettes-${randomUUID()}@richcook.test`,

          motDePasse:"motdepasse123"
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




test("US-RECETTES : afficher toutes les recettes", async()=>{

  const app = creerApp();

  const utilisateur =
    await creerUtilisateurTest(app);


  try {

    const resultat =
      await requete(
        app,
        "/api/recettes",
        {
          cookie: utilisateur.cookie
        }
      );


    assert.equal(resultat.status, 200);

    assert.ok(
      Array.isArray(resultat.body.recettes)
    );


  } finally {

    await supprimerUtilisateur(utilisateur.id);

  }

});




test("US-RECETTES : afficher le détail d'une recette", async()=>{

  const app = creerApp();

  const utilisateur =
    await creerUtilisateurTest(app);


  try {

    const resultat =
      await requete(
        app,
        "/api/recettes/1",
        {
          cookie: utilisateur.cookie
        }
      );


    assert.equal(resultat.status, 200);

    assert.ok(resultat.body.id);


  } finally {

    await supprimerUtilisateur(utilisateur.id);

  }

});




test("US-RECETTES : recherche avec inventaire", async()=>{

  const app = creerApp();

  const utilisateur =
    await creerUtilisateurTest(app);


  try {

    const resultat =
      await requete(
        app,
        "/api/recettes?inventaire=true",
        {
          cookie: utilisateur.cookie
        }
      );


    assert.equal(resultat.status, 200);


    assert.ok(
      Array.isArray(resultat.body.recettes)
    );


  } finally {

    await supprimerUtilisateur(utilisateur.id);

  }

});