import test from "node:test";
import assert from "node:assert/strict";
import { creerApp } from "../src/app.js";
import { db } from "../src/db.js";
import { verifierBaseTest } from "./verifier-base-test.js";

verifierBaseTest();

async function requete(app, url, { method = "GET", cookie, body, brut, type, headers = {} } = {}) {
  const serveur = app.listen(0);
  try {
    const port = serveur.address().port;
    const reponse = await fetch(`http://127.0.0.1:${port}${url}`, {
      method,
      headers: {
        ...(brut ? { "Content-Type": type } : { "Content-Type": "application/json" }),
        ...(cookie ? { Cookie: cookie } : {}),
        ...headers,
      },
      body: brut ?? (body ? JSON.stringify(body) : undefined),
    });
    const contenuType = reponse.headers.get("content-type") || "";
    let corps = null;
    if (contenuType.includes("application/json")) {
      corps = await reponse.json();
    } else {
      corps = Buffer.from(await reponse.arrayBuffer());
    }
    return {
      status: reponse.status,
      body: corps,
      headers: reponse.headers,
      cookie: reponse.headers.get("set-cookie")?.split(";")[0],
    };
  } finally {
    await new Promise((resolve) => serveur.close(resolve));
  }
}

async function creerUtilisateur(app, nom) {
  const r = await requete(app, "/api/inscription", {
    method: "POST",
    body: { nom, courriel: `${nom}-${crypto.randomUUID()}@richcook.test`, motDePasse: "motdepasse123" },
  });
  assert.equal(r.status, 201);
  return r.cookie;
}

const png = () =>
  Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), Buffer.alloc(64, 7)]);
const mp4 = () =>
  Buffer.concat([Buffer.from([0, 0, 0, 24]), Buffer.from("ftypisom"), Buffer.alloc(2000, 9)]);

test("sans connexion : refus", async () => {
  const app = creerApp();
  assert.equal((await requete(app, "/api/publications")).status, 401);
  assert.equal((await requete(app, "/api/medias", { method: "POST", brut: png(), type: "image/png" })).status, 401);
  assert.equal((await requete(app, "/api/medias/1")).status, 401);
});

test("texte seul, privé/partagé, accès limité aux membres", async () => {
  const app = creerApp();
  const alice = await creerUtilisateur(app, "alice");
  const bob = await creerUtilisateur(app, "bob");
  const privee = await requete(app, "/api/cuisines", { method: "POST", cookie: alice, body: { nom: "Privée", type: "personnelle" } });
  const partagee = await requete(app, "/api/cuisines", { method: "POST", cookie: alice, body: { nom: "Colocs", type: "partagee" } });

  const p1 = await requete(app, "/api/publications", { method: "POST", cookie: alice, body: { cuisineId: privee.body.id, contenu: "Note privée" } });
  assert.equal(p1.status, 201);
  assert.deepEqual(p1.body.cuisines.map((c) => c.type), ["personnelle"]);

  const intrusion = await requete(app, "/api/publications", { method: "POST", cookie: bob, body: { cuisineId: privee.body.id, contenu: "x" } });
  assert.equal(intrusion.status, 403);
  assert.equal((await requete(app, "/api/publications", { cookie: bob })).body.length, 0);

  await requete(app, "/api/cuisines/rejoindre", { method: "POST", cookie: bob, body: { codeInvitation: partagee.body.codeInvitation } });
  await requete(app, "/api/publications", { method: "POST", cookie: alice, body: { cuisineId: partagee.body.id, contenu: "Du lait" } });
  const fileBob = await requete(app, "/api/publications", { cookie: bob });
  assert.equal(fileBob.body.length, 1);
  assert.equal(fileBob.body[0].contenu, "Du lait");

  const filtre = await requete(app, "/api/publications?type=personnelle", { cookie: alice });
  assert.equal(filtre.body.length, 1);
});

test("validation : vide, trop long, médias en trop", async () => {
  const app = creerApp();
  const c = await creerUtilisateur(app, "carl");
  const k = await requete(app, "/api/cuisines", { method: "POST", cookie: c, body: { nom: "K", type: "personnelle" } });
  const poster = (body) => requete(app, "/api/publications", { method: "POST", cookie: c, body: { cuisineId: k.body.id, ...body } });
  assert.equal((await poster({ contenu: "   " })).status, 400);
  assert.equal((await poster({ contenu: "a".repeat(1001) })).status, 400);
  assert.equal((await poster({ contenu: "x", mediaIds: [1, 2, 3, 4, 5] })).status, 400);
  assert.equal((await poster({ contenu: "x", mediaIds: [999999] })).status, 400);
});

test("upload : formats, fausses signatures, taille", async () => {
  const app = creerApp();
  const c = await creerUtilisateur(app, "dina");
  const envoyer = (brut, type) => requete(app, "/api/medias", { method: "POST", cookie: c, brut, type });

  const ok = await envoyer(png(), "image/png");
  assert.equal(ok.status, 201);
  assert.equal(ok.body.type, "image");
  assert.equal((await envoyer(Buffer.from("<svg onload=alert(1)></svg>"), "image/svg+xml")).status, 415);
  assert.equal((await envoyer(Buffer.from("#!/bin/sh\necho pwn pwn pwn"), "image/png")).status, 415); // faux PNG
  assert.equal((await envoyer(Buffer.from("hello world, text"), "text/plain")).status, 415);
  const gros = Buffer.concat([png(), Buffer.alloc(11 * 1024 * 1024)]);
  assert.equal((await envoyer(gros, "image/png")).status, 413); // photo > 10 Mo
  const enorme = Buffer.concat([mp4(), Buffer.alloc(51 * 1024 * 1024)]);
  assert.equal((await envoyer(enorme, "video/mp4")).status, 413); // vidéo > 50 Mo
});

test("photo + vidéo, 'toutes mes cuisines', confidentialité, Range, suppression", async () => {
  const app = creerApp();
  const alice = await creerUtilisateur(app, "alice2");
  const bob = await creerUtilisateur(app, "bob2");
  const eve = await creerUtilisateur(app, "eve2");

  const privee = await requete(app, "/api/cuisines", { method: "POST", cookie: alice, body: { nom: "Ma cuisine secrète", type: "personnelle" } });
  const partagee = await requete(app, "/api/cuisines", { method: "POST", cookie: alice, body: { nom: "Colocs", type: "partagee" } });
  await requete(app, "/api/cuisines/rejoindre", { method: "POST", cookie: bob, body: { codeInvitation: partagee.body.codeInvitation } });

  const photo = await requete(app, "/api/medias", { method: "POST", cookie: alice, brut: png(), type: "image/png" });
  const video = await requete(app, "/api/medias", { method: "POST", cookie: alice, brut: mp4(), type: "video/mp4" });
  assert.equal(photo.status, 201);
  assert.equal(video.status, 201);

  // Un fichier non publié n'est visible que par son auteur
  assert.equal((await requete(app, `/api/medias/${photo.body.id}`, { cookie: bob })).status, 404);
  assert.equal((await requete(app, `/api/medias/${photo.body.id}`, { cookie: alice })).status, 200);
  // Eve ne peut pas rattacher le fichier d'Alice à sa publication
  const evek = await requete(app, "/api/cuisines", { method: "POST", cookie: eve, body: { nom: "Eve", type: "personnelle" } });
  const vol = await requete(app, "/api/publications", { method: "POST", cookie: eve, body: { cuisineId: evek.body.id, contenu: "vol", mediaIds: [photo.body.id] } });
  assert.equal(vol.status, 400);

  // Publier partout, photo seule + vidéo, sans texte
  const pub = await requete(app, "/api/publications", {
    method: "POST", cookie: alice,
    body: { toutes: true, contenu: "", mediaIds: [photo.body.id, video.body.id] },
  });
  assert.equal(pub.status, 201);
  assert.equal(pub.body.cuisines.length, 2);
  assert.deepEqual(pub.body.medias.map((m) => m.type), ["image", "video"]);

  // Alice : UNE seule publication (pas de doublon), dans ses 2 cuisines
  const fileAlice = await requete(app, "/api/publications", { cookie: alice });
  assert.equal(fileAlice.body.length, 1);

  // Bob ne voit que la cuisine partagée : le nom de la cuisine privée ne fuit pas
  const fileBob = await requete(app, "/api/publications", { cookie: bob });
  assert.equal(fileBob.body.length, 1);
  assert.deepEqual(fileBob.body[0].cuisines.map((c) => c.nom), ["Colocs"]);
  assert.ok(!JSON.stringify(fileBob.body).includes("secrète"));
  assert.equal(fileBob.body[0].peutSupprimer, false);

  // Bob lit les médias ; Eve (non-membre) non
  const lu = await requete(app, `/api/medias/${photo.body.id}`, { cookie: bob });
  assert.equal(lu.status, 200);
  assert.equal(lu.headers.get("content-type"), "image/png");
  assert.deepEqual(lu.body, png());
  assert.equal((await requete(app, `/api/medias/${photo.body.id}`, { cookie: eve })).status, 404);
  assert.equal((await requete(app, `/api/medias/${video.body.id}`, { cookie: eve })).status, 404);

  // Lecture partielle de la vidéo (nécessaire pour avancer dans la vidéo)
  const complet = mp4();
  const r1 = await requete(app, `/api/medias/${video.body.id}`, { cookie: bob, headers: { Range: "bytes=100-199" } });
  assert.equal(r1.status, 206);
  assert.equal(r1.headers.get("content-range"), `bytes 100-199/${complet.length}`);
  assert.deepEqual(r1.body, complet.subarray(100, 200));
  const r2 = await requete(app, `/api/medias/${video.body.id}`, { cookie: bob, headers: { Range: "bytes=0-" } });
  assert.equal(r2.status, 206);
  assert.equal(r2.body.length, complet.length);
  const r3 = await requete(app, `/api/medias/${video.body.id}`, { cookie: bob, headers: { Range: `bytes=${complet.length + 5}-` } });
  assert.equal(r3.status, 416);

  // Bob (non-propriétaire, non-auteur) ne peut pas supprimer
  const interdit = await requete(app, `/api/publications/${fileBob.body[0].id}`, { method: "DELETE", cookie: bob });
  assert.equal(interdit.status, 403);

  // Alice supprime : disparaît partout, fichiers effacés
  const sup = await requete(app, `/api/publications/${fileAlice.body[0].id}`, { method: "DELETE", cookie: alice });
  assert.equal(sup.status, 204);
  assert.equal((await requete(app, "/api/publications", { cookie: alice })).body.length, 0);
  assert.equal((await requete(app, "/api/publications", { cookie: bob })).body.length, 0);
  const restes = await db.query("SELECT COUNT(*)::int AS n FROM media WHERE id = ANY($1)", [[photo.body.id, video.body.id]]);
  assert.equal(restes.rows[0].n, 0);
});

test("un propriétaire retire la publication d'un membre, seulement chez lui", async () => {
  const app = creerApp();
  const owner = await creerUtilisateur(app, "own");
  const membre = await creerUtilisateur(app, "mem");
  const a = await requete(app, "/api/cuisines", { method: "POST", cookie: owner, body: { nom: "A", type: "partagee" } });
  const b = await requete(app, "/api/cuisines", { method: "POST", cookie: membre, body: { nom: "B", type: "partagee" } });
  await requete(app, "/api/cuisines/rejoindre", { method: "POST", cookie: membre, body: { codeInvitation: a.body.codeInvitation } });
  await requete(app, "/api/cuisines/rejoindre", { method: "POST", cookie: owner, body: { codeInvitation: b.body.codeInvitation } });

  // Le membre publie dans A (où owner est propriétaire) et B (où owner est simple membre)
  const pub = await requete(app, "/api/publications", { method: "POST", cookie: membre, body: { cuisineIds: [a.body.id, b.body.id], contenu: "salut" } });
  assert.equal(pub.status, 201);

  const vueOwner = await requete(app, "/api/publications", { cookie: owner });
  assert.equal(vueOwner.body.length, 1);
  assert.equal(vueOwner.body[0].peutSupprimer, true); // propriétaire de A
  assert.equal((await requete(app, `/api/publications/${vueOwner.body[0].id}`, { method: "DELETE", cookie: owner })).status, 204);

  // Retirée de A seulement : elle reste dans B, où le propriétaire n'est qu'un simple membre
  const apres = await requete(app, "/api/publications", { cookie: owner });
  assert.equal(apres.body.length, 1);
  assert.deepEqual(apres.body[0].cuisines.map((c) => c.nom), ["B"]);
  assert.equal(apres.body[0].peutSupprimer, false);
  const cote = await requete(app, "/api/publications", { cookie: membre });
  assert.equal(cote.body.length, 1);
  assert.deepEqual(cote.body[0].cuisines.map((c) => c.nom), ["B"]);
});

test("publications d'un membre : seulement celles que le lecteur a le droit de voir", async () => {
  const app = creerApp();
  const alice = await creerUtilisateur(app, "alice3");
  const bob = await creerUtilisateur(app, "bob3");
  const eve = await creerUtilisateur(app, "eve3");

  const moi = (await requete(app, "/api/moi", { cookie: alice })).body.utilisateur;
  const bobId = (await requete(app, "/api/moi", { cookie: bob })).body.utilisateur.id;

  const privee = await requete(app, "/api/cuisines", { method: "POST", cookie: alice, body: { nom: "Privée d'Alice", type: "personnelle" } });
  const partagee = await requete(app, "/api/cuisines", { method: "POST", cookie: alice, body: { nom: "Colocs", type: "partagee" } });
  await requete(app, "/api/cuisines/rejoindre", { method: "POST", cookie: bob, body: { codeInvitation: partagee.body.codeInvitation } });

  await requete(app, "/api/publications", { method: "POST", cookie: alice, body: { cuisineId: partagee.body.id, contenu: "Alice partagée" } });
  await requete(app, "/api/publications", { method: "POST", cookie: alice, body: { cuisineId: privee.body.id, contenu: "Alice secrète" } });
  await requete(app, "/api/publications", { method: "POST", cookie: bob, body: { cuisineId: partagee.body.id, contenu: "Bob partagée" } });

  // Bob clique sur Alice : il ne voit que sa publication partagée, jamais la privée
  const deAlice = await requete(app, `/api/publications?auteurId=${moi.id}`, { cookie: bob });
  assert.equal(deAlice.status, 200);
  assert.deepEqual(deAlice.body.map((p) => p.contenu), ["Alice partagée"]);
  assert.ok(!JSON.stringify(deAlice.body).includes("secrète"));
  assert.ok(deAlice.body.every((p) => p.auteur.id === moi.id));

  // Alice clique sur elle-même : ses deux publications
  const miennes = await requete(app, `/api/publications?auteurId=${moi.id}`, { cookie: alice });
  assert.equal(miennes.body.length, 2);

  // Alice clique sur Bob : uniquement celle de Bob
  const deBob = await requete(app, `/api/publications?auteurId=${bobId}`, { cookie: alice });
  assert.deepEqual(deBob.body.map((p) => p.contenu), ["Bob partagée"]);

  // Eve (aucune cuisine en commun) ne voit rien, même en demandant Alice
  const eveVoit = await requete(app, `/api/publications?auteurId=${moi.id}`, { cookie: eve });
  assert.equal(eveVoit.status, 200);
  assert.equal(eveVoit.body.length, 0);

  // Paramètre invalide
  assert.equal((await requete(app, "/api/publications?auteurId=abc", { cookie: alice })).status, 400);
  assert.equal((await requete(app, "/api/publications?auteurId=-3", { cookie: alice })).status, 400);
});
