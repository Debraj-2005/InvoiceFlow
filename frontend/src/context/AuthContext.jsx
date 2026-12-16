import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import api, { registerApiCallbacks, TOKEN_STORAGE_KEY } from '../api/axios';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_STORAGE_KEY));
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(() =>
    Boolean(localStorage.getItem(TOKEN_STORAGE_KEY))
  );
  const [planPrompt, setPlanPrompt] = useState(null);

  const clearSession = useCallback(() => {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    setToken(null);
    setUser(null);
  }, []);

  const triggerPlanPrompt = useCallback((details) => {
    setPlanPrompt(details);
  }, []);

  const dismissPlanPrompt = useCallback(() => {
    setPlanPrompt(null);
  }, []);

  useEffect(() => {
    registerApiCallbacks({
      onPlanError: triggerPlanPrompt,
      onUnauthorized: clearSession,
    });
  }, [clearSession, triggerPlanPrompt]);

  const refreshUser = useCallback(async () => {
    const storedToken = localStorage.getItem(TOKEN_STORAGE_KEY);
    if (!storedToken) {
      setUser(null);
      setLoading(false);
      return null;
    }

    try {
      const response = await api.get('/api/auth/me');
      setUser(response.data.user);
      setToken(storedToken);
      return response.data.user;
    } catch {
      clearSession();
      return null;
    } finally {
      setLoading(false);
    }
  }, [clearSession]);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  const login = useCallback(async ({ email, password }) => {
    const response = await api.post('/api/auth/login', { email, password });
    const { token: newToken, user: loggedInUser } = response.data;
    localStorage.setItem(TOKEN_STORAGE_KEY, newToken);
    setToken(newToken);
    setUser(loggedInUser);
    return loggedInUser;
  }, []);

  const signup = useCallback(async ({ name, email, password, country }) => {
    const response = await api.post('/api/auth/signup', {
      name,
      email,
      password,
      country,
    });
    const { token: newToken, user: newUser } = response.data;
    localStorage.setItem(TOKEN_STORAGE_KEY, newToken);
    setToken(newToken);
    setUser(newUser);
    return newUser;
  }, []);

  const verifyOtp = useCallback(async ({ email, otp }) => {
    const response = await api.post('/api/auth/verify-otp', { email, otp });
    const { token: newToken, user: verifiedUser } = response.data;
    localStorage.setItem(TOKEN_STORAGE_KEY, newToken);
    setToken(newToken);
    setUser(verifiedUser);
    return verifiedUser;
  }, []);

  const resendOtp = useCallback(async ({ email }) => {
    const response = await api.post('/api/auth/resend-otp', { email });
    return response.data;
  }, []);

  const logout = useCallback(() => {
    clearSession();
    setPlanPrompt(null);
  }, [clearSession]);

  const value = {
    user,
    token,
    loading,
    isAuthenticated: Boolean(token && user),
    login,
    signup,
    verifyOtp,
    resendOtp,
    logout,
    refreshUser,
    planPrompt,
    triggerPlanPrompt,
    dismissPlanPrompt,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside an AuthProvider');
  }
  return ctx;
}
