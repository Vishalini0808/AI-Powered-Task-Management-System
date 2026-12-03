import { useEffect, useState } from "react";
import { getMe } from "../services/authApi";
import AuthContext from "./authContext";

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(() => Boolean(localStorage.getItem("taskflow_token")));

  useEffect(() => {
    const token = localStorage.getItem("taskflow_token");
    if (!token) return;
    getMe()
      .then(({ data }) => setUser(data.user))
      .catch(() => localStorage.removeItem("taskflow_token"))
      .finally(() => setLoading(false));
  }, []);

  const saveSession = (payload) => {
    localStorage.setItem("taskflow_token", payload.token);
    setUser(payload.user);
  };

  const logout = () => {
    localStorage.removeItem("taskflow_token");
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, saveSession, logout }}>
      {children}
    </AuthContext.Provider>
  );
}
