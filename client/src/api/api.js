// All communication with the Express API goes through this file.
// Axios sends and receives JSON and adds the login token to every request.
// If the server cannot be reached, the app switches to offline demo mode (localApi.js).
import axios from "axios";
import { local } from "./localApi.js";

const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";
const TOKEN_KEY = "smartmix_token";

export const getToken = () => {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
};
export const setToken = (token) => {
  try {
    if (token) localStorage.setItem(TOKEN_KEY, token);
    else localStorage.removeItem(TOKEN_KEY);
  } catch {
    /* storage blocked, ignore */
  }
};

const http = axios.create({ baseURL: BASE_URL, timeout: 10000, headers: { "Content-Type": "application/json" } });

// Request interceptor: send the JWT as "Authorization: Bearer <token>"
http.interceptors.request.use((config) => {
  const token = getToken();
  if (token && !token.startsWith("local:")) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

let demoMode = false;
const modeListeners = new Set();
const expiredListeners = new Set();

export const isDemoMode = () => demoMode;
export const onModeChange = (fn) => {
  modeListeners.add(fn);
  return () => modeListeners.delete(fn);
};
export const onAuthExpired = (fn) => {
  expiredListeners.add(fn);
  return () => expiredListeners.delete(fn);
};
const setDemoMode = (value) => {
  if (demoMode !== value) {
    demoMode = value;
    modeListeners.forEach((fn) => fn(value));
  }
};

const toError = (message, status, field) => Object.assign(new Error(message), { status, field });

// Tries the real server first. A network failure means demo mode; server errors are passed on with their message.
async function request(serverCall, localCall) {
  if (!demoMode) {
    try {
      const res = await serverCall();
      return res.data;
    } catch (err) {
      if (err.response) {
        const { status, data } = err.response;
        if (status === 401 && getToken()) {
          setToken(null);
          expiredListeners.forEach((fn) => fn());
        }
        throw toError(data?.message || `Request failed (${status})`, status, data?.field);
      }
      setDemoMode(true);
    }
  }
  return localCall();
}

export async function getHealth() {
  try {
    const res = await http.get("/health", { timeout: 4000 });
    setDemoMode(false);
    return res.data;
  } catch {
    setDemoMode(true);
    return null;
  }
}

export const api = {
  // auth
  register: (body) => request(() => http.post("/auth/register", body), () => local.register(body)),
  login: (body) => request(() => http.post("/auth/login", body), () => local.login(body)),
  me: () => request(() => http.get("/auth/me"), () => local.me()),
  updateMe: (body) => request(() => http.put("/auth/me", body), () => local.updateMe(body)),
  changePassword: (body) => request(() => http.put("/auth/password", body), () => local.changePassword(body)),
  deleteMe: () => request(() => http.delete("/auth/me"), () => local.deleteMe()),

  // songs
  getTracks: (params) => request(() => http.get("/tracks", { params }), () => local.getTracks(params)),
  getMeta: () => request(() => http.get("/tracks/meta"), () => local.getMeta()),
  getTrending: (limit = 10) => request(() => http.get("/tracks/trending", { params: { limit } }), () => local.getTrending(limit)),
  markPlayed: (id) => request(() => http.patch(`/tracks/${id}/play`), () => local.markPlayed(id)),
  getVideos: () => request(() => http.get("/videos"), () => local.getVideos()),

  // SmartMix
  previewPlaylist: (body) => request(() => http.post("/playlists/preview", body), () => local.previewPlaylist(body)),
  getPlaylists: (params) => request(() => http.get("/playlists", { params }), () => local.getPlaylists(params)),
  getPlaylist: (id) => request(() => http.get(`/playlists/${id}`), () => local.getPlaylist(id)),
  createPlaylist: (body) => request(() => http.post("/playlists", body), () => local.createPlaylist(body)),
  updatePlaylist: (id, body) => request(() => http.put(`/playlists/${id}`, body), () => local.updatePlaylist(id, body)),
  refreshPlaylist: (id) => request(() => http.post(`/playlists/${id}/refresh`), () => local.refreshPlaylist(id)),
  duplicatePlaylist: (id) => request(() => http.post(`/playlists/${id}/duplicate`), () => local.duplicatePlaylist(id)),
  deletePlaylist: (id) => request(() => http.delete(`/playlists/${id}`), () => local.deletePlaylist(id)),

  // likes, dislikes, hidden songs
  getFeedback: (params) => request(() => http.get("/feedback", { params }), () => local.getFeedback(params)),
  setFeedback: (trackId, type) => request(() => http.post("/feedback", { trackId, type }), () => local.setFeedback(trackId, type)),
  removeFeedback: (trackId) => request(() => http.delete(`/feedback/${trackId}`), () => local.removeFeedback(trackId)),

  // dashboard
  getStats: () => request(() => http.get("/stats"), () => local.getStats()),
  getHistory: (limit = 20) => request(() => http.get("/history", { params: { limit } }), () => local.getHistory(limit)),
};
