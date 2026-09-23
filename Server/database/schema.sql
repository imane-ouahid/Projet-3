-- L'API actuelle stocke les comptes dans Server/data/utilisateurs.json

CREATE TABLE utilisateur (
  id SERIAL PRIMARY KEY,
  nom VARCHAR NOT NULL,
  courriel VARCHAR NOT NULL UNIQUE,
  mot_de_passe_hash VARCHAR NOT NULL
);
