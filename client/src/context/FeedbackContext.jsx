import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../api/api.js";
import { useToast } from "./ToastContext.jsx";
import { useAuth } from "./AuthContext.jsx";

const FeedbackContext = createContext(null);

const MESSAGES = {
  like: "Added to your Liked Songs",
  dislike: "Got it. SmartMix will skip this song from now on",
  hide: "Hidden. This song will never appear in your SmartMixes",
};

// Likes, dislikes and hidden songs of the logged in user, shared by every page
export function FeedbackProvider({ children }) {
  const [feedback, setFeedback] = useState({}); // { trackId: "like" | "dislike" | "hide" }
  const { user } = useAuth();
  const showToast = useToast();
  const navigate = useNavigate();

  // Reload whenever a different user logs in
  useEffect(() => {
    if (!user) {
      setFeedback({});
      return;
    }
    api
      .getFeedback()
      .then((list) => setFeedback(Object.fromEntries(list.map((f) => [String(f.trackId), f.type]))))
      .catch(() => {});
  }, [user]);

  // Clicking the same button again removes the feedback
  const giveFeedback = useCallback(
    async (trackId, type) => {
      if (!user) {
        showToast("Log in to like or dislike songs", "info");
        navigate("/login");
        return null;
      }
      const current = feedback[trackId];
      const next = current === type ? null : type;
      setFeedback((f) => {
        const copy = { ...f };
        if (next) copy[trackId] = next;
        else delete copy[trackId];
        return copy;
      });
      try {
        if (next) await api.setFeedback(trackId, next);
        else await api.removeFeedback(trackId);
        showToast(next ? MESSAGES[next] : "Feedback removed", next ? "success" : "info");
        return next;
      } catch (err) {
        setFeedback((f) => {
          const copy = { ...f };
          if (current) copy[trackId] = current;
          else delete copy[trackId];
          return copy;
        });
        showToast(err.message, "error");
        return current;
      }
    },
    [feedback, user, showToast, navigate]
  );

  return <FeedbackContext.Provider value={{ feedback, giveFeedback }}>{children}</FeedbackContext.Provider>;
}

export const useFeedback = () => useContext(FeedbackContext);
