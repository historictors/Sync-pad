import { createContext, useContext, useEffect, useState } from 'react';
import api, { TOKEN_KEY } from '../services/api';
import { disconnectSocket } from '../services/socket';

export const VERIFY_EMAIL_KEY = 'verifyEmail';
export const REDIRECT_AFTER_LOGIN_KEY = 'redirectAfterLogin';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY));
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(() => Boolean(localStorage.getItem(TOKEN_KEY)));

  useEffect(() => {
    let active = true;

    async function restoreSession() {
      const storedToken = localStorage.getItem(TOKEN_KEY);
      if (!storedToken) {
        if (active) {
          setUser(null);
          setLoading(false);
        }
        return;
      }

      try {
        const res = await api.get('/auth/me');
        if (active) {
          setUser(res.data.data.user);
        }
      } catch (_err) {
        localStorage.removeItem(TOKEN_KEY);
        if (active) {
          setToken(null);
          setUser(null);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    restoreSession();
    return () => {
      active = false;
    };
  }, []);

  const login = async ({ email, password }) => {
    const res = await api.post('/auth/login', { email, password });
    const { token: nextToken, user: nextUser } = res.data.data;
    localStorage.setItem(TOKEN_KEY, nextToken);
    setToken(nextToken);
    setUser(nextUser);
    return nextUser;
  };

  const register = async ({ name, email, password }) => {
    const res = await api.post('/auth/register', { name, email, password });
    const registeredEmail = res.data.data.email;
    sessionStorage.setItem(VERIFY_EMAIL_KEY, registeredEmail);
    return { email: registeredEmail };
  };

  const verifyOtp = async ({ email, otp }) => {
    const res = await api.post('/auth/verify-otp', { email, otp });
    const { token: nextToken, user: nextUser } = res.data.data;
    localStorage.setItem(TOKEN_KEY, nextToken);
    sessionStorage.removeItem(VERIFY_EMAIL_KEY);
    setToken(nextToken);
    setUser(nextUser);
    return nextUser;
  };

  const resendOtp = async (email) => {
    const res = await api.post('/auth/resend-otp', { email });
    return res.data;
  };

  const logout = () => {
    disconnectSocket();
    localStorage.removeItem(TOKEN_KEY);
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{ token, user, loading, login, register, verifyOtp, resendOtp, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
