import "dotenv/config";
import express from "express";
import cors from "cors";
import authRouter from "./routes/auth.js";
import portfolioRouter from "./routes/portfolio.js";
import recommendationsRouter from "./routes/recommendations.js";
import chatRouter from "./routes/chat.js";
import communityRouter from "./routes/community.js";
import scenariosRouter from "./routes/scenarios.js";

import { createServer } from "http";
import { Server } from "socket.io";
import { verifyAccessToken } from "./services/authService.js";

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: process.env.FRONTEND_ORIGIN ?? "http://localhost:5173",
    methods: ["GET", "POST"],
  },
});

app.set("io", io);

io.use((socket, next) => {
  const token = socket.handshake.auth.token;
  if (!token) {
    return next(new Error("Authentication required."));
  }
  try {
    const payload = verifyAccessToken(token);
    socket.data.userId = payload.sub;
    socket.data.userEmail = payload.email;
    next();
  } catch (err) {
    next(new Error("Invalid token."));
  }
});

io.on("connection", (socket) => {
  console.log(`Socket connected: ${socket.id}, User: ${socket.data.userId}`);

  socket.on("typing", (data: { isTyping: boolean; userName: string }) => {
    socket.broadcast.emit("typing", {
      userId: socket.data.userId,
      userName: data.userName,
      isTyping: data.isTyping,
    });
  });

  socket.on("disconnect", () => {
    console.log(`Socket disconnected: ${socket.id}`);
  });
});

app.use(
  cors({
    origin: process.env.FRONTEND_ORIGIN ?? "http://localhost:5173",
  }),
);
app.use(express.json({ limit: "1mb" }));
app.use(authRouter);
app.use(portfolioRouter);
app.use(recommendationsRouter);
app.use(chatRouter);
app.use(communityRouter);
app.use(scenariosRouter);

app.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});

const port = Number(process.env.PORT ?? 3000);
httpServer.listen(port, () => {
  // eslint-disable-next-line no-console
  console.log(`Node gateway listening on port ${port}`);
});
