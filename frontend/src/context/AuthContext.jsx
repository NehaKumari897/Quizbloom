import { createContext, useContext, useState, useEffect } from 'react';
import api from '../utils/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      api.get('/auth/me')
        .then(r => setUser(r.data))
        .catch(() => localStorage.removeItem('token'))
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, []);

  const login = async (email, password) => {
    const r = await api.post('/auth/login', { email, password });
    localStorage.setItem('token', r.data.token);
    setUser(r.data.user);
    return r.data;
  };

  const register = async (name, email, password, phone) => {
    const r = await api.post('/auth/register', { name, email, password, phone });
    localStorage.setItem('token', r.data.token);
    setUser(r.data.user);
    return r.data;
  };

  // ✅ OLD: simple mock google login (still kept for compatibility)
  const googleLogin = async (name, email) => {
    const r = await api.post('/auth/google', { name, email });
    localStorage.setItem('token', r.data.token);
    setUser(r.data.user);  // ← setUser JARURI hai
    return r.data;
  };

  // ✅ NEW: Real Firebase Google login — token + setUser dono karta hai
  const googleLoginWithFirebase = async (firebaseUser) => {
    const r = await api.post('/auth/google', {
      name: firebaseUser.displayName,
      email: firebaseUser.email,
      googleId: firebaseUser.uid,
    });
    localStorage.setItem('token', r.data.token);
    setUser(r.data.user);  // ← YAHI FIX HAI — user state update hoga
    return r.data;
  };

  const logout = () => {
    localStorage.removeItem('token');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, googleLogin, googleLoginWithFirebase, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);