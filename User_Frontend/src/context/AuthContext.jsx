
import { createContext, useState, useContext, useEffect, useCallback } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import { isTokenValid } from '../utils/auth'; 
import LoadingScreen from '../Component/common/LoadingScreen';

const API_BASE_URL = "http://localhost:8001/api"; 

const AuthContext = createContext();

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
});

// ✅ Axios interceptor to attach token
api.interceptors.request.use(
  config => {
    const token = localStorage.getItem('User_token');
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
  },
  error => Promise.reject(error)
);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [authError, setAuthError] = useState(null);

  const fetchUserProfile = useCallback(async () => {
    try {
      const res = await api.get('/users/profile');
      if (res.data.success) {
        setUser(res.data.user);
        setIsAuthenticated(true);
        return { success: true };
      }
      throw new Error('Profile fetch failed');
    } catch (err) {
      setUser(null);
      setIsAuthenticated(false);
      localStorage.removeItem('User_token');
      return { success: false, error: err.message };
    }
  }, []);

  // ✅ Check login status on app load
  useEffect(() => {
    const init = async () => {
      const token = localStorage.getItem('User_token');
      if (!token || !isTokenValid()) {
        logout();
        setIsLoading(false);
        return;
      }
      await fetchUserProfile();
      setIsLoading(false);
    };
    init();
  }, [fetchUserProfile]);

  // ✅ Login with credentials
  const login = async (credentials) => {
    setIsLoading(true);
    try {
      const res = await api.post('/user-auth/login', credentials);
      if (res.data.success) {
        const { token, user } = res.data;
        localStorage.setItem('User_token', token);
        setUser(user);
        setIsAuthenticated(true);

        if (res.data.requireEmailVerification) {
          return {
            success: false,
            requireEmailVerification: true,
            message: 'Please verify your email'
          };
        }

        return { success: true };
      }
      return { success: false, message: res.data.message || 'Login failed' };
    } catch (err) {
      return { success: false, message: err.response?.data?.message || 'Login error' };
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (userData) => {
    try {
      const res = await api.post('/user-auth/register', userData);
      if (res.data.success) {
        const { token, user } = res.data;
        localStorage.setItem('User_token', token);
        setUser(user);
        setIsAuthenticated(true);
        return { success: true };
      }
      return { success: false, message: res.data.message };
    } catch (err) {
      return { success: false, message: err.response?.data?.message || 'Registration failed' };
    }
  };

  const verifyEmail = async (data) => {
    try {
      const res = await api.post('/user-auth/verify-email', data);
      if (res.data.success) {
        localStorage.setItem('User_token', res.data.token);
        setUser(res.data.user);
        setIsAuthenticated(true);
        return { success: true };
      }
      return { success: false, message: res.data.message };
    } catch (err) {
      return { success: false, message: err.response?.data?.message || 'Verification failed' };
    }
  };

  const resendOTP = async (email) => {
    try {
      const res = await api.post('/user-auth/resend-otp', { email });
      return res.data.success
        ? { success: true }
        : { success: false, message: res.data.message };
    } catch (err) {
      return { success: false, message: err.response?.data?.message || 'Resend failed' };
    }
  };

  const updateProfile = async (userData) => {
    try {
      const res = await api.put('/users/profile', userData);
      if (res.data.success) {
        setUser(prev => ({ ...prev, ...res.data.user }));
        toast.success('Profile updated!');
        return { success: true };
      }
      return { success: false, message: res.data.message };
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
      return { success: false };
    }
  };

  const changePassword = async (data) => {
    try {
      const res = await api.put('/users/change-password', data);
      if (res.data.success) {
        toast.success('Password changed!');
        return { success: true };
      }
      return { success: false, message: res.data.message };
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error changing password');
      return { success: false };
    }
  };

  const forgotPassword = async (email) => {
    try {
      const res = await api.post('/auth/forgot-password', { email });
      if (res.data.success) {
        toast.success('Check your email for reset link');
        return { success: true };
      }
      return { success: false, message: res.data.message };
    } catch (err) {
      toast.error(err.response?.data?.message || 'Forgot password error');
      return { success: false };
    }
  };

  const resetPassword = async (token, newPassword) => {
    try {
      const res = await api.post('/auth/reset-password', { token, newPassword });
      if (res.data.success) {
        toast.success('Password reset successful!');
        return { success: true };
      }
      return { success: false, message: res.data.message };
    } catch (err) {
      toast.error(err.response?.data?.message || 'Reset password error');
      return { success: false };
    }
  };

  const logout = useCallback(() => {
    localStorage.removeItem('User_token');
    setUser(null);
    setIsAuthenticated(false);
    setAuthError(null);
    toast.success('Logged out');
  }, []);

  const refreshUserData = () => {
    if (!isAuthenticated) return { success: false };
    return fetchUserProfile();
  };

  return (
    <AuthContext.Provider value={{
      user,
      isAuthenticated,
      isLoading,
      authError,
      login,
      register,
      logout,
      verifyEmail,
      resendOTP,
      updateProfile,
      changePassword,
      forgotPassword,
      resetPassword,
      refreshUserData
    }}>
      {isLoading && <LoadingScreen />}
      {children}
    </AuthContext.Provider>
  );
}

export  const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider");
  return context;
};
