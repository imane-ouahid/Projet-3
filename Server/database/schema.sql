CREATE TABLE utilisateur (
  id SERIAL PRIMARY KEY,
  nom VARCHAR NOT NULL,
  courriel VARCHAR UNIQUE,
  mot_de_passe_hash VARCHAR,
  github_id VARCHAR UNIQUE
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

CREATE TABLE recette (
  id SERIAL PRIMARY KEY,
  createur_id INT REFERENCES utilisateur(id) ON DELETE CASCADE,
  cuisine_origine_id INT REFERENCES cuisine(id) ON DELETE SET NULL,
  nom VARCHAR NOT NULL,
  description TEXT,
  portions INT,
  duree_minutes INT,
  difficulte VARCHAR NOT NULL DEFAULT 'Facile',
  etapes TEXT NOT NULL
);

CREATE TABLE recette_partage (
  recette_id INT NOT NULL,
  cuisine_id INT NOT NULL,

  PRIMARY KEY (recette_id, cuisine_id),

  FOREIGN KEY (recette_id)
    REFERENCES recette(id)
    ON DELETE CASCADE,

  FOREIGN KEY (cuisine_id)
    REFERENCES cuisine(id)
    ON DELETE CASCADE
);

CREATE TABLE recette_ingredient (
  id SERIAL PRIMARY KEY,
  recette_id INT NOT NULL,
  nom VARCHAR NOT NULL,
  quantite NUMERIC(10, 2),
  unite VARCHAR,

  FOREIGN KEY (recette_id)
    REFERENCES recette(id)
    ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS repas_planifie (
  id SERIAL PRIMARY KEY,
  utilisateur_id INT NOT NULL,
  recette_catalogue_id INT,
  recette_perso_id INT,
  date_repas DATE NOT NULL,
  moment_repas VARCHAR NOT NULL DEFAULT 'souper'
    CHECK (moment_repas IN ('déjeuner', 'dîner', 'souper', 'collation')),
  note TEXT,
  date_creation TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

  FOREIGN KEY (utilisateur_id)
    REFERENCES utilisateur(id)
    ON DELETE CASCADE,

  FOREIGN KEY (recette_perso_id)
    REFERENCES recette(id)
    ON DELETE CASCADE,

  CHECK (
    (recette_catalogue_id IS NOT NULL AND recette_perso_id IS NULL)
    OR
    (recette_catalogue_id IS NULL AND recette_perso_id IS NOT NULL)
  )
);

CREATE TABLE IF NOT EXISTS message (
  id SERIAL PRIMARY KEY,
  cuisine_id INT NOT NULL REFERENCES cuisine(id) ON DELETE CASCADE,
  auteur_id INT NOT NULL REFERENCES utilisateur(id) ON DELETE CASCADE,
  contenu TEXT NOT NULL CHECK (char_length(contenu) <= 1000),
  date_creation TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_message_cuisine ON message (cuisine_id, id);

INSERT INTO recette (nom, description, portions, duree_minutes, difficulte, etapes)
VALUES
(
  'Omelette aux herbes',
  'Un classique rapide pour utiliser les œufs du frigo.',
  2,
  15,
  'Facile',
  'Battre les œufs avec un peu de sel.\nFaire chauffer une poêle avec un peu de beurre.\nVerser les œufs, ajouter les herbes, plier et servir.'
),
(
  'Pâtes à l’ail',
  'Un plat simple quand il reste des pâtes et de l’ail.',
  2,
  20,
  'Facile',
  'Faire bouillir les pâtes.\nFaire revenir l’ail dans l’huile.\nMélanger, poivrer, servir chaud.'
),
(
  'Salade de pois chiches',
  'Une salade froide pour un lunch sans cuisson longue.',
  2,
  10,
  'Facile',
  'Rincer les pois chiches.\nCouper le concombre et la tomate.\nMélanger avec l’huile, le sel et le citron.'
);

INSERT INTO recette_ingredient (recette_id, nom, quantite, unite)
VALUES
  (1, 'Œufs', 4, 'unité'),
  (1, 'Beurre', 10, 'g'),
  (1, 'Fines herbes', 5, 'g'),
  (2, 'Pâtes', 250, 'g'),
  (2, 'Ail', 2, 'unité'),
  (2, 'Huile d’olive', 15, 'ml'),
  (3, 'Pois chiches', 250, 'g'),
  (3, 'Concombre', 1, 'unité'),
  (3, 'Tomate', 1, 'unité');
  