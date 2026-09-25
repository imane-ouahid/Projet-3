-- L'API actuelle stocke les comptes dans Server/data/utilisateurs.json

CREATE TABLE utilisateur (
  id SERIAL PRIMARY KEY,
  nom VARCHAR NOT NULL,
  courriel VARCHAR NOT NULL UNIQUE,
  mot_de_passe_hash VARCHAR NOT NULL
);

CREATE TABLE cuisine (
  id SERIAL PRIMARY KEY,
  nom VARCHAR NOT NULL,
  type VARCHAR NOT NULL CHECK (type IN ('personnelle', 'partagee')),
  code_invitation VARCHAR UNIQUE
);

CREATE TABLE membre_cuisine (
  utilisateur_id INT NOT NULL,
  cuisine_id INT NOT NULL,
  role VARCHAR NOT NULL CHECK (role IN ('proprietaire', 'membre')),

  PRIMARY KEY (utilisateur_id, cuisine_id),

  FOREIGN KEY (utilisateur_id)
    REFERENCES utilisateur(id)
    ON DELETE CASCADE,

  FOREIGN KEY (cuisine_id)
    REFERENCES cuisine(id)
    ON DELETE CASCADE
);