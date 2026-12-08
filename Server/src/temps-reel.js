// Salons Socket.IO des cuisines et présence des membres (US-16).
export function configurerTempsReel(io, db) {
  // Un membre peut avoir plusieurs sockets (onglets) : on les regroupe.
  function membresEnLigne(salon) {
    const membres = new Map();

    for (const socketId of io.sockets.adapter.rooms.get(salon) ?? []) {
      const donnees = io.sockets.sockets.get(socketId)?.data;
      if (donnees?.utilisateurId) {
        membres.set(donnees.utilisateurId, donnees.nom);
      }
    }

    return [...membres].map(([id, nom]) => ({ id, nom }));
  }

  function estEnLigne(salon, utilisateurId) {
    return membresEnLigne(salon).some((m) => m.id === utilisateurId);
  }

  function entrer(socket, cuisine) {
    const salon = `cuisine:${cuisine.id}`;
    const { utilisateurId, nom } = socket.data;
    const dejaPresent = estEnLigne(salon, utilisateurId);

    socket.join(salon);

    if (!dejaPresent) {
      socket.to(salon).emit("presence:arrivee", {
        cuisineId: cuisine.id,
        cuisineNom: cuisine.nom,
        utilisateurId,
        nom,
      });
    }

    io.to(salon).emit("presence:liste", {
      cuisineId: cuisine.id,
      membres: membresEnLigne(salon),
    });
  }

  function sortir(socket, cuisineId) {
    const salon = `cuisine:${cuisineId}`;
    if (!socket.rooms.has(salon)) {
      return;
    }

    socket.leave(salon);

    const { utilisateurId, nom, cuisines } = socket.data;
    if (estEnLigne(salon, utilisateurId)) {
      return;
    }

    io.to(salon).emit("presence:depart", {
      cuisineId,
      cuisineNom: cuisines.get(cuisineId),
      utilisateurId,
      nom,
    });
    io.to(salon).emit("presence:liste", {
      cuisineId,
      membres: membresEnLigne(salon),
    });
  }

  // Cuisines accessibles à l'utilisateur de ce socket.
  async function chercherCuisines(socket, cuisineId = null) {
    const resultat = await db.query(
      `SELECT c.id, c.nom, c.type, u.nom AS membre_nom
       FROM membre_cuisine m
       JOIN cuisine c ON c.id = m.cuisine_id
       JOIN utilisateur u ON u.id = m.utilisateur_id
       WHERE m.utilisateur_id = $1
         AND ($2::int IS NULL OR c.id = $2)`,
      [socket.data.utilisateurId, cuisineId],
    );

    for (const cuisine of resultat.rows) {
      socket.data.nom = cuisine.membre_nom;
      socket.data.cuisines.set(cuisine.id, cuisine.nom);
    }

    return resultat.rows;
  }

  io.on("connection", (socket) => {
    const utilisateurId = socket.request.session?.utilisateurId;
    if (!utilisateurId) {
      socket.disconnect(true);
      return;
    }

    socket.data.utilisateurId = utilisateurId;
    socket.data.cuisines = new Map();

    socket.on("cuisine:join", async (cuisineId) => {
      const id = Number(cuisineId);
      if (!Number.isInteger(id) || id <= 0) {
        return;
      }

      try {
        const [cuisine] = await chercherCuisines(socket, id);
        if (cuisine && socket.connected) {
          entrer(socket, cuisine);
        }
      } catch (erreur) {
        console.error(erreur);
      }
    });

    // Se déclarer en ligne dans toutes ses cuisines partagées.
    socket.on("presence:suivre", async () => {
      try {
        const cuisines = await chercherCuisines(socket);
        if (!socket.connected) {
          return;
        }
        cuisines
          .filter((cuisine) => cuisine.type === "partagee")
          .forEach((cuisine) => entrer(socket, cuisine));
      } catch (erreur) {
        console.error(erreur);
      }
    });

    socket.on("cuisine:leave", (cuisineId) => {
      sortir(socket, Number(cuisineId));
    });

    // "disconnecting" : les salons du socket sont encore connus.
    socket.on("disconnecting", () => {
      for (const cuisineId of socket.data.cuisines.keys()) {
        sortir(socket, cuisineId);
      }
    });
  });
}
