import React from "react";
import ReactDOM from "react-dom/client";
import { HashRouter } from "react-router-dom";
import App from "./App.jsx";
import { ToastProvider } from "./context/ToastContext.jsx";
import { AuthProvider } from "./context/AuthContext.jsx";
import { FeedbackProvider } from "./context/FeedbackContext.jsx";
import { PlayerProvider } from "./context/PlayerContext.jsx";
import "./index.css";

// HashRouter works on GitHub Pages without extra server setup.
// Providers: toasts -> logged in user -> likes/dislikes -> music player
ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <HashRouter>
      <ToastProvider>
        <AuthProvider>
          <FeedbackProvider>
            <PlayerProvider>
              <App />
            </PlayerProvider>
          </FeedbackProvider>
        </AuthProvider>
      </ToastProvider>
    </HashRouter>
  </React.StrictMode>
);
