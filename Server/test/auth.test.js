import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import { creerApp } from "../src/app.js";

function fichierTemp() {
  return path.join(os.tmpdir(), `richcook-users-${Date.now()}-${Math.random()}.json`);
}

function json(app, method, url, body, cookie = "") {
  return new Promise((resolve, reject) => {
    const server = app.listen(0, () => {
      const { port } = server.address();
      const req = http.request(
        {
          hostname: "127.0.0.1",
          port,
          path: url,
          method,
          headers: {
            "Content-Type": "application/json",
            ...(cookie ? { Cookie: cookie } : {}),
          },
        },
        (response) => {
          const cookies = response.headers["set-cookie"] || [];
          let data = "";
          response.on("data", (c) => {
            data += c;
          });
          response.on("end", () => {
            server.close();
            let parsed = null;
            try {
              parsed = data ? JSON.parse(data) : null;
            } catch {
              parsed = data;
            }
            resolve({ status: response.statusCode, body: parsed, cookies });
          });
        },
      );
      req.on("error", (err) => {
        server.close();
        reject(err);
      });
      if (body) {
        req.write(JSON.stringify(body));
      }
      req.end();
    });
  });
}

function cookieSid(cookies) {
  return cookies.map((c) => c.split(";")[0]).join("; ");
}

test("US-01 crée un compte et refuse un courriel déjà pris", async () => {
  const courriel = `imane-${crypto.randomUUID()}@richcook.app`;
  const fichier = fichierTemp();
  const app = creerApp({ fichierUtilisateurs: fichier });
  const compte = {
    nom: "Imane",
    courriel: courriel,
    motDePasse: "motdepasse",
  };

  const cree = await json(app, "POST", "/api/inscription", compte);
  assert.equal(cree.status, 201);
  assert.equal(cree.body.utilisateur.nom, "Imane");
  assert.equal(cree.body.utilisateur.courriel, courriel);
  assert.equal(cree.body.utilisateur.mot_de_passe_hash, undefined);

  const double = await json(app, "POST", "/api/inscription", compte);
  assert.equal(double.status, 400);
  assert.equal(double.body.message, "Ce courriel est déjà utilisé.");

  fs.rmSync(fichier, { force: true });
});

test("US-02 connecte un compte et refuse un mauvais mot de passe", async () => {
  const courriel = `imane-${crypto.randomUUID()}@richcook.app`;
  const fichier = fichierTemp();
  const app = creerApp({ fichierUtilisateurs: fichier });
  await json(app, "POST", "/api/inscription", {
    nom: "Imane",
    courriel: courriel,
    motDePasse: "motdepasse",
  });

  const mauvais = await json(app, "POST", "/api/connexion", {
    courriel: courriel,
    motDePasse: "incorrect",
  });
  assert.equal(mauvais.status, 400);
  assert.equal(mauvais.body.message, "Courriel ou mot de passe incorrect.");

  const ok = await json(app, "POST", "/api/connexion", {
    courriel: courriel,
    motDePasse: "motdepasse",
  });
  assert.equal(ok.status, 200);
  assert.equal(ok.body.utilisateur.nom, "Imane");

  const sid = cookieSid(ok.cookies);
  const moi = await json(app, "GET", "/api/moi", null, sid);
  assert.equal(moi.status, 200);
  assert.equal(moi.body.utilisateur.courriel, courriel);

  fs.rmSync(fichier, { force: true });
});
