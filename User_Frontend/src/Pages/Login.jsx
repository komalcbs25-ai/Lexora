import React from 'react';
import { useLocation, Link } from 'react-router-dom';
import LoginForm from '../components/LoginForm';
import logo from '../assets/Logo.png';
import Back from '../components/Back';

const Login = () => {
  const location = useLocation();
  const from = location.state?.from?.pathname || '/';

  return (

    <div>
    <Back />
    <div className="flex justify-center items-center min-h-screen bg-gray-50 px-4">
      <div className="max-w-md w-full bg-white rounded-lg shadow-md p-8">
        <div className="text-center mb-8">
          <img 
            src={logo} 
            alt="Shah Revivals" 
            className="h-24 mx-auto mb-4"
          />
          <h2 className="text-3xl font-bold text-gray-800">Welcome Back</h2>
          <p className="text-gray-600 mt-2">Sign in to your account</p>
        </div>
        
        <LoginForm from={from} />
        
        <div className="mt-6 text-center">
          <p className="text-gray-600">
            Don't have an account?{' '}
            <Link to="/register" className="text-pink-600 hover:text-pink-700 font-medium">
              Sign up
            </Link>
          </p>
        </div>
      </div>
    </div>
    </div>
  );
};

export default Login;
