import React from 'react';
import { FaSignOutAlt } from 'react-icons/fa';

const LogoutConfirmationModal = ({ isOpen, onClose, onConfirm, fullName }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 flex items-center justify-center z-50">
      {/* Backdrop with blur effect */}
      <div className="absolute inset-0 bg-black bg-opacity-50 backdrop-blur-sm" onClick={onClose}></div>
      
      {/* Modal */}
      <div className="bg-white rounded-xl shadow-xl p-6 max-w-md w-full mx-4 relative z-10 animate-fadeIn">
        <div className="text-center">
          <div className="mx-auto flex items-center justify-center h-16 w-16 rounded-full bg-pink-100 mb-4">
            <FaSignOutAlt className="h-8 w-8 text-pink-600" />
          </div>
          
          <h3 className="text-xl font-semibold text-gray-900 mb-2">
            Confirm Logout
          </h3>
          
          <p className="text-gray-600 mb-6">
            Are you sure you want to logout, <span className="text-pink-600 font-medium">{fullName}</span>?
          </p>
          
          <div className="flex space-x-4 justify-center">
            <button
              onClick={onClose}
              className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 
                       transition-colors duration-200 font-medium"
            >
              No, Cancel
            </button>
            <button
              onClick={onConfirm}
              className="px-4 py-2 bg-pink-600 text-white rounded-lg hover:bg-pink-700 
                       transition-colors duration-200 font-medium"
            >
              Yes, Logout
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LogoutConfirmationModal;