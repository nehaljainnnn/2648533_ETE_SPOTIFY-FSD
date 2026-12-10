// npm run seed          -> resets songs, videos, SmartMixes, likes and history (user accounts are kept)
// npm run seed:refresh  -> same, but fetches the songs from iTunes again instead of the saved catalogue
import mongoose from "mongoose";
import dotenv from "dotenv";
import Track from "../models/Track.js";
import Video from "../models/Video.js";
import Feedback from "../models/Feedback.js";
import PlayHistory from "../models/PlayHistory.js";
import SmartPlaylist from "../models/SmartPlaylist.js";
import { seedCatalog } from "./seedData.js";

dotenv.config();
const refresh = process.argv.includes("--refresh");

try {
  await mongoose.connect(process.env.MONGO_URI || "mongodb://127.0.0.1:27017/smartmix_spotify_fsd");
  await Promise.all([Track.deleteMany({}), Video.deleteMany({}), Feedback.deleteMany({}), PlayHistory.deleteMany({}), SmartPlaylist.deleteMany({})]);
  await Track.syncIndexes();
  await seedCatalog({ refresh });
  console.log("Done. Log in again in the app; new accounts get two starter SmartMixes.");
} catch (err) {
  console.error("Seeding failed:", err.message);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
