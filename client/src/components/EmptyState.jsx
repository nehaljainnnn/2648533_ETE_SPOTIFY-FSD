import { Link } from "react-router-dom";

export default function EmptyState({ title, text, actionLabel, actionTo }) {
  return (
    <div className="rounded-lg bg-panel px-6 py-10 text-center">
      <h3 className="mb-2 text-xl font-bold">{title}</h3>
      <p className="mx-auto mb-5 max-w-md text-muted">{text}</p>
      {actionTo && (
        <Link to={actionTo} className="inline-block rounded-full bg-brand px-6 py-3 font-bold text-black hover:scale-105 hover:bg-brand-light">
          {actionLabel}
        </Link>
      )}
    </div>
  );
}
