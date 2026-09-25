import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { AuthContextType, User, RegisterData } from '../types';
import { STORAGE_KEYS } from '../constants';
import { DEMO_MODE } from '../services/apiService';

// Demo mode (no backend): sign in locally so the app can be explored with sample data.
const createDemoSession = (email: string, name?: string, profileType: User['profileType'] = 'Player') => ({
  token: 'demo-token',
  user: {
    id: 'demo-user',
    email,
    name: name || email.split('@')[0] || 'Demo Player',
    profileType,
    createdAt: new Date(),
    updatedAt: new Date(),
  } as User,
});

const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadStoredUser();
  }, []);

  const loadStoredUser = async () => {
    try {
      const storedUser = await AsyncStorage.getItem(STORAGE_KEYS.USER_DATA);
      if (storedUser) {
        setUser(JSON.parse(storedUser));
      }
    } catch (error) {
      console.error('Error loading stored user:', error);
    } finally {
      setLoading(false);
    }
  };

  const login = async (email: string, password: string): Promise<void> => {
    try {
      setLoading(true);
      
      if (DEMO_MODE) {
        const session = createDemoSession(email);
        await AsyncStorage.setItem(STORAGE_KEYS.USER_DATA, JSON.stringify(session.user));
        await AsyncStorage.setItem(STORAGE_KEYS.USER_TOKEN, session.token);
        setUser(session.user);
        return;
      }

      // Simulate API call - replace with actual authentication
      const response = await fetch(`${process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3000'}/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      });

      if (!response.ok) {
        throw new Error('Login failed');
      }

      const userData = await response.json();
      
      // Store user data
      await AsyncStorage.setItem(STORAGE_KEYS.USER_DATA, JSON.stringify(userData.user));
      await AsyncStorage.setItem(STORAGE_KEYS.USER_TOKEN, userData.token);
      
      setUser(userData.user);
    } catch (error) {
      console.error('Login error:', error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const register = async (userData: RegisterData): Promise<void> => {
    try {
      setLoading(true);
      
      if (DEMO_MODE) {
        const session = createDemoSession(userData.email, userData.name, userData.profileType);
        await AsyncStorage.setItem(STORAGE_KEYS.USER_DATA, JSON.stringify(session.user));
        await AsyncStorage.setItem(STORAGE_KEYS.USER_TOKEN, session.token);
        setUser(session.user);
        return;
      }

      // Simulate API call - replace with actual registration
      const response = await fetch(`${process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3000'}/auth/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(userData),
      });

      if (!response.ok) {
        throw new Error('Registration failed');
      }

      const responseData = await response.json();
      
      // Store user data
      await AsyncStorage.setItem(STORAGE_KEYS.USER_DATA, JSON.stringify(responseData.user));
      await AsyncStorage.setItem(STORAGE_KEYS.USER_TOKEN, responseData.token);
      
      setUser(responseData.user);
    } catch (error) {
      console.error('Registration error:', error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    try {
      await AsyncStorage.removeItem(STORAGE_KEYS.USER_DATA);
      await AsyncStorage.removeItem(STORAGE_KEYS.USER_TOKEN);
      setUser(null);
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  const value: AuthContextType = {
    user,
    login,
    register,
    logout,
    loading,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
