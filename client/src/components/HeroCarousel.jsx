import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { mediaUrl } from "../utils/format.js";
import { BackIcon, ForwardIcon } from "./Icons.jsx";

// Large banner on the Home page that changes every 6 seconds (pauses while the mouse is over it)
export default function HeroCarousel({ slides }) {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused || slides.length < 2) return;
    const t = setInterval(() => setI((x) => (x + 1) % slides.length), 6000);
    return () => clearInterval(t);
  }, [paused, slides.length]);

  if (!slides.length) return null;
  const s = slides[i % slides.length];
  const go = (d) => setI((x) => (x + d + slides.length) % slides.length);

  return (
    <section
      className="group relative h-72 overflow-hidden rounded-2xl md:h-80"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      aria-roledescription="carousel"
      aria-label="Featured"
    >
      {s.image && <img key={s.image} src={mediaUrl(s.image)} alt="" className="fade-up absolute inset-0 h-full w-full scale-110 object-cover blur-2xl brightness-50" />}
      <div className={`absolute inset-0 bg-linear-to-r ${s.tint || "from-black/80 to-transparent"}`} />
      <div key={i} className="fade-up relative flex h-full items-center gap-8 p-6 md:p-10">
        {s.image && <img src={mediaUrl(s.image)} alt="" className="hidden h-52 w-52 rounded-xl object-cover shadow-2xl transition duration-500 group-hover:scale-105 group-hover:rotate-2 sm:block" />}
        <div className="max-w-xl">
          <p className="mb-2 text-xs font-extrabold tracking-[0.2em] text-brand uppercase">{s.kicker}</p>
          <h1 className="mb-2 text-3xl leading-tight font-extrabold md:text-5xl">{s.title}</h1>
          <p className="mb-5 text-sm text-white/80 md:text-base">{s.text}</p>
          <div className="flex flex-wrap gap-3">
            {s.actions.map((a) =>
              a.to ? (
                <Link key={a.label} to={a.to} className={`rounded-full px-6 py-3 text-sm font-bold transition hover:scale-105 ${a.primary ? "bg-brand text-black hover:bg-brand-light" : "border border-white/50 hover:border-white"}`}>
                  {a.label}
                </Link>
              ) : (
                <button key={a.label} onClick={a.onClick} className={`rounded-full px-6 py-3 text-sm font-bold transition hover:scale-105 ${a.primary ? "bg-brand text-black hover:bg-brand-light" : "border border-white/50 hover:border-white"}`}>
                  {a.label}
                </button>
              )
            )}
          </div>
        </div>
      </div>
      <button onClick={() => go(-1)} className="absolute top-1/2 left-3 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-full bg-black/60 opacity-0 transition group-hover:opacity-100 hover:scale-110" aria-label="Previous slide"><BackIcon /></button>
      <button onClick={() => go(1)} className="absolute top-1/2 right-3 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-full bg-black/60 opacity-0 transition group-hover:opacity-100 hover:scale-110" aria-label="Next slide"><ForwardIcon /></button>
      <div className="absolute right-6 bottom-4 flex gap-2">
        {slides.map((_, k) => (
          <button key={k} onClick={() => setI(k)} aria-label={`Slide ${k + 1}`} className={`h-2 rounded-full transition-all ${k === i % slides.length ? "w-6 bg-brand" : "w-2 bg-white/40 hover:bg-white"}`} />
        ))}
      </div>
    </section>
  );
}
