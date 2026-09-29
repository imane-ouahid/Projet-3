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

CREATE TABLE ingredient (
  id SERIAL PRIMARY KEY,
  cuisine_id INT NOT NULL,
  nom VARCHAR NOT NULL,
  quantite NUMERIC(10, 2) NOT NULL CHECK (quantite >= 0),
  unite VARCHAR NOT NULL,
  date_expiration DATE NOT NULL,

  FOREIGN KEY (cuisine_id)
    REFERENCES cuisine(id)
    ON DELETE CASCADE
);

CREATE TABLE demande_ingredient (
  id SERIAL PRIMARY KEY,

  ingredient_id INT NOT NULL,
  utilisateur_id INT NOT NULL,

  quantite_demandee NUMERIC(10, 2) NOT NULL
    CHECK (quantite_demandee > 0),

  progression_recette NUMERIC(5, 2) NOT NULL
    CHECK (
      progression_recette >= 0
      AND progression_recette <= 100
    ),

  date_debut_recette TIMESTAMP NOT NULL,

  statut VARCHAR NOT NULL DEFAULT 'en_attente'
    CHECK (
      statut IN (
        'en_attente',
        'acceptee',
        'refusee',
        'conflit'
      )
    ),

  date_demande TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

  FOREIGN KEY (ingredient_id)
    REFERENCES ingredient(id)
    ON DELETE CASCADE,

  FOREIGN KEY (utilisateur_id)
    REFERENCES utilisateur(id)
    ON DELETE CASCADE
);