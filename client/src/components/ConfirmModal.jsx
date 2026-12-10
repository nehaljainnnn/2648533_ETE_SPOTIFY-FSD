import { useEffect, useRef } from "react";

// Simple "Are you sure?" dialog
export default function ConfirmModal({ open, title, message, confirmText = "Delete", onConfirm, onCancel, busy }) {
  const cancelRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    cancelRef.current?.focus(); // move keyboard focus into the dialog
    const onKey = (e) => e.key === "Escape" && onCancel();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onCancel]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-40 grid place-items-center bg-black/70 p-4" onClick={onCancel}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="confirm-title"
        className="w-full max-w-sm rounded-lg bg-[#282828] p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 id="confirm-title" className="mb-2 text-xl font-bold">{title}</h2>
        <p className="mb-6 text-muted">{message}</p>
        <div className="flex justify-end gap-3">
          <button ref={cancelRef} onClick={onCancel} className="rounded-full px-4 py-2 font-bold hover:scale-105">Cancel</button>
          <button onClick={onConfirm} disabled={busy} className="rounded-full bg-red-500 px-5 py-2 font-bold text-white hover:bg-red-400 disabled:opacity-50">
            {busy ? "Deleting..." : confirmText}
          </button>
        </div>
      </div>
    </div>
  );
}
