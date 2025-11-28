const DateFilterPopup = ({
  startDate,
  endDate,
  onStartDateChange,
  onEndDateChange,
  onClose,
  onApply,
  isLoading
}) => {
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white p-6 rounded-xl relative w-96 shadow-lg text-xs">
        <button 
          className="absolute top-3 right-3 text-2xl bg-transparent border-none cursor-pointer text-gray-500 hover:text-gray-700"
          onClick={onClose}
        >
          &times;
        </button>
        
        <h5 className="mb-4 font-bold text-xs">Select Date Range</h5>
        
        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-2 text-xs">Start Date</label>
          <input 
            type="date" 
            className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:border-[#222fb9] text-xs" 
            value={startDate}
            onChange={(e) => onStartDateChange(e.target.value)}
          />
        </div>
        
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-2 text-xs">End Date</label>
          <input 
            type="date" 
            className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:border-[#222fb9] text-xs" 
            value={endDate}
            onChange={(e) => onEndDateChange(e.target.value)}
          />
        </div>
        
        <div className="flex justify-end gap-3 text-xs">
          <button 
            className="bg-white border border-[#222fb9] text-[#222fb9] px-4 py-2 rounded hover:bg-gray-50 transition-colors text-xs"
            onClick={onClose}
          >
            Cancel
          </button>
          <button 
            className="bg-[#222fb9] text-white px-4 py-2 rounded hover:bg-[#1b26a0] transition-colors text-xs"
            onClick={onApply}
          >
            Apply
          </button>
        </div>
        
        {isLoading && (
          <div className="absolute inset-0 bg-white bg-opacity-70 flex justify-center items-center rounded-xl">
            <div className="w-8 h-8 border-4 border-gray-300 border-t-[#222fb9] rounded-full animate-spin"></div>
          </div>
        )}
      </div>
    </div>
  );
};

export default DateFilterPopup;