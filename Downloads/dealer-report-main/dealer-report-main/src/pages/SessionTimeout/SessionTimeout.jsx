import React from 'react';
import { Navigate } from 'react-router-dom';

const SessionTimeout = () => {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="max-w-md w-full bg-white p-8 rounded-lg shadow-md text-center">
        <div className="w-16 h-16 mx-auto mb-4 bg-red-100 rounded-full flex items-center justify-center">
          <svg className="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z" />
          </svg>
        </div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Session Expired</h2>
        <p className="text-gray-600 mb-6">
          Your session has expired due to inactivity. Please log in again to continue.
        </p>
        <button
          onClick={() => window.location.href = '/login'}
          className="w-full bg-[#222fb9] text-white py-2 px-4 rounded-md hover:bg-[#1a237e] transition duration-200"
        >
          Login Again
        </button>
      </div>
    </div>
  );
};

export default SessionTimeout;