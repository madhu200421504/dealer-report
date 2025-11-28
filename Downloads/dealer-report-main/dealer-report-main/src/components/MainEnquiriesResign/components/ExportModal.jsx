const ExportModal = ({ exportProgress, exportStatus }) => {
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white p-6 rounded-xl relative w-96 shadow-lg text-xs">
        <h5 className="mb-4 font-bold text-xs">Exporting Data</h5>
        
        <div className="mb-4">
          <div className="flex justify-between text-xs mb-2">
            <span className="text-gray-700 text-xs">Progress:</span>
            <span className="text-[#222fb9] font-medium text-xs">{exportProgress}%</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div 
              className="bg-green-600 h-2 rounded-full transition-all duration-300"
              style={{ width: `${exportProgress}%` }}
            ></div>
          </div>
        </div>
        
        <div className="text-center text-gray-600 mb-4 text-xs">
          {exportStatus}
        </div>
        
        <div className="text-center text-gray-500 text-xs">
          Please wait while we fetch and prepare your data...
        </div>

        {exportProgress === 100 && (
          <div className="mt-4 p-3 bg-green-50 border border-green-200 rounded text-xs">
            <p className="text-green-700 text-xs">Export completed successfully!</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default ExportModal;