import express, { Router } from "express";
import { randomUUID } from "node:crypto";
import { db } from "../db.js";

const LONGUEUR_MAX = 1000;
const MEDIAS_MAX = 4;
const TAILLE_IMAGE_MAX = 10 * 1024 * 1024; // 10 Mo
const TAILLE_VIDEO_MAX = 50 * 1024 * 1024; // 50 Mo
const ORPHELINS_MAX = 20;

const TYPES_AUTORISES = [
  "image/jpeg",
  "image/png",
  "image/gif",
  "image/webp",
  "video/mp4",
  "video/webm",
  "video/quicktime",
];

// Vérifie que le contenu du fichier correspond bien au type annoncé.
function signatureValide(type, tampon) {
  if (tampon.length < 12) return false;
  const debut = (octets) => octets.every((o, i) => tampon[i] === o);
  const texte = (de, a) => tampon.toString("latin1", de, a);

  switch (type) {
    case "image/jpeg":
      return debut([0xff, 0xd8, 0xff]);
    case "image/png":
      return debut([0x89, 0x50, 0x4e, 0x47]);
    case "image/gif":
      return texte(0, 4) === "GIF8";
    case "image/webp":
      return texte(0, 4) === "RIFF" && texte(8, 12) === "WEBP";
    case "video/mp4":
    case "video/quicktime":
      return texte(4, 8) === "ftyp";
    case "video/webm":
      return debut([0x1a, 0x45, 0xdf, 0xa3]);
    default:
      return false;
  }
}

export function creerRouteurPublications() {
  const routeur = Router();

  // schema.sql ne s'exécute qu'à la première création du volume Docker :
  // on crée (ou on met à niveau) les tables ici, une seule fois par démarrage.
  let tablesPretes = null;
  function assurerTables() {
    if (!tablesPretes) {
      tablesPretes = db
        .query(
          `CREATE TABLE IF NOT EXISTS publication (
             id SERIAL PRIMARY KEY,
             cuisine_id INT NOT NULL REFERENCES cuisine(id) ON DELETE CASCADE,
             auteur_id INT NOT NULL REFERENCES utilisateur(id) ON DELETE CASCADE,
             contenu TEXT NOT NULL DEFAULT '',
             date_creation TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
           );

           ALTER TABLE publication ADD COLUMN IF NOT EXISTS groupe_id UUID;

           -- Une publication peut maintenant n'avoir que des photos/vidéos.
           ALTER TABLE publication DROP CONSTRAINT IF EXISTS publication_contenu_check;
           DO $$
           BEGIN
             IF NOT EXISTS (
               SELECT 1 FROM pg_constraint WHERE conname = 'publication_contenu_longueur'
             ) THEN
               ALTER TABLE publication ADD CONSTRAINT publication_contenu_longueur
                 CHECK (char_length(contenu) <= 1000);
             END IF;
           END $$;

           CREATE INDEX IF NOT EXISTS idx_publication_cuisine
             ON publication (cuisine_id, date_creation DESC);
           CREATE INDEX IF NOT EXISTS idx_publication_groupe
             ON publication (groupe_id);

           CREATE TABLE IF NOT EXISTS media (
             id SERIAL PRIMARY KEY,
             auteur_id INT NOT NULL REFERENCES utilisateur(id) ON DELETE CASCADE,
             type_mime VARCHAR NOT NULL,
             donnees BYTEA NOT NULL,
             date_creation TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
           );

           CREATE TABLE IF NOT EXISTS publication_media (
             publication_id INT NOT NULL REFERENCES publication(id) ON DELETE CASCADE,
             media_id INT NOT NULL REFERENCES media(id) ON DELETE CASCADE,
             position INT NOT NULL DEFAULT 0,
             PRIMARY KEY (publication_id, media_id)
           );
           CREATE INDEX IF NOT EXISTS idx_publication_media_media
             ON publication_media (media_id);`,
        )
        .catch((erreur) => {
          tablesPretes = null;
          throw erreur;
        });
    }
    return tablesPretes;
  }

  function verifierConnexion(req, res, next) {
    if (!req.session?.utilisateurId) {
      return res.status(401).json({ erreur: "Authentification requise." });
    }
    next();
  }

  // ---------------------------------------------------------------------
  // Lecture des publications
  // ---------------------------------------------------------------------

  // Lit les lignes (une par cuisine) visibles par l'utilisateur, puis regroupe
  // celles qui viennent d'une même publication "multi-cuisines".
  async function lirePublications(
    utilisateurId,
    { type = null, ids = null, auteurId = null } = {},
  ) {
    const resultat = await db.query(
      `SELECT p.id, p.groupe_id, p.contenu, p.date_creation, p.auteur_id,
              u.nom AS auteur_nom,
              c.id AS cuisine_id, c.nom AS cuisine_nom, c.type AS cuisine_type,
              m.role
       FROM publication p
       JOIN cuisine c ON c.id = p.cuisine_id
       JOIN membre_cuisine m
         ON m.cuisine_id = c.id AND m.utilisateur_id = $1
       JOIN utilisateur u ON u.id = p.auteur_id
       WHERE ($2::text IS NULL OR c.type = $2)
         AND ($3::int[] IS NULL OR p.id = ANY($3))
         AND ($4::int IS NULL OR p.auteur_id = $4)
       ORDER BY p.date_creation DESC, p.id DESC
       LIMIT 300`,
      [utilisateurId, type, ids, auteurId],
    );

    const lignes = resultat.rows;
    if (lignes.length === 0) return [];

    const medias = await db.query(
      `SELECT pm.publication_id, pm.media_id, m.type_mime
       FROM publication_media pm
       JOIN media m ON m.id = pm.media_id
       WHERE pm.publication_id = ANY($1)
       ORDER BY pm.position, pm.media_id`,
      [lignes.map((l) => l.id)],
    );
    const mediasParPublication = new Map();
    for (const ligne of medias.rows) {
      if (!mediasParPublication.has(ligne.publication_id)) {
        mediasParPublication.set(ligne.publication_id, []);
      }
      mediasParPublication.get(ligne.publication_id).push({
        id: ligne.media_id,
        type: ligne.type_mime.startsWith("video/") ? "video" : "image",
        url: `/api/medias/${ligne.media_id}`,
      });
    }

    const groupes = new Map();
    for (const ligne of lignes) {
      const cle = ligne.groupe_id || `seule-${ligne.id}`;
      if (!groupes.has(cle)) groupes.set(cle, []);
      groupes.get(cle).push(ligne);
    }

    const publications = [];
    for (const lignesDuGroupe of groupes.values()) {
      const premiere = lignesDuGroupe[0];
      const estAuteur = premiere.auteur_id === utilisateurId;
      // Un non-auteur ne peut supprimer que dans une cuisine dont il est propriétaire.
      const ligneProprietaire = lignesDuGroupe.find((l) => l.role === "proprietaire");
      const ligneSuppression = estAuteur ? premiere : ligneProprietaire;

      publications.push({
        id: (ligneSuppression || premiere).id,
        contenu: premiere.contenu,
        dateCreation: premiere.date_creation,
        auteur: { id: premiere.auteur_id, nom: premiere.auteur_nom },
        // Seules les cuisines que l'utilisateur partage sont révélées.
        cuisines: lignesDuGroupe.map((l) => ({
          id: l.cuisine_id,
          nom: l.cuisine_nom,
          type: l.cuisine_type,
        })),
        medias: mediasParPublication.get(premiere.id) || [],
        peutSupprimer: Boolean(ligneSuppression),
      });
    }

    publications.sort(
      (a, b) => new Date(b.dateCreation) - new Date(a.dateCreation) || b.id - a.id,
    );
    return publications.slice(0, 100);
  }

  // Liste des publications des cuisines dont l'utilisateur est membre.
  // ?type=partagee | personnelle pour filtrer, ?auteurId=12 pour n'afficher que
  // les publications d'une personne (uniquement celles des cuisines que vous
  // partagez avec elle : la jointure sur vos propres cuisines s'applique toujours).
  routeur.get("/publications", verifierConnexion, async (req, res) => {
    try {
      await assurerTables();

      const type = req.query.type;
      if (type && type !== "partagee" && type !== "personnelle") {
        return res.status(400).json({ erreur: "Type de cuisine invalide." });
      }

      let auteurId = null;
      if (req.query.auteurId !== undefined) {
        auteurId = Number(req.query.auteurId);
        if (!Number.isInteger(auteurId) || auteurId <= 0) {
          return res.status(400).json({ erreur: "Auteur invalide." });
        }
      }

      const publications = await lirePublications(req.session.utilisateurId, {
        type: type || null,
        auteurId,
      });
      return res.json(publications);
    } catch (erreur) {
      console.error(erreur);
      return res
        .status(500)
        .json({ erreur: "Impossible de récupérer les publications." });
    }
  });

  // ---------------------------------------------------------------------
  // Création
  // ---------------------------------------------------------------------

  // Corps : { contenu, mediaIds: [], toutes: true }
  //      ou { contenu, mediaIds: [], cuisineIds: [1, 2] } (ou cuisineId: 1)
  routeur.post("/publications", verifierConnexion, async (req, res) => {
    const utilisateurId = req.session.utilisateurId;
    let client;

    try {
      await assurerTables();

      const contenu = String(req.body?.contenu || "").trim();
      const mediaIds = Array.isArray(req.body?.mediaIds)
        ? [...new Set(req.body.mediaIds.map(Number))]
        : [];

      if (contenu.length > LONGUEUR_MAX) {
        return res.status(400).json({
          erreur: `La publication ne peut pas dépasser ${LONGUEUR_MAX} caractères.`,
        });
      }
      if (!contenu && mediaIds.length === 0) {
        return res.status(400).json({
          erreur: "Écris un texte ou ajoute une photo ou une vidéo.",
        });
      }
      if (mediaIds.length > MEDIAS_MAX) {
        return res.status(400).json({
          erreur: `Maximum ${MEDIAS_MAX} photos ou vidéos par publication.`,
        });
      }
      if (mediaIds.some((id) => !Number.isInteger(id) || id <= 0)) {
        return res.status(400).json({ erreur: "Fichier invalide." });
      }

      // Cuisines visées
      let cuisineIds;
      if (req.body?.toutes === true) {
        const mesCuisines = await db.query(
          `SELECT cuisine_id FROM membre_cuisine WHERE utilisateur_id = $1`,
          [utilisateurId],
        );
        cuisineIds = mesCuisines.rows.map((l) => l.cuisine_id);
        if (cuisineIds.length === 0) {
          return res
            .status(400)
            .json({ erreur: "Tu n'as encore aucune cuisine." });
        }
      } else {
        const brut = Array.isArray(req.body?.cuisineIds)
          ? req.body.cuisineIds
          : [req.body?.cuisineId];
        cuisineIds = [...new Set(brut.map(Number))];
        if (
          cuisineIds.length === 0 ||
          cuisineIds.some((id) => !Number.isInteger(id) || id <= 0)
        ) {
          return res.status(400).json({ erreur: "La cuisine est obligatoire." });
        }

        const acces = await db.query(
          `SELECT cuisine_id FROM membre_cuisine
           WHERE utilisateur_id = $1 AND cuisine_id = ANY($2)`,
          [utilisateurId, cuisineIds],
        );
        if (acces.rows.length !== cuisineIds.length) {
          return res
            .status(403)
            .json({ erreur: "Tu n'as pas accès à cette cuisine." });
        }
      }

      // Les fichiers doivent avoir été envoyés par cet utilisateur.
      if (mediaIds.length > 0) {
        const miens = await db.query(
          `SELECT id FROM media WHERE auteur_id = $1 AND id = ANY($2)`,
          [utilisateurId, mediaIds],
        );
        if (miens.rows.length !== mediaIds.length) {
          return res.status(400).json({ erreur: "Fichier introuvable." });
        }
      }

      const groupeId = randomUUID();
      const idsCrees = [];

      client = await db.connect();
      await client.query("BEGIN");

      for (const cuisineId of cuisineIds) {
        const insertion = await client.query(
          `INSERT INTO publication (cuisine_id, auteur_id, contenu, groupe_id)
           VALUES ($1, $2, $3, $4)
           RETURNING id`,
          [cuisineId, utilisateurId, contenu, groupeId],
        );
        const publicationId = insertion.rows[0].id;
        idsCrees.push(publicationId);

        for (let position = 0; position < mediaIds.length; position++) {
          await client.query(
            `INSERT INTO publication_media (publication_id, media_id, position)
             VALUES ($1, $2, $3)`,
            [publicationId, mediaIds[position], position],
          );
        }
      }

      await client.query("COMMIT");

      const [publication] = await lirePublications(utilisateurId, {
        ids: idsCrees,
      });
      return res.status(201).json(publication);
    } catch (erreur) {
      if (client) await client.query("ROLLBACK").catch(() => {});
      console.error(erreur);
      return res
        .status(500)
        .json({ erreur: "Impossible de créer la publication." });
    } finally {
      if (client) client.release();
    }
  });

  // ---------------------------------------------------------------------
  // Suppression
  // ---------------------------------------------------------------------

  // L'auteur supprime sa publication (dans toutes les cuisines si elle était
  // multi-cuisines). Un propriétaire de cuisine peut retirer la publication
  // d'un autre membre, uniquement dans sa cuisine.
  routeur.delete("/publications/:id", verifierConnexion, async (req, res) => {
    try {
      await assurerTables();

      const id = Number(req.params.id);
      if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({ erreur: "Identifiant invalide." });
      }

      const utilisateurId = req.session.utilisateurId;
      const recherche = await db.query(
        `SELECT p.auteur_id, p.groupe_id, m.role
         FROM publication p
         JOIN membre_cuisine m
           ON m.cuisine_id = p.cuisine_id AND m.utilisateur_id = $2
         WHERE p.id = $1`,
        [id, utilisateurId],
      );

      if (recherche.rows.length === 0) {
        return res.status(404).json({ erreur: "Publication introuvable." });
      }

      const { auteur_id: auteurId, groupe_id: groupeId, role } = recherche.rows[0];
      const estAuteur = auteurId === utilisateurId;
      if (!estAuteur && role !== "proprietaire") {
        return res.status(403).json({
          erreur: "Seul l'auteur ou le propriétaire peut supprimer.",
        });
      }

      // Publications à supprimer : toute la publication multi-cuisines pour
      // l'auteur, sinon uniquement celle de cette cuisine.
      const cibles = await db.query(
        estAuteur && groupeId
          ? `SELECT id FROM publication WHERE groupe_id = $1 AND auteur_id = $2`
          : `SELECT id FROM publication WHERE id = $1`,
        estAuteur && groupeId ? [groupeId, utilisateurId] : [id],
      );
      const idsASupprimer = cibles.rows.map((l) => l.id);

      const fichiers = await db.query(
        `SELECT DISTINCT media_id FROM publication_media
         WHERE publication_id = ANY($1)`,
        [idsASupprimer],
      );
      const idsFichiers = fichiers.rows.map((l) => l.media_id);

      await db.query(`DELETE FROM publication WHERE id = ANY($1)`, [idsASupprimer]);

      // Efface les fichiers de ces publications s'ils ne servent plus nulle part.
      if (idsFichiers.length > 0) {
        await db.query(
          `DELETE FROM media m
           WHERE m.id = ANY($1)
             AND NOT EXISTS (
               SELECT 1 FROM publication_media pm WHERE pm.media_id = m.id
             )`,
          [idsFichiers],
        );
      }

      return res.status(204).end();
    } catch (erreur) {
      console.error(erreur);
      return res
        .status(500)
        .json({ erreur: "Impossible de supprimer la publication." });
    }
  });

  // ---------------------------------------------------------------------
  // Photos et vidéos
  // ---------------------------------------------------------------------

  const lireCorpsBinaire = express.raw({
    type: TYPES_AUTORISES,
    limit: TAILLE_VIDEO_MAX,
  });

  // Convertit les erreurs du lecteur de corps (trop gros…) en réponse JSON.
  function lireFichier(req, res, next) {
    lireCorpsBinaire(req, res, (erreur) => {
      if (!erreur) return next();
      if (erreur.status === 413 || erreur.type === "entity.too.large") {
        return res.status(413).json({
          erreur: "Fichier trop volumineux (vidéo : 50 Mo max, photo : 10 Mo max).",
        });
      }
      return res.status(400).json({ erreur: "Fichier illisible." });
    });
  }

  // Envoi d'un fichier : le corps de la requête est le fichier lui-même.
  // Il sera rattaché à une publication par POST /publications (mediaIds).
  routeur.post("/medias", verifierConnexion, lireFichier, async (req, res) => {
    try {
      await assurerTables();

      const type = String(req.headers["content-type"] || "")
        .split(";")[0]
        .trim()
        .toLowerCase();

      if (!TYPES_AUTORISES.includes(type) || !Buffer.isBuffer(req.body)) {
        return res.status(415).json({
          erreur: "Format non accepté (JPEG, PNG, GIF, WebP, MP4, WebM ou MOV).",
        });
      }

      const fichier = req.body;
      if (fichier.length === 0) {
        return res.status(400).json({ erreur: "Fichier vide." });
      }
      const maximum = type.startsWith("video/") ? TAILLE_VIDEO_MAX : TAILLE_IMAGE_MAX;
      if (fichier.length > maximum) {
        return res.status(413).json({
          erreur: type.startsWith("video/")
            ? "Vidéo trop volumineuse (50 Mo max)."
            : "Photo trop volumineuse (10 Mo max).",
        });
      }
      if (!signatureValide(type, fichier)) {
        return res.status(415).json({
          erreur: "Le contenu du fichier ne correspond pas à son format.",
        });
      }

      const utilisateurId = req.session.utilisateurId;

      // Ménage : fichiers envoyés mais jamais publiés depuis plus d'une heure.
      await db.query(
        `DELETE FROM media m
         WHERE m.date_creation < CURRENT_TIMESTAMP - INTERVAL '1 hour'
           AND NOT EXISTS (
             SELECT 1 FROM publication_media pm WHERE pm.media_id = m.id
           )`,
      );

      const enAttente = await db.query(
        `SELECT COUNT(*)::int AS total
         FROM media m
         WHERE m.auteur_id = $1
           AND NOT EXISTS (
             SELECT 1 FROM publication_media pm WHERE pm.media_id = m.id
           )`,
        [utilisateurId],
      );
      if (enAttente.rows[0].total >= ORPHELINS_MAX) {
        return res.status(429).json({
          erreur: "Trop de fichiers en attente. Publie ou réessaie plus tard.",
        });
      }

      const insertion = await db.query(
        `INSERT INTO media (auteur_id, type_mime, donnees)
         VALUES ($1, $2, $3)
         RETURNING id`,
        [utilisateurId, type, fichier],
      );

      return res.status(201).json({
        id: insertion.rows[0].id,
        type: type.startsWith("video/") ? "video" : "image",
        url: `/api/medias/${insertion.rows[0].id}`,
      });
    } catch (erreur) {
      console.error(erreur);
      return res.status(500).json({ erreur: "Impossible d'envoyer le fichier." });
    }
  });

  // Retire un fichier envoyé mais pas encore publié.
  routeur.delete("/medias/:id", verifierConnexion, async (req, res) => {
    try {
      await assurerTables();

      const id = Number(req.params.id);
      if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({ erreur: "Identifiant invalide." });
      }

      await db.query(
        `DELETE FROM media m
         WHERE m.id = $1 AND m.auteur_id = $2
           AND NOT EXISTS (
             SELECT 1 FROM publication_media pm WHERE pm.media_id = m.id
           )`,
        [id, req.session.utilisateurId],
      );
      return res.status(204).end();
    } catch (erreur) {
      console.error(erreur);
      return res.status(500).json({ erreur: "Impossible de retirer le fichier." });
    }
  });

  // Lecture d'un fichier : réservé à son auteur et aux membres d'une cuisine
  // où il est publié. Gère les requêtes partielles (Range) pour les vidéos.
  routeur.get("/medias/:id", verifierConnexion, async (req, res) => {
    try {
      await assurerTables();

      const id = Number(req.params.id);
      if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({ erreur: "Identifiant invalide." });
      }

      const utilisateurId = req.session.utilisateurId;
      const infos = await db.query(
        `SELECT m.type_mime, octet_length(m.donnees) AS taille
         FROM media m
         WHERE m.id = $1
           AND (
             m.auteur_id = $2
             OR EXISTS (
               SELECT 1
               FROM publication_media pm
               JOIN publication p ON p.id = pm.publication_id
               JOIN membre_cuisine mc
                 ON mc.cuisine_id = p.cuisine_id AND mc.utilisateur_id = $2
               WHERE pm.media_id = m.id
             )
           )`,
        [id, utilisateurId],
      );

      if (infos.rows.length === 0) {
        return res.status(404).json({ erreur: "Fichier introuvable." });
      }

      const { type_mime: type, taille } = infos.rows[0];

      res.setHeader("Content-Type", type);
      res.setHeader("Accept-Ranges", "bytes");
      res.setHeader("X-Content-Type-Options", "nosniff");
      res.setHeader("Cache-Control", "private, max-age=86400");

      const demande = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range || "");
      if (!demande) {
        const complet = await db.query(
          "SELECT donnees FROM media WHERE id = $1",
          [id],
        );
        res.setHeader("Content-Length", taille);
        return res.status(200).end(complet.rows[0].donnees);
      }

      let debut;
      let fin;
      if (demande[1] === "" && demande[2] !== "") {
        // "bytes=-500" : les 500 derniers octets
        debut = Math.max(0, taille - Number(demande[2]));
        fin = taille - 1;
      } else {
        debut = Number(demande[1]);
        fin = demande[2] === "" ? taille - 1 : Math.min(Number(demande[2]), taille - 1);
      }

      if (!(debut <= fin) || debut >= taille) {
        res.setHeader("Content-Range", `bytes */${taille}`);
        return res.status(416).end();
      }

      const morceau = await db.query(
        "SELECT substring(donnees FROM $2::int FOR $3::int) AS morceau FROM media WHERE id = $1",
        [id, debut + 1, fin - debut + 1],
      );

      res.setHeader("Content-Range", `bytes ${debut}-${fin}/${taille}`);
      res.setHeader("Content-Length", fin - debut + 1);
      return res.status(206).end(morceau.rows[0].morceau);
    } catch (erreur) {
      console.error(erreur);
      return res.status(500).json({ erreur: "Impossible de lire le fichier." });
    }
  });

  return routeur;
}