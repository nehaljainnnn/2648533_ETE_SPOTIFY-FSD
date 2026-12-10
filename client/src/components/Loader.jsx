// Grey placeholder rows shown while data is loading
export default function Loader({ rows = 4, cards = false }) {
  if (cards) {
    return (
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5" aria-label="Loading">
        {Array.from({ length: rows }).map((_, i) => (
          <div key={i} className="animate-pulse rounded-lg bg-panel p-3">
            <div className="mb-3 aspect-square rounded-md bg-white/10" />
            <div className="mb-2 h-4 w-3/4 rounded bg-white/10" />
            <div className="h-3 w-1/2 rounded bg-white/10" />
          </div>
        ))}
      </div>
    );
  }
  return (
    <div className="space-y-2" aria-label="Loading">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="flex animate-pulse items-center gap-3 p-2">
          <div className="h-10 w-10 rounded bg-white/10" />
          <div className="flex-1 space-y-2">
            <div className="h-3 w-1/2 rounded bg-white/10" />
            <div className="h-3 w-1/3 rounded bg-white/10" />
          </div>
        </div>
      ))}
    </div>
  );
}
