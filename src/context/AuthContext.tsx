import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, UserRole, ReadingPreferences } from '../types';
import { MOCK_USERS } from '../data/mockUsers';

interface RegistrationData {
  name: string;
  email: string;
  phone?: string;
  password?: string;
  role?: UserRole;
  preferences?: Partial<ReadingPreferences>;
}

interface AuthContextType {
  currentUser: User;
  currentRole: UserRole;
  isAuthenticated: boolean;
  login: (email: string, password?: string, role?: UserRole) => Promise<boolean>;
  register: (name: string, email: string, password?: string, role?: UserRole, extra?: { phone?: string; preferences?: Partial<ReadingPreferences> }) => Promise<{ success: boolean; requiresOtp: boolean }>;
  verifyOtp: (otp: string) => Promise<boolean>;
  logout: () => void;
  switchRole: (role: UserRole) => void;
  updatePreferences: (preferences: Partial<ReadingPreferences> | string[], dailyGoalMinutes?: number, preferredFormat?: string) => void;
  updateUserProfile: (profile: Partial<User>) => void;
  pendingVerificationEmail: string | null;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<User>(() => {
    const saved = localStorage.getItem('smart_library_user');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        // fallback
      }
    }
    return MOCK_USERS[0]; // Alex Morgan (Student) by default
  });

  const [pendingRegistration, setPendingRegistration] = useState<RegistrationData | null>(null);

  useEffect(() => {
    localStorage.setItem('smart_library_user', JSON.stringify(currentUser));
  }, [currentUser]);

  const switchRole = (role: UserRole) => {
    const targetUser = MOCK_USERS.find(u => u.role === role) || {
      id: `user-${role}-${Date.now()}`,
      name: role === 'admin' ? 'System Administrator' : role === 'librarian' ? 'Staff Librarian' : role === 'student' ? 'Student Member' : 'Guest Reader',
      email: `${role}@smartlibrary.edu`,
      avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=400&q=80',
      role: role,
      membershipId: `LIB-${role.toUpperCase()}-9901`,
      joinedDate: '2024-01-01',
      isVerified: true,
      preferences: {
        favoriteGenres: ['Computer Science & AI', 'Literature & Fiction'],
        readingSpeed: 'average',
        dailyGoalMinutes: 30,
        preferredLanguages: ['English'],
        preferredFormat: ['ebook'],
        notificationsEnabled: true,
        aiRecommendationsEnabled: true
      }
    };
    setCurrentUser(targetUser);
  };

  const login = async (email: string, _password?: string, rolePreference?: UserRole): Promise<boolean> => {
    await new Promise(resolve => setTimeout(resolve, 400));
    
    // Check if rolePreference was passed or email matches
    let matched = MOCK_USERS.find(u => u.email.toLowerCase() === email.toLowerCase());
    
    if (rolePreference && (!matched || matched.role !== rolePreference)) {
      matched = MOCK_USERS.find(u => u.role === rolePreference);
    }

    if (matched) {
      setCurrentUser(matched);
      return true;
    }

    // Dynamic login creation
    const role: UserRole = rolePreference || 'student';
    const newUser: User = {
      id: `user-${role}-${Date.now()}`,
      name: email.split('@')[0].replace('.', ' ').replace(/\b\w/g, l => l.toUpperCase()),
      email,
      avatar: role === 'admin' 
        ? 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80'
        : role === 'librarian'
        ? 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=400&q=80'
        : 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80',
      role,
      membershipId: `LIB-${role.toUpperCase()}-${Math.floor(1000 + Math.random() * 9000)}`,
      department: role === 'admin' ? 'Central Operations' : role === 'librarian' ? 'Circulation Services' : 'Academic Community',
      joinedDate: new Date().toISOString().split('T')[0],
      isVerified: true,
      preferences: {
        favoriteGenres: ['Computer Science & AI', 'Psychology & Self-Growth'],
        readingSpeed: 'average',
        dailyGoalMinutes: 30,
        preferredLanguages: ['English'],
        preferredFormat: ['ebook'],
        notificationsEnabled: true,
        aiRecommendationsEnabled: true
      }
    };
    setCurrentUser(newUser);
    return true;
  };

  const register = async (
    name: string,
    email: string,
    password?: string,
    role: UserRole = 'student',
    extra?: { phone?: string; preferences?: Partial<ReadingPreferences> }
  ) => {
    await new Promise(resolve => setTimeout(resolve, 500));
    setPendingRegistration({
      name,
      email,
      password,
      role,
      phone: extra?.phone,
      preferences: extra?.preferences
    });
    return { success: true, requiresOtp: true };
  };

  const verifyOtp = async (otp: string): Promise<boolean> => {
    await new Promise(resolve => setTimeout(resolve, 400));
    if (otp === '123456' || otp.length === 6) {
      if (pendingRegistration) {
        const newUser: User = {
          id: `user-${Date.now()}`,
          name: pendingRegistration.name.trim() || pendingRegistration.email.split('@')[0].replace('.', ' '),
          email: pendingRegistration.email,
          phone: pendingRegistration.phone,
          avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80',
          role: pendingRegistration.role || 'student',
          membershipId: `LIB-STU-${Math.floor(1000 + Math.random() * 9000)}`,
          department: 'Academic Community',
          joinedDate: new Date().toISOString().split('T')[0],
          isVerified: true,
          preferences: {
            favoriteGenres: pendingRegistration.preferences?.favoriteGenres || ['Computer Science & AI', 'Technology'],
            favoriteCategories: pendingRegistration.preferences?.favoriteCategories || ['Technology', 'Programming'],
            favoriteAuthors: pendingRegistration.preferences?.favoriteAuthors || [],
            readingGoals: pendingRegistration.preferences?.readingGoals || ['Academic Research', 'Skill Mastery & Coding'],
            readingSpeed: pendingRegistration.preferences?.readingSpeed || 'average',
            dailyGoalMinutes: pendingRegistration.preferences?.dailyGoalMinutes || 30,
            monthlyBookGoal: pendingRegistration.preferences?.monthlyBookGoal || 2,
            preferredLanguages: pendingRegistration.preferences?.preferredLanguages || ['English'],
            preferredFormat: pendingRegistration.preferences?.preferredFormat || ['ebook'],
            notificationsEnabled: true,
            aiRecommendationsEnabled: true
          }
        };
        setCurrentUser(newUser);
        setPendingRegistration(null);
      }
      return true;
    }
    return false;
  };

  const logout = () => {
    switchRole('guest');
  };

  const updatePreferences = (
    newPrefs: Partial<ReadingPreferences> | string[],
    dailyGoalMinutes?: number,
    preferredFormat?: string
  ) => {
    setCurrentUser(prev => {
      if (Array.isArray(newPrefs)) {
        return {
          ...prev,
          preferences: {
            ...prev.preferences,
            favoriteGenres: newPrefs,
            dailyGoalMinutes: dailyGoalMinutes ?? prev.preferences.dailyGoalMinutes,
            preferredFormat: preferredFormat ? [preferredFormat as any] : prev.preferences.preferredFormat
          }
        };
      }
      return {
        ...prev,
        preferences: {
          ...prev.preferences,
          ...newPrefs
        }
      };
    });
  };

  const updateUserProfile = (profile: Partial<User>) => {
    setCurrentUser(prev => ({
      ...prev,
      ...profile
    }));
  };

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        currentRole: currentUser.role,
        isAuthenticated: currentUser.role !== 'guest',
        login,
        register,
        verifyOtp,
        logout,
        switchRole,
        updatePreferences,
        updateUserProfile,
        pendingVerificationEmail: pendingRegistration?.email || null
      }}
    >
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
