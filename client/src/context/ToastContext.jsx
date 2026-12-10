import { createContext, useCallback, useContext, useState } from "react";

const ToastContext = createContext(null);

// Shows short success / error messages in the corner of the screen
export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const showToast = useCallback((message, type = "success") => {
    const id = Date.now() + Math.random();
    setToasts((list) => [...list, { id, message, type }]);
    setTimeout(() => setToasts((list) => list.filter((t) => t.id !== id)), 3200);
  }, []);

  return (
    <ToastContext.Provider value={showToast}>
      {children}
      <div className="fixed top-4 right-4 z-50 flex flex-col gap-2 w-[min(90vw,360px)]" role="status" aria-live="polite">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`toast-in rounded-md px-4 py-3 text-sm font-semibold shadow-lg ${
              t.type === "error" ? "bg-red-600 text-white" : t.type === "info" ? "bg-white text-black" : "bg-brand text-black"
            }`}
          >
            {t.message}
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export const useToast = () => useContext(ToastContext);
