import React, { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const setupAxiosDefaults = (token) => {
    if (token) {
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    } else {
      delete axios.defaults.headers.common['Authorization'];
    }
  };

  // Check token and fetch user data on mount
  useEffect(() => {
    const checkAuth = async () => {
      const token = localStorage.getItem('Admin_Token');
      if (token) {
        try {
          setupAxiosDefaults(token);
          const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
          const response = await axios.get(`${API_BASE_URL}/auth/validate-token`);
          
          if (response.data.success) {
            setUser(response.data.user);
          }
        } catch (error) {
          localStorage.removeItem('Admin_Token');
          setupAxiosDefaults(null);
        }
      }
      setLoading(false);
    };

    checkAuth();
  }, []);

  // Setup axios interceptor for handling invalid token
  useEffect(() => {
    const interceptor = axios.interceptors.response.use(
      (response) => response,
      (error) => {
        if (error.response?.data?.message === 'Invalid token') {
          localStorage.removeItem('Admin_Token');
          setupAxiosDefaults(null);
          setUser(null);
        }
        return Promise.reject(error);
      }
    );

    return () => axios.interceptors.response.eject(interceptor);
  }, []);

  const login = (userData) => {
    const { token, user } = userData;
    setupAxiosDefaults(token);
    setUser(user);
    localStorage.setItem('Admin_Token', token);
  };

  const logout = () => {
    localStorage.removeItem('Admin_Token');
    setupAxiosDefaults(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider 
      value={{ 
        user, 
        loading, 
        login, 
        logout,
        isAuthenticated: !!user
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
