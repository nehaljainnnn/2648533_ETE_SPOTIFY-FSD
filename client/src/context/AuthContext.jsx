import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { api, getToken, setToken, onAuthExpired } from "../api/api.js";
import { useToast } from "./ToastContext.jsx";

const AuthContext = createContext(null);

// Keeps the logged in user and the JWT in one place for the whole app
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false); // false until we know whether a saved login is still valid
  const showToast = useToast();

  // On first load, check the saved token with GET /api/auth/me
  useEffect(() => {
    if (!getToken()) {
      setReady(true);
      return;
    }
    api
      .me()
      .then((data) => setUser(data.user))
      .catch(() => setToken(null))
      .finally(() => setReady(true));
  }, []);

  // The API layer tells us when the server rejects the token (expired or deleted account)
  useEffect(
    () =>
      onAuthExpired(() => {
        setUser(null);
        showToast("Your session ended. Please log in again.", "info");
      }),
    [showToast]
  );

  const login = useCallback(async (email, password) => {
    const data = await api.login({ email, password });
    setToken(data.token);
    setUser(data.user);
    return data.user;
  }, []);

  const register = useCallback(async (name, email, password) => {
    const data = await api.register({ name, email, password });
    setToken(data.token);
    setUser(data.user);
    return data.user;
  }, []);

  const logout = useCallback(() => {
    setToken(null);
    setUser(null);
    showToast("You are logged out", "info");
  }, [showToast]);

  const updateProfile = useCallback(async (body) => {
    const data = await api.updateMe(body);
    setUser(data.user);
    return data.user;
  }, []);

  const removeAccount = useCallback(async () => {
    await api.deleteMe();
    setToken(null);
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider value={{ user, ready, login, register, logout, updateProfile, removeAccount }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
