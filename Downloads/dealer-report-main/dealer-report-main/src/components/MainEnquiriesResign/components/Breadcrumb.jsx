const Breadcrumb = ({ totalRecords, selectedDateRangeMsg, onReset, isResetting }) => {
  return (
    <div className="page-titles px-4 flex justify-between items-center text-xs">
      <ol className="breadcrumb mb-0 flex flex-row items-center text-xs">
        <li className="breadcrumb-item">
          <a className="cursor-auto text-[#222fb9] text-xs">Dashboard</a>
        </li>
        <li className="breadcrumb-item active">
          <a className="cursor-auto font-normal text-[#6e7d8b] text-xs">Lead</a>
        </li>
      </ol>

      <div className="flex items-center gap-4 text-xs">
        <div className="text-[#222fb9] font-medium text-right text-xs">
          Total: {totalRecords}
          {selectedDateRangeMsg && (
            <div className="font-normal text-gray-600 mt-0.5 text-xs">
              {selectedDateRangeMsg}
            </div>
          )}
        </div>
        
        <button 
          className="border border-gray-300 bg-[#222fb9] text-white px-4 py-2 rounded hover:bg-gray-300 hover:text-white transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-xs" 
          onClick={onReset} 
          disabled={isResetting}
        >
          {isResetting ? 'Resetting...' : 'Reset'}
        </button>
      </div>
    </div>
  );
};

export default Breadcrumb;