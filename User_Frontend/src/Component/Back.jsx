import React from 'react';
import { useNavigate } from 'react-router-dom';
import { FaHome, FaArrowLeft } from 'react-icons/fa';

const Back = ({ returnTo }) => {
  const navigate = useNavigate();

  const handleBack = () => {
    if (returnTo) {
      navigate(returnTo);
    } else {
      window.history.length > 1 ? navigate(-1) : navigate('/');
    }
  };

  return (
    <div className="bg-gradient-to-r from-orange-50 to-white py-4 px-6 shadow-sm mb-6 border-b border-orange-100">
      <div className="container mx-auto">
        <div className="flex items-center justify-between">
          {/* Back Button (left) */}
          <button
            type="button"
            onClick={handleBack}
            className="flex items-center gap-2 text-gray-600 hover:text-orange-500 transition-colors bg-white px-4 py-2 rounded-full shadow-sm hover:shadow-md border border-gray-100"
          >
            <FaArrowLeft size={14} />
            <span className="text-sm font-medium">Back</span>
          </button>

          {/* Home Button (right) */}
          <button
            type="button"
            onClick={() => navigate('/')}
            className="flex items-center gap-2 text-gray-600 hover:text-orange-500 transition-colors bg-white px-4 py-2 rounded-full shadow-sm hover:shadow-md border border-gray-100"
          >
            <FaHome size={16} />
            <span className="text-sm font-medium">Home</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default Back; 