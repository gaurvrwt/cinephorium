// models/Media.ts
import mongoose from "mongoose";

const MediaSchema = new mongoose.Schema({
  title: String,
  type: String, // movie | tv | anime
  externalId: String,
  source: String, // tmdb | anilist
  rating: Number,
  poster: String,
});

export default mongoose.models.Media ||
  mongoose.model("Media", MediaSchema);