const Pagination = ({ pageNumber, totalPages, onPageChange, getPaginationRange }) => {
  return (
    <div className="flex gap-1 flex-wrap justify-center text-xs">
      <button 
        className={`px-3 py-2 border rounded text-xs ${
          pageNumber === 1 
            ? 'bg-gray-100 text-gray-400 cursor-not-allowed' 
            : 'border-gray-300 text-gray-700 hover:bg-[#222fb9] hover:text-white hover:border-[#222fb9] transition-colors'
        }`}
        onClick={() => onPageChange(pageNumber - 1)}
        disabled={pageNumber === 1}
      >
        Previous
      </button>
      
      {getPaginationRange().map((page, index) => (
        <button
          key={index}
          className={`px-3 py-2 border rounded text-xs ${
            pageNumber === page 
              ? 'bg-[#222fb9] text-white border-[#222fb9]' 
              : page === '...' 
                ? 'bg-gray-100 text-gray-400 cursor-default' 
                : 'border-gray-300 text-gray-700 hover:bg-[#222fb9] hover:text-white hover:border-[#222fb9] transition-colors'
          }`}
          onClick={() => typeof page === 'number' && onPageChange(page)}
          disabled={page === '...'}
        >
          {page}
        </button>
      ))}
      
      <button 
        className={`px-3 py-2 border rounded text-xs ${
          pageNumber === totalPages 
            ? 'bg-gray-100 text-gray-400 cursor-not-allowed' 
            : 'border-gray-300 text-gray-700 hover:bg-[#222fb9] hover:text-white hover:border-[#222fb9] transition-colors'
        }`}
        onClick={() => onPageChange(pageNumber + 1)}
        disabled={pageNumber === totalPages}
      >
        Next
      </button>
    </div>
  );
};

export default Pagination;