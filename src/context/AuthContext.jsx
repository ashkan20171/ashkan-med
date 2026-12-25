import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { authService } from '../services/authService';

const AuthContext = createContext(null);
export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => authService.getSession());
  const signIn = useCallback((credentials) => { const next = authService.signIn(credentials); setUser(next); return next; }, []);
  const signOut = useCallback(() => { authService.signOut(); setUser(null); }, []);
  const value = useMemo(() => ({ user, isAuthenticated: Boolean(user), signIn, signOut }), [user, signIn, signOut]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
}
