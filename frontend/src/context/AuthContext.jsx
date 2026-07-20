import { createContext, useContext, useState, useCallback } from "react";
import api from "../api/axios";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const stored = localStorage.getItem("cv_user");
    return stored ? JSON.parse(stored) : null;
  });
  const [loading, setLoading] = useState(false);

  const persistSession = (token, userData) => {
    localStorage.setItem("cv_token", token);
    localStorage.setItem("cv_user", JSON.stringify(userData));
    setUser(userData);
  };

  const adminLogin = useCallback(async (email, password) => {
    setLoading(true);
    try {
      const { data } = await api.post("/auth/admin/login", { email, password });
      persistSession(data.token, data.user);
      return data.user;
    } finally {
      setLoading(false);
    }
  }, []);

  const studentLogin = useCallback(async (usn, password) => {
    setLoading(true);
    try {
      const { data } = await api.post("/auth/student/login", { usn, password });
      persistSession(data.token, data.user);
      return data.user;
    } finally {
      setLoading(false);
    }
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem("cv_token");
    localStorage.removeItem("cv_user");
    setUser(null);
  }, []);

  const updateUser = useCallback((patch) => {
    setUser((prev) => {
      const next = { ...prev, ...patch };
      localStorage.setItem("cv_user", JSON.stringify(next));
      return next;
    });
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading, adminLogin, studentLogin, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
};
