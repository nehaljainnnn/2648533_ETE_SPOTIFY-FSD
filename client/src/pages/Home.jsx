import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api/api.js";
import { useAuth } from "../context/AuthContext.jsx";
import { usePlayer } from "../context/PlayerContext.jsx";
import { greeting, mediaUrl, browseLink } from "../utils/format.js";
import { TEMPLATES } from "../utils/ruleEngine.js";
import HeroCarousel from "../components/HeroCarousel.jsx";
import Shelf from "../components/Shelf.jsx";
import TrackCard from "../components/TrackCard.jsx";
import TrackRow from "../components/TrackRow.jsx";
import PlaylistCard from "../components/PlaylistCard.jsx";
import ArtistCard from "../components/ArtistCard.jsx";
import MoodTile from "../components/MoodTile.jsx";
import TemplateCard from "../components/TemplateCard.jsx";
import ChartRow from "../components/ChartRow.jsx";
import VideoCard from "../components/VideoCard.jsx";
import Loader from "../components/Loader.jsx";
import CoverArt from "../components/CoverArt.jsx";
import { PlayIcon, HeartIcon } from "../components/Icons.jsx";

export default function Home() {
  const { user } = useAuth();
  const { playTrack, playList } = usePlayer();
  const [data, setData] = useState(null);
  const [mine, setMine] = useState({ playlists: [], recent: [], fresh: [] });
  const [error, setError] = useState("");

  // Public data for everyone
  useEffect(() => {
    let active = true;
    Promise.all([
      api.getTracks({ limit: 60, sort: "trending" }),
      api.getTrending(10),
      api.getMeta(),
      api.getVideos(),
    ])
      .then(([all, trending, meta, videos]) => active && setData({ all: all.tracks, trending, meta, videos }))
      .catch((err) => active && setError(err.message));
    return () => {
      active = false; // ignore late results if the user leaves the page
    };
  }, []);

  // Personal shelves for logged in users
  useEffect(() => {
    if (!user) return setMine({ playlists: [], recent: [], fresh: [] });
    Promise.all([
      api.getPlaylists().catch(() => []),
      api.getHistory(12).catch(() => []),
      api.previewPlaylist({ rules: [{ field: "notPlayedDays", op: "atLeast", value: 7 }], matchType: "all", limit: 6, sortBy: "shuffle" }).catch(() => ({ items: [] })),
    ]).then(([playlists, recent, fresh]) => setMine({ playlists, recent, fresh: fresh.items }));
  }, [user]);

  if (error) return <p className="mt-6 rounded-md bg-red-500/10 p-4 text-red-300">Could not load the home page: {error}</p>;
  if (!data) return <div className="space-y-6 pt-2"><div className="h-72 animate-pulse rounded-2xl bg-panel" /><Loader cards rows={5} /></div>;

  const { all, trending, meta, videos } = data;
  const top = trending[0];
  const by = (fn) => all.filter(fn);
  const retro = by((t) => t.year && t.year < 1995);
  const punjabi = by((t) => t.language === "Punjabi");
  const romantic = by((t) => t.mood === "Romantic");
  const party = by((t) => t.mood === "Party");

  const slides = [
    {
      kicker: "New in SmartMix",
      title: "Playlists that build themselves.",
      text: "Pick moods, languages, artists and an energy range. SmartMix finds the songs, keeps the list fresh and tells you why each one is there.",
      image: romantic[0]?.cover,
      tint: "from-black/85 via-emerald-950/60 to-transparent",
      actions: [{ label: user ? "Create a SmartMix" : "Sign up free", to: user ? "/smartmix/new" : "/register", primary: true }, { label: "See how it works", to: "/smartmix/new?template=romantic" }],
    },
    top && {
      kicker: "Trending now",
      title: top.title,
      text: `${top.artist} · ${top.album || top.genre} · ${top.year || ""}`,
      image: top.cover,
      tint: "from-black/85 via-black/40 to-transparent",
      actions: [{ label: "Play now", onClick: () => playTrack(top, trending, "Trending now"), primary: true }, { label: "Go to artist", to: `/artist/${encodeURIComponent(top.artists?.[0] || top.artist)}` }],
    },
    party.length && {
      kicker: "Party starter",
      title: "Bollywood Party",
      text: `${party.length} dance floor hits, from Badtameez Dil to Naatu Naatu.`,
      image: party[0]?.cover,
      tint: "from-black/85 via-fuchsia-950/50 to-transparent",
      actions: [{ label: "Shuffle party songs", onClick: () => playList(party, "Party songs", true), primary: true }, { label: "Open mood", to: browseLink("mood", "Party") }],
    },
    retro.length && {
      kicker: "Golden era",
      title: "Retro Classics",
      text: "Lata Mangeshkar, Kishore Kumar and Asha Bhosle. Songs your parents still hum.",
      image: retro[0]?.cover,
      tint: "from-black/85 via-amber-950/50 to-transparent",
      actions: [{ label: "Play classics", onClick: () => playList(retro, "Retro Classics"), primary: true }],
    },
  ].filter(Boolean);

  const quick = user
    ? [{ kind: "liked" }, ...mine.playlists.slice(0, 3).map((p) => ({ kind: "mix", p })), ...trending.slice(0, 2).map((t) => ({ kind: "track", t }))]
    : trending.slice(0, 6).map((t) => ({ kind: "track", t }));

  return (
    <div className="space-y-12 pt-2">
      <HeroCarousel slides={slides} />

      {/* Quick picks */}
      <section>
        <h2 className="mb-4 text-2xl font-bold">{greeting()}{user ? `, ${user.name.split(" ")[0]}` : ""}</h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {quick.map((q, i) => {
            const base = "group flex items-center gap-3 overflow-hidden rounded-md bg-white/10 pr-3 text-left transition hover:scale-[1.02] hover:bg-white/20";
            const playBtn = <span className="ml-auto grid h-10 w-10 shrink-0 place-items-center rounded-full bg-brand text-black opacity-0 shadow-lg transition group-hover:opacity-100"><PlayIcon size={16} /></span>;
            if (q.kind === "liked")
              return (
                <Link key="liked" to="/liked" className={base}>
                  <span className="grid h-16 w-16 place-items-center bg-linear-to-br from-indigo-700 to-emerald-300"><HeartIcon filled /></span>
                  <span className="font-bold">Liked Songs</span>{playBtn}
                </Link>
              );
            if (q.kind === "mix")
              return (
                <Link key={q.p._id} to={`/playlist/${q.p._id}`} className={base}>
                  <CoverArt covers={q.p.covers} coverStyle={q.p.coverStyle} name="" className="h-16 w-16 shrink-0" rounded="rounded-none" />
                  <span className="truncate font-bold">{q.p.name}</span>{playBtn}
                </Link>
              );
            return (
              <button key={q.t._id + i} onClick={() => playTrack(q.t, trending, "Quick picks")} className={base}>
                <img src={mediaUrl(q.t.cover)} alt="" className="h-16 w-16 object-cover" />
                <span className="truncate font-bold">{q.t.title}</span>{playBtn}
              </button>
            );
          })}
        </div>
      </section>

      <Shelf title="Trending now" subtitle="The most played songs on SmartMix" linkTo="/search?sort=popular">
        {trending.map((t, i) => <TrackCard key={t._id} track={t} list={trending} rank={i + 1} source="Trending now" />)}
      </Shelf>

      <section>
        <div className="mb-3 flex items-end justify-between">
          <h2 className="text-2xl font-bold">Browse by mood</h2>
          <Link to="/search" className="text-sm font-bold text-muted hover:text-white hover:underline">All categories</Link>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-7">
          {meta.moods.map((m) => <MoodTile key={m.name} type="mood" item={m} />)}
        </div>
      </section>

      {user ? (
        mine.playlists.length > 0 && (
          <Shelf title="Your SmartMixes" linkTo="/library">
            {mine.playlists.map((p) => <PlaylistCard key={p._id} playlist={p} />)}
          </Shelf>
        )
      ) : (
        <section className="flex flex-col items-start justify-between gap-4 rounded-2xl bg-linear-to-r from-emerald-700 to-emerald-950 p-6 md:flex-row md:items-center md:p-8">
          <div>
            <h2 className="text-2xl font-extrabold">Save your own SmartMixes</h2>
            <p className="text-white/80">Free account. Like songs, build rule based playlists and see your listening stats.</p>
          </div>
          <Link to="/register" className="rounded-full bg-white px-6 py-3 font-bold text-black transition hover:scale-105">Create account</Link>
        </section>
      )}

      <Shelf title="Made for you" subtitle="Ready made SmartMixes. Open one, adjust it and save.">
        {TEMPLATES.map((t) => <TemplateCard key={t.id} template={t} />)}
      </Shelf>

      <section className="grid gap-8 lg:grid-cols-2">
        <div>
          <h2 className="mb-3 text-2xl font-bold">Top 10 this week</h2>
          <ol className="space-y-1">
            {trending.slice(0, 10).map((t, i) => <ChartRow key={t._id} track={t} rank={i + 1} list={trending} />)}
          </ol>
        </div>
        <div>
          <h2 className="mb-3 text-2xl font-bold">{user ? "Fresh finds for you" : "Romantic picks"}</h2>
          <p className="-mt-2 mb-3 text-sm text-muted">{user ? "Songs you have not played this week. Tap Why? to see the reason." : "Soft love songs, picked by mood."}</p>
          <ul className="space-y-1">
            {(user && mine.fresh.length ? mine.fresh : romantic.slice(0, 6).map((t) => ({ track: t }))).map(({ track, reasons, score }, i, arr) => (
              <TrackRow key={track._id} track={track} index={i} list={arr.map((x) => x.track)} reasons={reasons} score={score} source="Fresh finds" compact />
            ))}
          </ul>
        </div>
      </section>

      {user && mine.recent.length > 0 && (
        <Shelf title="Recently played">
          {mine.recent.map((t) => <TrackCard key={t._id} track={t} list={mine.recent} source="Recently played" />)}
        </Shelf>
      )}

      <Shelf title="Popular artists" subtitle="Tap an artist to see all their songs">
        {meta.artists.slice(0, 16).map((a) => <ArtistCard key={a.name} artist={a} />)}
      </Shelf>

      {party.length > 0 && (
        <Shelf title="Party all night" linkTo={browseLink("mood", "Party")}>
          {party.map((t) => <TrackCard key={t._id} track={t} list={party} source="Party all night" />)}
        </Shelf>
      )}

      {videos.length > 0 && (
        <Shelf title="Music videos" linkTo="/videos" linkText="All videos" itemWidth="w-72">
          {videos.map((v) => (
            <VideoCard key={v._id} video={v} to={`/videos?v=${v._id}`} />
          ))}
        </Shelf>
      )}

      {punjabi.length > 0 && (
        <Shelf title="Punjabi heat" linkTo={browseLink("language", "Punjabi")}>
          {punjabi.map((t) => <TrackCard key={t._id} track={t} list={punjabi} source="Punjabi heat" />)}
        </Shelf>
      )}

      {retro.length > 0 && (
        <Shelf title="Retro classics" linkTo={browseLink("genre", "Retro Bollywood")}>
          {retro.map((t) => <TrackCard key={t._id} track={t} list={retro} source="Retro classics" />)}
        </Shelf>
      )}

      <section>
        <h2 className="mb-3 text-2xl font-bold">Browse by language</h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {meta.languages.map((l) => <MoodTile key={l.name} type="language" item={l} />)}
        </div>
      </section>
    </div>
  );
}
