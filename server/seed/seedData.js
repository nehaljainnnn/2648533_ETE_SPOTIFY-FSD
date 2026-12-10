// Loads the song catalogue into MongoDB.
// First choice: real songs from the iTunes Search API (cached in catalog-cache.json after the first run).
// If there is no internet, the original songs generated for this project are used instead.
import Track from "../models/Track.js";
import Video from "../models/Video.js";
import { catalogStatus, fetchFromItunes, localCatalog, readCache, saveCatalog } from "../utils/catalog.js";

async function upsertTrack(t) {
  await Track.updateOne({ title: t.title, artist: t.artist }, { $setOnInsert: t }, { upsert: true });
}

export async function seedCatalog({ refresh = false } = {}) {
  try {
    catalogStatus.state = "loading";
    let data = refresh ? null : readCache();

    if (data) {
      console.log(`Loading ${data.tracks.length} songs from the saved catalogue...`);
      catalogStatus.total = data.tracks.length;
      catalogStatus.source = "itunes";
      for (const t of data.tracks) {
        await upsertTrack(t);
        catalogStatus.loaded++;
      }
    } else {
      console.log("Fetching real songs from the iTunes Search API (about 3 minutes the first time)...");
      const fetched = await fetchFromItunes(upsertTrack);
      data = fetched;
      if (fetched.tracks.length < 10) {
        console.log("Could not reach iTunes, adding the offline songs instead.");
        const local = localCatalog();
        for (const t of local.tracks) await upsertTrack(t);
        data = { tracks: [...fetched.tracks, ...local.tracks], videos: [...fetched.videos, ...local.videos] };
        catalogStatus.source = "local";
      } else if (fetched.videos.length === 0) {
        data.videos = localCatalog().videos;
      }
      saveCatalog(data);
    }

    await Video.deleteMany({});
    await Video.insertMany(data.videos);
    catalogStatus.state = "ready";
    catalogStatus.message = `${await Track.countDocuments()} songs and ${data.videos.length} videos ready`;
    console.log(catalogStatus.message);
  } catch (err) {
    catalogStatus.state = "error";
    catalogStatus.message = err.message;
    console.error("Seeding failed:", err.message);
  }
}

export async function seedIfEmpty() {
  const count = await Track.countDocuments();
  if (count === 0) {
    seedCatalog(); // runs in the background, the API is already usable
  } else {
    catalogStatus.state = "ready";
    catalogStatus.loaded = count;
    catalogStatus.total = count;
    catalogStatus.message = `${count} songs ready`;
  }
}
