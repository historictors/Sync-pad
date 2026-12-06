import { createContext, useContext, useState } from 'react';
import { MOCK_USER } from '../data/sampleData';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  // Temporary mock user for frontend-only demo phase
  const [user, setUser] = useState(MOCK_USER);

  const login = (credentials) => {
    const displayName = credentials?.email
      ? credentials.email.split('@')[0].replace(/^\w/, (c) => c.toUpperCase())
      : MOCK_USER.name;

    setUser({
      _id: MOCK_USER._id,
      name: displayName || MOCK_USER.name,
      email: credentials?.email || MOCK_USER.email,
      color: MOCK_USER.color,
    });
  };

  const register = ({ name, email }) => {
    setUser({
      _id: MOCK_USER._id,
      name: name?.trim() || MOCK_USER.name,
      email: email?.trim().toLowerCase() || MOCK_USER.email,
      color: MOCK_USER.color,
    });
  };

  const logout = () => {
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, register, logout }}>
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
