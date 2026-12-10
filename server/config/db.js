import mongoose from "mongoose";

export default async function connectDB() {
  const uri = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/smartmix_spotify_fsd";
  try {
    await mongoose.connect(uri);
    console.log(`MongoDB connected: ${mongoose.connection.host}/${mongoose.connection.name}`);
  } catch (err) {
    console.error("Could not connect to MongoDB:", err.message);
    console.error("Start MongoDB (or check MONGO_URI in .env) and run the server again.");
    process.exit(1);
  }
}
