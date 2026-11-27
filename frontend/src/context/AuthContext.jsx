import React, { createContext, useContext, useState, useEffect } from 'react';
import { authApi } from '../api/authApi';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('driveease_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [token, setToken] = useState(() => localStorage.getItem('driveease_token'));

  useEffect(() => {
    const onStorage = () => {
      setToken(localStorage.getItem('driveease_token'));
      try {
        const saved = localStorage.getItem('driveease_user');
        setUser(saved ? JSON.parse(saved) : null);
      } catch {
        setUser(null);
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const loginSuccess = (authData) => {
    localStorage.setItem('driveease_token', authData.token);
    localStorage.setItem('driveease_user', JSON.stringify(authData.user));
    setToken(authData.token);
    setUser(authData.user);
  };

  const updateUser = (updatedUser) => {
    localStorage.setItem('driveease_user', JSON.stringify(updatedUser));
    setUser(updatedUser);
  };

  const logout = async () => {
    try {
      if (token) {
        await authApi.logout();
      }
    } catch {
      // ignore logout error
    } finally {
      localStorage.removeItem('driveease_token');
      localStorage.removeItem('driveease_user');
      setToken(null);
      setUser(null);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: Boolean(token && user),
        isAdmin: user?.role === 'ADMIN',
        isCustomer: user?.role === 'CUSTOMER',
        loginSuccess,
        updateUser,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
