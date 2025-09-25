import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FaEnvelope, FaPhone, FaLock, FaTimes } from 'react-icons/fa';
import { useAuth } from '../../context/AuthContext';

const LoginForm = ({ onClose, onSuccess, isPopup = false, from = '/' }) => {
  const [loginForm, setLoginForm] = useState({ 
    identifier: '', // Can be either email or phone number
    password: '' 
  });
  const [loginError, setLoginError] = useState('');
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  // Determine if the identifier is an email or phone number
  const isEmail = (value) => {
    return /\S+@\S+\.\S+/.test(value);
  };

  const isPhoneNumber = (value) => {
    return /^\d{10}$/.test(value.replace(/\D/g, ''));
  };

  const handleLoginInputChange = (e) => {
    const { name, value } = e.target;
    setLoginForm({ ...loginForm, [name]: value });
    setLoginError(''); // Clear error when user types
  };

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    
    // Simple validation
    if (!loginForm.identifier || !loginForm.password) {
      setLoginError('Please enter both email/phone and password');
      return;
    }

    // Validate identifier format
    if (!isEmail(loginForm.identifier) && !isPhoneNumber(loginForm.identifier)) {
      setLoginError('Please enter a valid email or 10-digit phone number');
      return;
    }
    
    setIsLoggingIn(true);
    setLoginError('');
    
    try {
      // Determine if it's an email or phone number
      const loginData = {
        password: loginForm.password
      };

      if (isEmail(loginForm.identifier)) {
        loginData.email = loginForm.identifier;
      } else {
        loginData.phoneNumber = loginForm.identifier.replace(/\D/g, '');
      }

      const result = await login(loginData);
      
      if (result.success) {
        setLoginForm({ identifier: '', password: '' });
        
        if (onSuccess) {
          onSuccess();
        } else {
          // Navigate to the intended page or home
          navigate(from, { replace: true });
        }
      } else {
        setLoginError(result.message || 'Login failed');
      }
    } catch (error) {
      setLoginError('An unexpected error occurred');
      console.error('Login error:', error);
    } finally {
      setIsLoggingIn(false);
    }
  };

  return (
    <div className={isPopup ? "" : ""}>
      {isPopup && (
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-medium text-gray-900">Login</h3>
          {onClose && (
            <button 
              onClick={onClose}
              className="text-gray-400 hover:text-gray-500"
            >
              <FaTimes className="h-5 w-5" />
            </button>
          )}
        </div>
      )}
      
      <form onSubmit={handleLoginSubmit}>
        {loginError && (
          <div className="mb-4 p-2 bg-red-50 text-red-500 text-sm rounded">
            {loginError}
          </div>
        )}
        
        <div className="mb-4">
          <label className="block text-gray-700 text-sm font-medium mb-1" htmlFor="identifier">
            Email or Phone Number
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              {isEmail(loginForm.identifier) ? (
                <FaEnvelope className="h-5 w-5 text-gray-400" />
              ) : (
                <FaPhone className="h-5 w-5 text-gray-400" />
              )}
            </div>
            <input
              id="identifier"
              name="identifier"
              type="text"
              value={loginForm.identifier}
              onChange={handleLoginInputChange}
              className="pl-10 w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-pink-500 focus:border-pink-500"
              placeholder="Email or Phone Number"
              required
            />
          </div>
          <p className="text-xs text-gray-500 mt-1">
            Enter your email address or 10-digit phone number
          </p>
        </div>
        
        <div className="mb-4">
          <div className="flex items-center justify-between">
            <label className="block text-gray-700 text-sm font-medium mb-1" htmlFor="password">
              Password
            </label>
            <Link 
              to="/forgot-password"
              className="text-xs text-pink-600 hover:text-pink-700"
            >
              Forgot password?
            </Link>
          </div>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <FaLock className="h-5 w-5 text-gray-400" />
            </div>
            <input
              id="password"
              name="password"
              type="password"
              value={loginForm.password}
              onChange={handleLoginInputChange}
              className="pl-10 w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-pink-500 focus:border-pink-500"
              placeholder="••••••••"
              required
            />
          </div>
        </div>
        
        <div className="mb-4">
          <button
            type="submit"
            disabled={isLoggingIn}
            className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-pink-600 hover:bg-pink-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-pink-500"
          >
            {isLoggingIn ? (
              <span className="flex items-center">
                <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Logging in...
              </span>
            ) : 'Login'}
          </button>
        </div>
        
        {isPopup && (
          <div className="text-center text-sm">
            <span className="text-gray-600">Don't have an account?</span>{' '}
            <Link 
              to="/register"
              className="font-medium text-pink-600 hover:text-pink-700"
            >
              Register
            </Link>
          </div>
        )}
      </form>
    </div>
  );
};

export default LoginForm;
