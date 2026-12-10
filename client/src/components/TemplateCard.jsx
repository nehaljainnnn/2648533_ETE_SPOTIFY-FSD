import { Link } from "react-router-dom";
import { COVER_STYLES } from "../utils/theme.js";
import { SparkIcon } from "./Icons.jsx";

// "Made for you" card: opens the builder with a ready made SmartMix filled in
export default function TemplateCard({ template }) {
  return (
    <Link to={`/smartmix/new?template=${template.id}`} className="lift group block rounded-lg bg-panel p-3 hover:bg-card">
      <div className={`relative mb-3 flex aspect-square flex-col justify-between overflow-hidden rounded-md bg-linear-to-br p-4 shadow-lg ${COVER_STYLES[template.coverStyle]?.className || "from-emerald-500 to-zinc-900"}`}>
        <SparkIcon size={22} className="transition duration-500 group-hover:rotate-180" />
        <p className="text-2xl leading-tight font-extrabold drop-shadow">{template.name}</p>
      </div>
      <h3 className="truncate font-bold">{template.name}</h3>
      <p className="line-clamp-2 text-sm text-muted">{template.description}</p>
    </Link>
  );
}
