import React, { createContext, useContext, useEffect, useState } from 'react';
import { User, signInWithRedirect, signOut, onAuthStateChanged, getRedirectResult } from 'firebase/auth';
import { auth, googleProvider } from './firebase';
import { initializeUserMeals } from './storage';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  signInWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let authChange = 0;
    getRedirectResult(auth).catch(() => console.error('Google sign-in redirect failed'));

    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      const currentChange = ++authChange;
      try {
        if (user) await initializeUserMeals(user.uid);
      } catch {
        console.error('Could not initialize account meals');
      }
      if (currentChange !== authChange) return;
      setUser(user);
      setLoading(false);
    });

    return () => {
      authChange++;
      unsubscribe();
    };
  }, []);

  const signInWithGoogle = async () => {
    try {
      await signInWithRedirect(auth, googleProvider);
    } catch (error) {
      console.error('Error signing in with Google:', error);
    }
  };

  const logout = async () => {
    try {
      await signOut(auth);
    } catch (error) {
      console.error('Error signing out:', error);
    }
  };

  return (
    <AuthContext.Provider value={{ user, loading, signInWithGoogle, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
