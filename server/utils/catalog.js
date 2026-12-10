// Builds the song catalogue from the public iTunes Search API.
// For each song we store the official 30 second preview URL and the album artwork URL.
// No audio or artwork files are copied into the project; they are streamed from Apple.
// Mood, energy and language are our own tags, used by the SmartMix rules.
import { existsSync, readFileSync, writeFileSync } from "fs";

// [title, artist hint, mood, energy 0-100, language, genre]
export const CATALOG = [
  ["Kesariya", "Arijit Singh", "Romantic", 45, "Hindi", "Bollywood"],
  ["Tum Hi Ho", "Arijit Singh", "Sad", 30, "Hindi", "Bollywood"],
  ["Raataan Lambiyan", "Jubin Nautiyal", "Romantic", 42, "Hindi", "Bollywood"],
  ["Apna Bana Le", "Arijit Singh", "Romantic", 38, "Hindi", "Bollywood"],
  ["Tere Vaaste", "Varun Jain", "Romantic", 55, "Hindi", "Bollywood"],
  ["Pehle Bhi Main", "Vishal Mishra", "Romantic", 40, "Hindi", "Bollywood"],
  ["Gerua", "Arijit Singh", "Romantic", 48, "Hindi", "Bollywood"],
  ["Tum Se Hi", "Mohit Chauhan", "Romantic", 42, "Hindi", "Bollywood"],
  ["Tujh Mein Rab Dikhta Hai", "Roop Kumar Rathod", "Romantic", 30, "Hindi", "Bollywood"],
  ["Pee Loon", "Mohit Chauhan", "Romantic", 45, "Hindi", "Bollywood"],
  ["Badtameez Dil", "Benny Dayal", "Party", 90, "Hindi", "Bollywood"],
  ["London Thumakda", "Labh Janjua", "Party", 88, "Hindi", "Bollywood"],
  ["Kala Chashma", "Badshah", "Party", 92, "Hindi", "Bollywood"],
  ["Nashe Si Chadh Gayi", "Arijit Singh", "Party", 78, "Hindi", "Bollywood"],
  ["Gallan Goodiyaan", "Shankar Mahadevan", "Party", 85, "Hindi", "Bollywood"],
  ["Jhoome Jo Pathaan", "Arijit Singh", "Party", 88, "Hindi", "Bollywood"],
  ["What Jhumka", "Arijit Singh", "Party", 82, "Hindi", "Bollywood"],
  ["Naatu Naatu", "Rahul Sipligunj", "Party", 96, "Telugu", "Tollywood"],
  ["Desi Girl", "Shankar Mahadevan", "Party", 86, "Hindi", "Bollywood"],
  ["Channa Mereya", "Arijit Singh", "Sad", 35, "Hindi", "Bollywood"],
  ["Agar Tum Saath Ho", "Alka Yagnik", "Sad", 25, "Hindi", "Bollywood"],
  ["Kabira", "Tochi Raina", "Sad", 38, "Hindi", "Bollywood"],
  ["Phir Le Aya Dil", "Arijit Singh", "Sad", 25, "Hindi", "Bollywood"],
  ["Ilahi", "Arijit Singh", "Happy", 72, "Hindi", "Bollywood"],
  ["Kasoor", "Prateek Kuhad", "Chill", 30, "Hindi", "Indie"],
  ["cold/mess", "Prateek Kuhad", "Chill", 25, "English", "Indie"],
  ["Baarishein", "Anuv Jain", "Chill", 28, "Hindi", "Indie"],
  ["Husn", "Anuv Jain", "Sad", 25, "Hindi", "Indie"],
  ["Iktara", "Kavita Seth", "Chill", 35, "Hindi", "Bollywood"],
  ["Tu Hai Kahan", "AUR", "Chill", 40, "Urdu", "Indie"],
  ["Brown Munde", "AP Dhillon", "Party", 76, "Punjabi", "Punjabi Pop"],
  ["Excuses", "AP Dhillon", "Chill", 58, "Punjabi", "Punjabi Pop"],
  ["Lover", "Diljit Dosanjh", "Happy", 70, "Punjabi", "Punjabi Pop"],
  ["Proper Patola", "Diljit Dosanjh", "Party", 85, "Punjabi", "Punjabi Pop"],
  ["Zinda", "Siddharth Mahadevan", "Motivational", 86, "Hindi", "Bollywood"],
  ["Kar Har Maidaan Fateh", "Sukhwinder Singh", "Motivational", 80, "Hindi", "Bollywood"],
  ["Lakshya", "Shankar Mahadevan", "Motivational", 82, "Hindi", "Bollywood"],
  ["Chak De India", "Sukhwinder Singh", "Motivational", 88, "Hindi", "Bollywood"],
  ["Dangal", "Daler Mehndi", "Motivational", 86, "Hindi", "Bollywood"],
  ["Lag Ja Gale", "Lata Mangeshkar", "Romantic", 20, "Hindi", "Retro Bollywood"],
  ["Pal Pal Dil Ke Paas", "Kishore Kumar", "Romantic", 30, "Hindi", "Retro Bollywood"],
  ["Yeh Shaam Mastani", "Kishore Kumar", "Romantic", 32, "Hindi", "Retro Bollywood"],
  ["Chura Liya Hai Tumne Jo Dil Ko", "Asha Bhosle", "Romantic", 36, "Hindi", "Retro Bollywood"],
  ["Mere Sapno Ki Rani", "Kishore Kumar", "Happy", 62, "Hindi", "Retro Bollywood"],
  ["Kun Faya Kun", "A.R. Rahman", "Devotional", 30, "Hindi", "Sufi"],
  ["Arziyan", "Javed Ali", "Devotional", 35, "Hindi", "Sufi"],
  ["Khwaja Mere Khwaja", "A.R. Rahman", "Devotional", 34, "Hindi", "Sufi"],
  ["Deva Shree Ganesha", "Ajay Gogavale", "Devotional", 86, "Hindi", "Bollywood"],
  ["Shape of You", "Ed Sheeran", "Happy", 75, "English", "International Pop"],
  ["Blinding Lights", "The Weeknd", "Party", 86, "English", "International Pop"],
  ["Perfect", "Ed Sheeran", "Romantic", 35, "English", "International Pop"],
  ["Levitating", "Dua Lipa", "Party", 80, "English", "International Pop"],
  ["Heat Waves", "Glass Animals", "Chill", 55, "English", "International Pop"],
  ["Calm Down", "Rema", "Happy", 66, "English", "International Pop"],
];

export const VIDEO_QUERIES = [
  ["Brown Munde", "AP Dhillon"],
  ["Excuses", "AP Dhillon"],
  ["Lover", "Diljit Dosanjh"],
  ["Kala Chashma", "Badshah"],
  ["Shape of You", "Ed Sheeran"],
  ["Blinding Lights", "The Weeknd"],
  ["Levitating", "Dua Lipa"],
  ["Heat Waves", "Glass Animals"],
  ["Calm Down", "Rema"],
];

// Live progress, shown in the app while songs are being fetched
export const catalogStatus = { state: "idle", loaded: 0, total: CATALOG.length, source: null, message: "" };

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const norm = (s) => String(s || "").toLowerCase().replace(/[^a-z0-9 ]/g, " ").replace(/\s+/g, " ").trim();
const bigArt = (url, size = "600x600bb") => (url ? url.replace(/\d+x\d+bb/, size) : "");
export const splitArtists = (name) =>
  String(name)
    .split(/\s*(?:,|&|\bfeat\.?|\bft\.?|\band\b)\s*/i)
    .map((s) => s.trim())
    .filter(Boolean);

const CACHE_FILE = new URL("../seed/catalog-cache.json", import.meta.url);
const CLIENT_DATA = new URL("../../client/src/data/", import.meta.url);

async function searchItunes(term, entity) {
  const params = new URLSearchParams({ term, country: "IN", entity, limit: "10", media: entity === "song" ? "music" : "musicVideo" });
  const res = await fetch(`https://itunes.apple.com/search?${params}`, { signal: AbortSignal.timeout(15000) });
  if (res.status === 403 || res.status === 429) {
    const err = new Error("iTunes rate limit reached");
    err.rate = true;
    throw err;
  }
  if (!res.ok) throw new Error(`iTunes returned ${res.status}`);
  const data = JSON.parse(await res.text());
  return data.results || [];
}

// Picks the result that really is our song (not a karaoke or cover version)
function pickResult(results, title, artistHint) {
  const t = norm(title).split(" ")[0];
  const a = norm(artistHint).split(" ")[0];
  const ok = results.filter((r) => r.previewUrl);
  const bad = /karaoke|instrumental|cover|lofi|lo-fi|slowed|reverb|remix/i;
  return (
    ok.find((r) => norm(r.trackName).includes(t) && norm(r.artistName).includes(a) && !bad.test(r.trackName)) ||
    ok.find((r) => norm(r.trackName).includes(t) && norm(r.artistName).includes(a)) ||
    ok.find((r) => norm(r.trackName).includes(t) && !bad.test(r.trackName)) ||
    null
  );
}

// Asks iTunes again after a pause if we hit the rate limit (about 20 requests a minute)
async function searchWithRetry(term, entity) {
  try {
    return await searchItunes(term, entity);
  } catch (err) {
    if (!err.rate) throw err;
    console.log("  iTunes asked us to slow down, waiting 60 seconds...");
    await sleep(60000);
    return searchItunes(term, entity);
  }
}

export async function fetchFromItunes(onTrack) {
  const tracks = [];
  catalogStatus.state = "loading";
  catalogStatus.loaded = 0;
  catalogStatus.total = CATALOG.length;
  catalogStatus.source = "itunes";
  for (let i = 0; i < CATALOG.length; i++) {
    const [title, artistHint, mood, energy, language, genre] = CATALOG[i];
    try {
      const r = pickResult(await searchWithRetry(`${title} ${artistHint}`, "song"), title, artistHint);
      if (r) {
        const track = {
          title: r.trackName.replace(/\s*\((From|feat)[^)]*\)/gi, "").trim(),
          artist: r.artistName,
          artists: splitArtists(r.artistName),
          album: (r.collectionName || "").replace(/\s*\(Original Motion Picture Soundtrack\)/i, "").trim(),
          genre,
          mood,
          language,
          energy,
          year: r.releaseDate ? new Date(r.releaseDate).getFullYear() : undefined,
          duration: Math.round((r.trackTimeMillis || 30000) / 1000),
          audio: r.previewUrl,
          cover: bigArt(r.artworkUrl100),
          appleUrl: r.trackViewUrl || "",
          source: "itunes",
          rank: i + 1,
        };
        tracks.push(track);
        if (onTrack) await onTrack(track);
        console.log(`  [${i + 1}/${CATALOG.length}] ${track.title} - ${track.artist}`);
      } else {
        console.log(`  [${i + 1}/${CATALOG.length}] not found: ${title}`);
      }
    } catch (err) {
      console.log(`  [${i + 1}/${CATALOG.length}] skipped ${title}: ${err.message}`);
      if (i === 0 && !err.rate) break; // no internet at all, stop early
    }
    catalogStatus.loaded = i + 1;
    await sleep(3100);
  }

  const videos = [];
  if (tracks.length) {
    for (const [title, artistHint] of VIDEO_QUERIES) {
      try {
        const r = pickResult(await searchWithRetry(`${title} ${artistHint}`, "musicVideo"), title, artistHint);
        if (r) {
          videos.push({
            title: r.trackName,
            artist: r.artistName,
            description: `Official music video preview from ${r.collectionName || r.artistName}.`,
            trackTitle: title,
            src: r.previewUrl,
            poster: bigArt(r.artworkUrl100, "800x450bb"),
            duration: 30,
            appleUrl: r.trackViewUrl || "",
            source: "itunes",
          });
          console.log(`  video: ${r.trackName} - ${r.artistName}`);
        }
      } catch (err) {
        console.log(`  video skipped ${title}: ${err.message}`);
      }
      await sleep(3100);
    }
  }
  return { tracks, videos };
}

// The original songs generated for this project, used when there is no internet
export function localCatalog() {
  const moodMap = { Calm: "Chill", Focus: "Chill", Melancholy: "Sad", Energetic: "Motivational", Happy: "Happy" };
  const raw = JSON.parse(readFileSync(new URL("../seed/tracks.json", import.meta.url), "utf-8"));
  const vids = JSON.parse(readFileSync(new URL("../seed/videos.json", import.meta.url), "utf-8"));
  const tracks = raw.map((t, i) => ({
    title: t.title,
    artist: t.artist,
    artists: [t.artist],
    album: t.album,
    genre: t.genre,
    mood: moodMap[t.mood] || t.mood,
    language: "Instrumental",
    energy: t.energy,
    year: t.year,
    duration: t.duration,
    audio: t.audio,
    cover: t.cover,
    appleUrl: "",
    source: "local",
    rank: 100 + i,
  }));
  return { tracks, videos: vids.map((v) => ({ ...v, source: "local", appleUrl: "" })) };
}

export function readCache() {
  if (!existsSync(CACHE_FILE)) return null;
  try {
    const data = JSON.parse(readFileSync(CACHE_FILE, "utf-8"));
    // only trust a cache that really came from iTunes
    return data.tracks?.filter((t) => t.source === "itunes").length >= 10 ? data : null;
  } catch {
    return null;
  }
}

// Saves the catalogue so the next seed is instant, and copies it to the React app for offline demo mode
export function saveCatalog(data) {
  writeFileSync(CACHE_FILE, JSON.stringify(data, null, 2));
  if (existsSync(CLIENT_DATA)) {
    const withIds = (list, prefix) => list.map((x, i) => ({ _id: `${prefix}${i + 1}`, playCount: 0, lastPlayed: null, ...x }));
    writeFileSync(new URL("catalog.json", CLIENT_DATA), JSON.stringify(withIds(data.tracks, "local-t"), null, 2));
    writeFileSync(new URL("videos.json", CLIENT_DATA), JSON.stringify(withIds(data.videos, "local-v"), null, 2));
    console.log("  Copied the catalogue to client/src/data for demo mode");
  }
}
