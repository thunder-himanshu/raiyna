import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { User } from '../utils/types';
import { authApi } from '../api/authApi';
import { profileApi } from '../api/profileApi';

interface AuthContextType {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string, mobile: string) => Promise<void>;
  logout: (callback?: () => void) => void;
  refreshUser: () => Promise<void>;
  error: string | null;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(localStorage.getItem('token'));
  const [isLoading, setIsLoading] = useState<boolean>(true); // Start loading to check token
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const initAuth = () => {
      const storedToken = localStorage.getItem('token');
      const storedUser = localStorage.getItem('user');

      if (storedToken && storedUser) {
        setToken(storedToken);
        setUser(JSON.parse(storedUser));
      }
      setIsLoading(false);
    };

    initAuth();
  }, []);

  const login = async (email: string, password: string) => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await authApi.login(email, password);
      
      const { user, tokens } = response;
      
      // Map backend user to frontend User type, ensuring phone field is set for compatibility
      const mappedUser: User = {
        ...user,
        phone: user.mobile || user.phone // Ensure phone is set from mobile
      };
      
      setToken(tokens.accessToken);
      setUser(mappedUser);
      
      localStorage.setItem('token', tokens.accessToken);
      localStorage.setItem('refreshToken', tokens.refreshToken);
      localStorage.setItem('user', JSON.stringify(mappedUser));
    } catch (err: any) { // axios error
      const msg = err.response?.data?.message || "Login failed";
      setError(msg);
      throw new Error(msg);
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (name: string, email: string, password: string, mobile: string) => {
      setIsLoading(true);
      setError(null);
      try {
        const response = await authApi.register(name, email, password, mobile);
        const { user, tokens } = response;
        
        // Map backend user to frontend User type, ensuring phone field is set for compatibility
        const mappedUser: User = {
          ...user,
          phone: user.mobile || user.phone // Ensure phone is set from mobile
        };
        
        setToken(tokens.accessToken);
        setUser(mappedUser);
        
        localStorage.setItem('token', tokens.accessToken);
        localStorage.setItem('refreshToken', tokens.refreshToken);
        localStorage.setItem('user', JSON.stringify(mappedUser));
      } catch (err: any) {
        const msg = err.response?.data?.message || "Registration failed";
        setError(msg);
        throw new Error(msg);
      } finally {
        setIsLoading(false);
      }
  };

  const logout = (callback?: () => void) => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('token');
    localStorage.removeItem('refreshToken');
    localStorage.removeItem('user');
    if (callback) {
      callback();
    }
  };

  const refreshUser = async () => {
    try {
      if (!token) return;
      const response = await profileApi.getProfile();
      if (response.success && response.user) {
        // Map backend fields to frontend User type if needed
        const updatedUser: User = {
            ...response.user,
            // Ensure compatibility if backend sends 'mobile' but frontend uses 'phone'
            phone: response.user.mobile || response.user.phone
        };
        setUser(updatedUser);
        localStorage.setItem('user', JSON.stringify(updatedUser));
      }
    } catch (err) {
      console.error("Failed to refresh user profile", err);
    }
  };

  return (
    <AuthContext.Provider value={{
      user,
      token,
      isAuthenticated: !!token,
      isLoading,
      login,
      register,
      logout,
      refreshUser,
      error
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
