import { Link } from "react-router-dom";
import { artistLink, mediaUrl } from "../utils/format.js";

// Round artist card. The picture is the cover of the artist's most popular song in the catalogue.
export default function ArtistCard({ artist }) {
  return (
    <Link to={artistLink(artist.name)} className="lift group block rounded-lg p-3 text-center hover:bg-card">
      <div className="mx-auto mb-3 aspect-square w-full overflow-hidden rounded-full shadow-xl ring-2 ring-transparent transition group-hover:ring-brand">
        <img src={mediaUrl(artist.cover)} alt="" className="h-full w-full object-cover transition duration-300 group-hover:scale-110" loading="lazy" />
      </div>
      <h3 className="truncate font-bold">{artist.name}</h3>
      <p className="text-sm text-muted">{artist.count} {artist.count === 1 ? "song" : "songs"}</p>
    </Link>
  );
}
