import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { api } from "../api/api.js";
import { mediaUrl } from "../utils/format.js";
import { useToast } from "./ToastContext.jsx";

const PlayerContext = createContext(null);

// Global music player. One <audio> element is shared by the whole app.
export function PlayerProvider({ children }) {
  const audioRef = useRef(null);
  const showToast = useToast();
  const [queue, setQueue] = useState([]);
  const [index, setIndex] = useState(-1);
  const [source, setSource] = useState(""); // e.g. "SmartMix: Gym Motivation"
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(0.8);
  const [shuffle, setShuffle] = useState(false);
  const [repeat, setRepeat] = useState("off"); // off | all | one
  const [playKey, setPlayKey] = useState(0); // changes every time a song is started, even the same one

  const current = index >= 0 ? queue[index] : null;

  // Start a song. The list it came from becomes the queue so next / previous work.
  const playTrack = useCallback((track, list, from = "") => {
    const newQueue = list && list.length ? list : [track];
    setQueue(newQueue);
    setIndex(Math.max(0, newQueue.findIndex((t) => t._id === track._id)));
    setSource(from);
    setPlayKey((k) => k + 1);
  }, []);

  const playList = useCallback((list, from = "", random = false) => {
    if (!list.length) return;
    const start = random ? list[Math.floor(Math.random() * list.length)] : list[0];
    setShuffle(random);
    playTrack(start, list, from);
  }, [playTrack]);

  const jumpTo = useCallback((i) => {
    setIndex(i);
    setPlayKey((k) => k + 1);
  }, []);

  const togglePlay = useCallback(() => {
    const audio = audioRef.current;
    if (!audio || !current) return;
    if (audio.paused) audio.play().catch(() => {});
    else audio.pause();
  }, [current]);

  const pause = useCallback(() => audioRef.current?.pause(), []);

  const next = useCallback(
    (auto = false) => {
      if (!queue.length) return;
      if (auto && repeat === "one") {
        audioRef.current.currentTime = 0;
        audioRef.current.play().catch(() => {});
        return;
      }
      let n;
      if (shuffle && queue.length > 1) {
        do n = Math.floor(Math.random() * queue.length);
        while (n === index);
      } else n = index + 1;
      if (n >= queue.length) {
        if (repeat === "all") n = 0;
        else return;
      }
      setIndex(n);
      setPlayKey((k) => k + 1);
    },
    [queue.length, index, shuffle, repeat]
  );

  const prev = useCallback(() => {
    const audio = audioRef.current;
    if (audio && audio.currentTime > 3) audio.currentTime = 0; // like Spotify: restart first
    else {
      setIndex((i) => (i > 0 ? i - 1 : 0));
      setPlayKey((k) => k + 1);
    }
  }, []);

  const seek = useCallback((time) => {
    if (audioRef.current) audioRef.current.currentTime = time;
  }, []);

  const cycleRepeat = () => setRepeat((r) => (r === "off" ? "all" : r === "all" ? "one" : "off"));

  // Load and play whenever a song is started
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !current) return;
    audio.src = mediaUrl(current.audio);
    setProgress(0);
    audio.play().catch(() => setIsPlaying(false));
    api.markPlayed(current._id).catch(() => {});
    document.title = `${current.title} · ${current.artist} | SmartMix`;
  }, [playKey]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (audioRef.current) audioRef.current.volume = volume;
  }, [volume]);

  // The "ended" handler needs the latest next(), so keep it in a ref
  const nextRef = useRef(next);
  nextRef.current = next;

  useEffect(() => {
    const audio = audioRef.current;
    const onTime = () => setProgress(audio.currentTime);
    const onMeta = () => setDuration(audio.duration);
    const onPlay = () => setIsPlaying(true);
    const onPause = () => setIsPlaying(false);
    const onEnded = () => nextRef.current(true);
    const onError = () => {
      if (audio.src) showToast("This song preview could not be loaded. Check your internet connection.", "error");
    };
    audio.addEventListener("timeupdate", onTime);
    audio.addEventListener("loadedmetadata", onMeta);
    audio.addEventListener("play", onPlay);
    audio.addEventListener("pause", onPause);
    audio.addEventListener("ended", onEnded);
    audio.addEventListener("error", onError);
    return () => {
      audio.removeEventListener("timeupdate", onTime);
      audio.removeEventListener("loadedmetadata", onMeta);
      audio.removeEventListener("play", onPlay);
      audio.removeEventListener("pause", onPause);
      audio.removeEventListener("ended", onEnded);
      audio.removeEventListener("error", onError);
    };
  }, [showToast]);

  const value = {
    current, queue, index, source, isPlaying, progress, duration, volume, shuffle, repeat,
    playTrack, playList, jumpTo, togglePlay, pause, next, prev, seek, setVolume, setShuffle, cycleRepeat,
  };

  return (
    <PlayerContext.Provider value={value}>
      {children}
      <audio ref={audioRef} preload="metadata" />
    </PlayerContext.Provider>
  );
}

export const usePlayer = () => useContext(PlayerContext);
