import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { api } from "../api/api.js";
import { usePlayer } from "../context/PlayerContext.jsx";
import { mediaUrl } from "../utils/format.js";
import VideoCard from "../components/VideoCard.jsx";
import Loader from "../components/Loader.jsx";
import { ExternalIcon } from "../components/Icons.jsx";

export default function Videos() {
  const [videos, setVideos] = useState([]);
  const [selected, setSelected] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [params, setParams] = useSearchParams();
  const videoRef = useRef(null);
  const { pause } = usePlayer();

  useEffect(() => {
    api.getVideos()
      .then((v) => {
        setVideos(v);
        setSelected(v.find((x) => x._id === params.get("v")) || v[0] || null);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Choosing a video loads it in the big player, starts it and scrolls to it (direct DOM control through a ref)
  const choose = (video) => {
    setSelected(video);
    setParams({ v: video._id }, { replace: true });
    setTimeout(() => {
      videoRef.current?.play().catch(() => {});
      videoRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    }, 50);
  };

  return (
    <div className="space-y-8 pt-2">
      <h1 className="text-3xl font-extrabold">Music Videos</h1>
      {error && <p className="rounded-md bg-red-500/10 p-3 text-red-300">{error}</p>}
      {loading && <Loader cards rows={4} />}

      {selected && (
        <section className="grid gap-6 lg:grid-cols-[2fr_1fr]" aria-label="Now watching">
          <video ref={videoRef} key={selected._id} controls poster={mediaUrl(selected.poster)} onPlay={pause} className="aspect-video w-full rounded-xl bg-black shadow-2xl">
            <source src={mediaUrl(selected.src)} />
            Your browser does not support HTML5 video.
          </video>
          <div>
            <p className="text-sm font-bold tracking-widest text-brand uppercase">Now watching</p>
            <h2 className="mt-1 text-3xl font-extrabold">{selected.title}</h2>
            <p className="text-lg text-muted">{selected.artist}</p>
            <p className="mt-4">{selected.description}</p>
            <p className="mt-4 text-sm text-muted">This is a short preview. Music in the app pauses while a video plays.</p>
            {selected.appleUrl && (
              <a href={selected.appleUrl} target="_blank" rel="noreferrer" className="mt-4 inline-flex items-center gap-2 rounded-full border border-white/20 px-4 py-2 text-sm font-bold transition hover:scale-105 hover:border-white">
                <ExternalIcon size={16} /> Watch the full video on Apple Music
              </a>
            )}
          </div>
        </section>
      )}

      <section aria-labelledby="all-videos">
        <h2 id="all-videos" className="mb-4 text-2xl font-bold">All videos</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {videos.map((v) => <VideoCard key={v._id} video={v} active={selected?._id === v._id} onSelect={choose} />)}
        </div>
      </section>
    </div>
  );
}
