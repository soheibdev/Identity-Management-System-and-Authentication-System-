import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { getUserByEmail, seedDefaultAdmin } from '../services/identityService';
import { logEvent } from '../services/auditService';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    seedDefaultAdmin();
    try {
      const session = sessionStorage.getItem('iam_current_session');
      if (session) {
        const parsed = JSON.parse(session);
        setCurrentUser(parsed.user);
        setToken(parsed.token);
      }
    } catch { /* invalid session */ }
    setLoading(false);
  }, []);

  const loginUser = useCallback((user, jwtToken) => {
    const session = { user, token: jwtToken };
    sessionStorage.setItem('iam_current_session', JSON.stringify(session));
    setCurrentUser(user);
    setToken(jwtToken);
  }, []);

  const logout = useCallback(() => {
    if (currentUser) {
      logEvent({ userId: currentUser.id, action: 'logout', success: true });
    }
    sessionStorage.removeItem('iam_current_session');
    setCurrentUser(null);
    setToken(null);
  }, [currentUser]);

  const refreshUser = useCallback(() => {
    if (currentUser) {
      const fresh = getUserByEmail(currentUser.email);
      if (fresh) {
        setCurrentUser(fresh);
        sessionStorage.setItem('iam_current_session', JSON.stringify({ user: fresh, token }));
      }
    }
  }, [currentUser, token]);

  const isAuthenticated = !!currentUser && !!token;

  return (
    <AuthContext.Provider value={{
      currentUser, token, loading, isAuthenticated,
      isAdmin: currentUser?.userType === 'admin',
      isFaculty: currentUser?.userType === 'faculty',
      isStudent: currentUser?.userType === 'student',
      loginUser, logout, refreshUser,
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
