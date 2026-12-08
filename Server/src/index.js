import http from "node:http";
import { Server } from "socket.io";
import { creerApp } from "./app.js";
import { db } from "./db.js";
import { configurerTempsReel } from "./temps-reel.js";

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

configurerTempsReel(io, db);

server.listen(port, () => {
  console.log(`RichCook API prête sur http://localhost:${port}`);
});