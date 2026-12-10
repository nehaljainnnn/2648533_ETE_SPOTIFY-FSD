import { useRef } from "react";
import { Link } from "react-router-dom";
import { BackIcon, ForwardIcon } from "./Icons.jsx";

// Horizontal row of cards with arrow buttons that appear on hover
export default function Shelf({ title, subtitle, linkTo, linkText = "Show all", children, itemWidth = "w-44" }) {
  const rowRef = useRef(null);
  const scroll = (dir) => rowRef.current?.scrollBy({ left: dir * rowRef.current.clientWidth * 0.8, behavior: "smooth" });

  return (
    <section className="group/shelf relative">
      <div className="mb-3 flex items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold">{title}</h2>
          {subtitle && <p className="text-sm text-muted">{subtitle}</p>}
        </div>
        {linkTo && (
          <Link to={linkTo} className="shrink-0 text-sm font-bold text-muted hover:text-white hover:underline">
            {linkText}
          </Link>
        )}
      </div>
      <div className="relative">
        <button onClick={() => scroll(-1)} className="absolute top-1/3 -left-3 z-20 hidden h-10 w-10 place-items-center rounded-full bg-black/80 opacity-0 shadow-lg transition group-hover/shelf:opacity-100 hover:scale-110 md:grid" aria-label={`Scroll ${title} left`}>
          <BackIcon />
        </button>
        <div ref={rowRef} className="no-scrollbar -mx-1 flex snap-x gap-2 overflow-x-auto px-1 pb-2">
          {[].concat(children).filter(Boolean).map((child, i) => (
            <div key={child.key ?? i} className={`${itemWidth} shrink-0 snap-start`}>
              {child}
            </div>
          ))}
        </div>
        <button onClick={() => scroll(1)} className="absolute top-1/3 -right-3 z-20 hidden h-10 w-10 place-items-center rounded-full bg-black/80 opacity-0 shadow-lg transition group-hover/shelf:opacity-100 hover:scale-110 md:grid" aria-label={`Scroll ${title} right`}>
          <ForwardIcon />
        </button>
      </div>
    </section>
  );
}
