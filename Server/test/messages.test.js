import test from "node:test";
import assert from "node:assert/strict";
import { Server } from "socket.io";
import { io as client } from "socket.io-client";
import { db } from "../src/db.js";
import { creerApp } from "../src/app.js";
import { configurerTempsReel } from "../src/temps-reel.js";
import { verifierBaseTest } from "./verifier-base-test.js";

test("US-20 : chat réservé aux membres et diffusé en temps réel", async () => {
  verifierBaseTest();

  const app = creerApp();
  const serveur = app.listen(0);
  const io = new Server(serveur);
  io.engine.use(app.get("sessionMiddleware"));
  app.set("io", io);
  configurerTempsReel(io, db);

  const adresse = `http://127.0.0.1:${serveur.address().port}`;
  const utilisateurs = [];
  let cuisineId = null;
  let socket = null;

  async function requete(url, method, body, cookie) {
    const reponse = await fetch(`${adresse}/api${url}`, {
      method,
      headers: {
        "Content-Type": "application/json",
        ...(cookie ? { Cookie: cookie } : {}),
      },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    const texte = await reponse.text();
    return {
      status: reponse.status,
      body: texte ? JSON.parse(texte) : null,
      cookie: reponse.headers.get("set-cookie")?.split(";")[0],
    };
  }

  async function inscrire(nom) {
    const reponse = await requete("/inscription", "POST", {
      nom,
      courriel: `${crypto.randomUUID()}@richcook.test`,
      motDePasse: "motdepasse123",
    });
    utilisateurs.push(reponse.body.utilisateur.id);
    return reponse;
  }

  try {
    const alice = await inscrire("Alice");
    const bob = await inscrire("Bob");
    const cuisine = await requete(
      "/cuisines",
      "POST",
      { nom: "Cuisine chat", type: "partagee" },
      alice.cookie,
    );
    cuisineId = cuisine.body.id;
    const route = `/cuisines/${cuisineId}/messages`;

    // Un non-membre ne peut ni lire ni écrire.
    assert.equal((await requete(route, "GET", undefined, bob.cookie)).status, 403);
    assert.equal((await requete(route, "POST", { contenu: "Salut" }, bob.cookie)).status, 403);

    await requete(
      "/cuisines/rejoindre",
      "POST",
      { codeInvitation: cuisine.body.codeInvitation },
      bob.cookie,
    );

    socket = client(adresse, { extraHeaders: { Cookie: bob.cookie }, transports: ["polling"] });
    await new Promise((resolve) => socket.on("connect", resolve));
    const pret = new Promise((resolve) => socket.once("presence:liste", resolve));
    socket.emit("cuisine:join", cuisineId);
    await pret;

    const recu = new Promise((resolve) => socket.once("message:nouveau", resolve));
    const envoi = await requete(route, "POST", { contenu: "  Qui cuisine ?  " }, alice.cookie);
    assert.equal(envoi.status, 201);
    assert.equal((await recu).contenu, "Qui cuisine ?");

    assert.equal((await requete(route, "POST", { contenu: "   " }, alice.cookie)).status, 400);
    assert.equal(
      (await requete(route, "POST", { contenu: "a".repeat(1001) }, alice.cookie)).status,
      400,
    );

    const liste = await requete(route, "GET", undefined, bob.cookie);
    assert.deepEqual(liste.body.map((m) => m.auteurNom), ["Alice"]);

    // Un membre retiré perd l'accès.
    await requete(`/cuisines/${cuisineId}/membres/${utilisateurs[1]}`, "DELETE", undefined, alice.cookie);
    assert.equal((await requete(route, "GET", undefined, bob.cookie)).status, 403);
  } finally {
    socket?.disconnect();
    if (cuisineId !== null) {
      await db.query("DELETE FROM cuisine WHERE id = $1", [cuisineId]);
    }
    for (const id of utilisateurs) {
      await db.query("DELETE FROM utilisateur WHERE id = $1", [id]);
    }
    await new Promise((resolve) => io.close(resolve));
    await db.end();
  }
});
