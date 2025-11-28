const ErrorMessage = ({ error, onClose }) => {
  if (!error) return null;

  return (
    <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4 text-xs">
      <div className="flex justify-between items-center">
        <span className="text-xs">{error}</span>
        <button 
          onClick={onClose}
          className="text-red-500 hover:text-red-700 text-lg font-bold"
        >
          ×
        </button>
      </div>
    </div>
  );
};

export default ErrorMessage;