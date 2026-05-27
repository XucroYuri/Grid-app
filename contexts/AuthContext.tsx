
import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { User } from '../types';
import { auth, googleProvider } from '../services/firebaseConfig';
import { signInWithPopup, signOut, onAuthStateChanged, User as FirebaseUser } from 'firebase/auth';
import { apiDispatcher } from '../services/queueService';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  loginWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
}

const COLORS = ['#ef4444', '#f59e0b', '#10b981', '#3b82f6', '#8b5cf6', '#ec4899', '#6366f1', '#14b8a6'];

const stringToColor = (str: string) => {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash);
  }
  const index = Math.abs(hash % COLORS.length);
  return COLORS[index];
};

const DEMO_USER: User = {
  id: 'offline_director',
  name: 'Offline Director',
  email: 'internal@test.local',
  role: 'director',
  color: '#6366f1'
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  // Default to DEMO_USER to ensure immediate access if listeners fail or delay
  const [user, setUser] = useState<User | null>(DEMO_USER);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let unsubscribe: (() => void) | undefined;
    
    const handleAuthChange = (firebaseUser: FirebaseUser | null) => {
      if (firebaseUser) {
        const appUser: User = {
          id: firebaseUser.uid,
          name: firebaseUser.displayName || 'Anonymous Director',
          email: firebaseUser.email || '',
          avatar: firebaseUser.photoURL || undefined,
          role: 'director',
          color: stringToColor(firebaseUser.uid)
        };
        setUser(appUser);
      } else {
        // Silent fallback to Demo User for testing environment
        // console.debug("Using Demo User (No Firebase Session)");
        setUser(DEMO_USER); 
      }
      setLoading(false);
    };

    const handleError = (error: any) => {
      console.error("Firebase Auth Error (Falling back to Demo Mode):", error);
      setUser(DEMO_USER);
      setLoading(false);
    };

    try {
      unsubscribe = onAuthStateChanged(auth, handleAuthChange, handleError);
    } catch (e) {
      handleError(e);
    }

    return () => { if (unsubscribe) unsubscribe(); };
  }, []);

  const loginWithGoogle = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error: any) {
      console.error("Google Sign-In Failed:", error);
      // Fallback if manual login fails due to config
      setUser(DEMO_USER); 
    }
  };

  const logout = async () => {
    try {
      await signOut(auth);
      // Even on logout, we revert to Demo User for this testing phase
      setUser(DEMO_USER);
      
      // Cleanup tasks
      if (user?.id) {
          apiDispatcher.cancelAll(user.id);
      }
    } catch (error) {
      console.error("Sign-out process error", error);
      setUser(DEMO_USER);
    }
  };

  return (
    <AuthContext.Provider value={{ user, loading, loginWithGoogle, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider");
  return context;
};
