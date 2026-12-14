import React, { createContext, useContext, useEffect, useState } from 'react';
import api from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('gm_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [token, setToken] = useState(() => localStorage.getItem('gm_token'));
  const [loading, setLoading] = useState(Boolean(token));

  useEffect(() => {
    if (!token) {
      setLoading(false);
      return;
    }
    api
      .get('/auth/me')
      .then((res) => {
        setUser(res.data);
        localStorage.setItem('gm_user', JSON.stringify(res.data));
      })
      .catch(() => {
        // Si el token expiró o es inválido, limpiar sesión
        localStorage.removeItem('gm_token');
        localStorage.removeItem('gm_user');
        setToken(null);
        setUser(null);
      })
      .finally(() => setLoading(false));
  }, [token]);

  const login = async (email, password) => {
    const res = await api.post('/auth/login', { email, password });
    localStorage.setItem('gm_token', res.data.token);
    localStorage.setItem('gm_user', JSON.stringify(res.data.user));
    setToken(res.data.token);
    setUser(res.data.user);
    return res.data.user;
  };

  const register = async (payload) => {
    const res = await api.post('/auth/register', payload);
    localStorage.setItem('gm_token', res.data.token);
    localStorage.setItem('gm_user', JSON.stringify(res.data.user));
    setToken(res.data.token);
    setUser(res.data.user);
    return res.data.user;
  };

  const logout = () => {
    localStorage.removeItem('gm_token');
    localStorage.removeItem('gm_user');
    setToken(null);
    setUser(null);
  };

  const refreshSession = async () => {
    const res = await api.post('/auth/refresh');
    localStorage.setItem('gm_token', res.data.token);
    localStorage.setItem('gm_user', JSON.stringify(res.data.user));
    setToken(res.data.token);
    setUser(res.data.user);
    return res.data;
  };

  const isAdmin = user?.rol === 'ADMIN';
  const isAyudante = user?.rol === 'AYUDANTE';
  const canAccessAdmin = isAdmin || isAyudante;

  return (
    <AuthContext.Provider
      value={{ user, token, loading, login, register, logout, refreshSession, isAdmin, isAyudante, canAccessAdmin }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
