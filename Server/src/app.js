
import express from "express";
import cors from "cors";
import session from "express-session";
import { creerStoreUtilisateurs } from "./utilisateurs-store.js";
import { creerRouteurAuth } from "./routes/auth.js";
import { creerRouteurCuisines } from "./routes/cuisines.js";
import { creerRouteurIngredients } from "./routes/ingredients.js";
import { creerRouteurGithub } from "./routes/github.js";
import { creerRouteurRecettes } from "./routes/recettes.js";
import { creerRouteurPublications } from "./routes/Publications.js";
 
export function creerApp() {
  const store = creerStoreUtilisateurs();
 
  const app = express();
 
  app.use(
    cors({
      origin: [
        "http://localhost:5173",
        "http://127.0.0.1:5173",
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
 
  return app;
}