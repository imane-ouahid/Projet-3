import express from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";
import cors from "cors";
import session from "express-session";
import { creerStoreUtilisateurs } from "./utilisateurs-store.js";
import { creerRouteurAuth } from "./routes/auth.js";
import { creerRouteurCuisines } from "./routes/cuisines.js";
import { creerRouteurIngredients } from "./routes/ingredients.js";
import { creerRouteurGithub } from "./routes/github.js";
import { creerRouteurRecettes } from "./routes/recettes.js";
import { creerRouteurPublications } from "./routes/Publications.js";
import { creerRouteurPlanning } from "./routes/planning.js";
import { creerRouteurMessages } from "./routes/messages.js";
 
export function creerApp() {
  const store = creerStoreUtilisateurs();
 
  const app = express();

  const production = process.env.NODE_ENV === "production";

  if (production) {
    app.set("trust proxy", 1);

    if (!process.env.SESSION_SECRET) {
      throw new Error("SESSION_SECRET est obligatoire en production.");
    }
  }
 
  app.use(
    cors({
      origin: [
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        process.env.APP_URL,
      ],
      credentials: true,
    }),
  );
 
  app.use(express.json());
 
  const sessionMiddleware = session({
    secret: process.env.SESSION_SECRET || "richcook-dev-secret",
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      secure: production,
      sameSite: "lax",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    },
  });
 
  app.use(sessionMiddleware);
  app.set("sessionMiddleware", sessionMiddleware);
 
  app.use("/api", creerRouteurAuth(store));
  app.use("/api", creerRouteurGithub(store));
  app.use("/api", creerRouteurCuisines());
  app.use("/api", creerRouteurIngredients());
  app.use("/api", creerRouteurRecettes());
  app.use("/api", creerRouteurPublications());
  app.use("/api", creerRouteurPlanning());
  app.use("/api", creerRouteurMessages());
 
  if (process.env.NODE_ENV === "production") {
    const dossierClient = fileURLToPath(
      new URL("../../Client/dist/", import.meta.url)
    );

    app.use(express.static(dossierClient));

    app.get("*", (req, res, next) => {
      if (req.path.startsWith("/api/")) return next();
      res.sendFile(path.join(dossierClient, "index.html"));
    });
  }

  return app;
}