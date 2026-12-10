// Entry point of the SmartMix backend (Node.js + Express + MongoDB)
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import mongoose from "mongoose";
import connectDB from "./config/db.js";
import authRoutes from "./routes/authRoutes.js";
import trackRoutes from "./routes/trackRoutes.js";
import playlistRoutes from "./routes/playlistRoutes.js";
import feedbackRoutes from "./routes/feedbackRoutes.js";
import videoRoutes from "./routes/videoRoutes.js";
import statsRoutes from "./routes/statsRoutes.js";
import { notFound, errorHandler } from "./middleware/errorHandler.js";
import { seedIfEmpty } from "./seed/seedData.js";
import { catalogStatus } from "./utils/catalog.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Allow the React app (and local dev ports) to call this API
const allowed = (process.env.CLIENT_URL || "").split(",").map((u) => u.trim()).filter(Boolean);
app.use(
  cors({
    origin: (origin, cb) => {
      if (!origin || allowed.includes(origin) || /^http:\/\/(localhost|127\.0\.0\.1):\d+$/.test(origin)) return cb(null, true);
      cb(new Error(`Origin ${origin} is not allowed`));
    },
  })
);

app.use(express.json({ limit: "1mb" }));

// Small request logger so every call shows in the terminal
app.use((req, res, next) => {
  console.log(`${new Date().toLocaleTimeString()}  ${req.method} ${req.originalUrl}`);
  next();
});

app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    database: mongoose.connection.readyState === 1 ? "connected" : "not connected",
    catalog: catalogStatus,
  });
});

app.use("/api/auth", authRoutes);
app.use("/api/tracks", trackRoutes);
app.use("/api/playlists", playlistRoutes);
app.use("/api/feedback", feedbackRoutes);
app.use("/api/videos", videoRoutes);
app.use("/api", statsRoutes); // /api/stats and /api/history

app.use(notFound);
app.use(errorHandler);

connectDB().then(() => {
  app.listen(PORT, () => console.log(`SmartMix API running on http://localhost:${PORT}/api`));
  seedIfEmpty();
});
