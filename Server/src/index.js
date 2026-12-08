import http from "node:http";
import { Server } from "socket.io";
import { creerApp } from "./app.js";
import { db } from "./db.js";

const port = Number(process.env.PORT) || 3001;
const app = creerApp();
const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: ["http://localhost:5173", "http://127.0.0.1:5173", process.env.APP_URL].filter(Boolean),
    credentials: true,
  },
});

app.set("io", io);

const sessionMiddleware = app.get("sessionMiddleware");
io.engine.use(sessionMiddleware);

io.on("connection", (socket) => {
  const utilisateurId = socket.request.session?.utilisateurId;
  if (!utilisateurId) {
    socket.disconnect(true);
    return;
  }

  socket.on("cuisine:join", async (cuisineId) => {
    const id = Number(cuisineId);
    if (!Number.isInteger(id) || id <= 0) {
      return;
    }

    const acces = await db.query(
      `SELECT 1 FROM membre_cuisine
       WHERE utilisateur_id = $1 AND cuisine_id = $2`,
      [utilisateurId, id],
    );

    if (acces.rows.length === 0) {
      return;
    }

    socket.join(`cuisine:${id}`);
  });

  socket.on("cuisine:leave", (cuisineId) => {
    socket.leave(`cuisine:${Number(cuisineId)}`);
  });
});

server.listen(port, () => {
  console.log(`RichCook API prête sur http://localhost:${port}`);
});