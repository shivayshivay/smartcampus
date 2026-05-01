/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { createContext, useContext, useEffect, useState } from 'react';
import { Routes, Route, useNavigate, Navigate, useLocation } from 'react-router-dom';
import { api } from './api';
import { auth, onAuthStateChanged, signOut, signInWithPopup, googleProvider } from './firebase';
import { Layout } from './components/Layout';
import { Login } from './pages/Login';
import { Register } from './pages/Register';
import { Dashboard } from './pages/Dashboard';
import { Attendance } from './pages/Attendance';
import { Chat } from './pages/Chat';
import { Notes } from './pages/Notes';
import { BusTracking } from './pages/BusTracking';
import { Library } from './pages/Library';
import { AdminPanel } from './pages/AdminPanel';
import { Profile } from './pages/Profile';
import { Loader2 } from 'lucide-react';

// --- Types ---
export type UserRole = 'student' | 'faculty' | 'admin';

export interface UserProfile {
  uid: string;
  name: string;
  email?: string;
  phoneNumber?: string;
  mpin?: string;
  role: UserRole;
  approved: boolean;
  photoUrl?: string;
  createdAt: any;
}

interface AuthContextType {
  user: any | null;
  profile: UserProfile | null;
  loading: boolean;
  error: string | null;
  loginWithGoogle: () => Promise<void>;
  register: (name: string, phoneNumber: string, role: UserRole, email: string) => Promise<void>;
  logout: () => Promise<void>;
  clearError: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
};

// --- Auth Provider ---
export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<any | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        setUser(firebaseUser);
        try {
          const profileData = await api.auth.getProfile();
          if (profileData) {
            setProfile(profileData as UserProfile);
          } else {
            // If user exists in Auth but not in Firestore, they need to register
            setProfile(null);
            if (window.location.pathname !== '/register') {
              navigate('/register');
            }
          }
        } catch (err) {
          console.error('Error fetching profile:', err);
        }
      } else {
        setUser(null);
        setProfile(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, [navigate]);

  const loginWithGoogle = async () => {
    setError(null);
    try {
      await signInWithPopup(auth, googleProvider);
      navigate('/');
    } catch (error: any) {
      setError(error.message);
      throw error;
    }
  };

  const register = async (name: string, phoneNumber: string, role: UserRole, email: string) => {
    setError(null);
    try {
      const profileData = await api.auth.register(name, phoneNumber, role, email);
      setProfile(profileData as UserProfile);
      navigate('/');
    } catch (error: any) {
      setError(error.message);
      throw error;
    }
  };

  const clearError = () => setError(null);

  const logout = async () => {
    try {
      await signOut(auth);
      setUser(null);
      setProfile(null);
      navigate('/login');
    } catch (err: any) {
      setError(err.message);
    }
  };

  return (
    <AuthContext.Provider value={{ 
      user, 
      profile, 
      loading, 
      error, 
      loginWithGoogle,
      register,
      logout, 
      clearError 
    }}>
      {children}
    </AuthContext.Provider>
  );
};

// --- Auth Guard ---
const AuthGuard: React.FC<{ children: React.ReactNode; requireAdmin?: boolean }> = ({ children, requireAdmin }) => {
  const { user, profile, loading, logout } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-[#f8fafc]">
        <Loader2 className="w-12 h-12 text-[#ef4444] animate-spin" />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (profile && !profile.approved && profile.email !== 'suryagayathrysooryajith@gmail.com' && profile.email !== 'admin@gmail.com') {
    return (
      <div className="flex flex-col items-center justify-center h-screen p-6 text-center bg-[#f8fafc] text-slate-900">
        <h1 className="text-2xl font-bold mb-4">Account Pending Approval</h1>
        <p className="text-slate-500">Your account has been created but needs to be approved by an administrator before you can access the campus features.</p>
        <button onClick={() => logout()} className="mt-6 px-6 py-2 bg-slate-200 rounded-full text-slate-900">Sign Out</button>
      </div>
    );
  }

  if (requireAdmin && profile?.role !== 'admin') {
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
};

export default function App() {
  return (
    <AuthProvider>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/" element={<AuthGuard><Layout /></AuthGuard>}>
          <Route index element={<Dashboard />} />
          <Route path="attendance" element={<Attendance />} />
          <Route path="chat" element={<Chat />} />
          <Route path="notes" element={<Notes />} />
          <Route path="bus" element={<BusTracking />} />
          <Route path="library" element={<Library />} />
          <Route path="profile" element={<Profile />} />
          <Route path="admin" element={<AuthGuard requireAdmin><AdminPanel /></AuthGuard>} />
        </Route>
      </Routes>
    </AuthProvider>
  );
}
