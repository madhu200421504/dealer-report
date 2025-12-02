// components/PaginationSection.js
import React from 'react';
import { ChevronsLeft, ChevronLeft, ChevronRight, ChevronsRight, MoreHorizontal } from 'lucide-react';

const PaginationSection = ({
  pagination,
  totalPages,
  goToPage
}) => {
  const getPageNumbers = () => {
    const pages = [];
    const maxVisible = 5;
    const current = pagination.currentPage;
    const total = totalPages;

    if (total <= maxVisible) {
      for (let i = 1; i <= total; i++) {
        pages.push(i);
      }
    } else {
      pages.push(1);

      let start = Math.max(2, current - 1);
      let end = Math.min(total - 1, current + 1);

      if (current <= 3) {
        end = 3;
      }

      if (current >= total - 2) {
        start = total - 2;
      }

      if (start > 2) {
        pages.push('ellipsis-start');
      }

      for (let i = start; i <= end; i++) {
        pages.push(i);
      }

      if (end < total - 1) {
        pages.push('ellipsis-end');
      }

      if (total > 1) {
        pages.push(total);
      }
    }

    return pages;
  };

  return (
    <div className="bg-white rounded-lg border border-gray-200 mx-2 p-3">
      {/* Pagination Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        {/* Page Info */}
        <div className="text-center sm:text-left">
          <div className="inline-flex items-center gap-1 bg-white px-2 py-1 rounded-md border border-gray-200 text-xs">
            <span className="text-gray-600">Page</span>
            <span className="font-bold text-[#222fb9]">{pagination.currentPage}</span>
            <span className="text-gray-500">of</span>
            <span className="font-bold text-gray-900">{totalPages || 1}</span>
          </div>
        </div>

        {/* Pagination Buttons */}
        <div className="flex items-center gap-1 justify-center sm:justify-end">
          {/* First Page */}
          <button
            onClick={() => goToPage(1)}
            disabled={pagination.currentPage === 1}
            className="inline-flex items-center p-2 border border-gray-300 rounded-md bg-white text-gray-700 disabled:opacity-30 disabled:cursor-not-allowed hover:bg-[#222fb9]/5 hover:border-[#222fb9] transition-all duration-200"
            title="First Page"
          >
            <ChevronsLeft className="w-3 h-3" />
          </button>

          {/* Previous Page */}
          <button
            onClick={() => goToPage(pagination.currentPage - 1)}
            disabled={pagination.currentPage === 1}
            className="inline-flex items-center p-2 border border-gray-300 rounded-md bg-white text-gray-700 disabled:opacity-30 disabled:cursor-not-allowed hover:bg-[#222fb9]/5 hover:border-[#222fb9] transition-all duration-200"
            title="Previous Page"
          >
            <ChevronLeft className="w-3 h-3" />
          </button>

          {/* Page Numbers with Ellipsis */}
          <div className="flex items-center gap-0.5 mx-1">
            {getPageNumbers().map((pageNum, index) => (
              <React.Fragment key={index}>
                {pageNum === 'ellipsis-start' || pageNum === 'ellipsis-end' ? (
                  <span className="px-1 py-1 text-gray-400">
                    <MoreHorizontal className="w-3 h-3" />
                  </span>
                ) : (
                  <button
                    onClick={() => goToPage(pageNum)}
                    className={`relative px-2 py-1 rounded-md text-xs font-medium min-w-[32px] transition-all duration-200 ${
                      pagination.currentPage === pageNum
                        ? 'bg-[#222fb9] text-white border border-[#222fb9]'
                        : 'bg-white text-gray-700 border border-gray-300 hover:bg-[#222fb9]/5 hover:border-[#222fb9] hover:text-[#222fb9]'
                    }`}
                  >
                    {pageNum}
                  </button>
                )}
              </React.Fragment>
            ))}
          </div>

          {/* Next Page */}
          <button
            onClick={() => goToPage(pagination.currentPage + 1)}
            disabled={pagination.currentPage === totalPages || totalPages === 0}
            className="inline-flex items-center p-2 border border-gray-300 rounded-md bg-white text-gray-700 disabled:opacity-30 disabled:cursor-not-allowed hover:bg-[#222fb9]/5 hover:border-[#222fb9] transition-all duration-200"
            title="Next Page"
          >
            <ChevronRight className="w-3 h-3" />
          </button>

          {/* Last Page */}
          <button
            onClick={() => goToPage(totalPages)}
            disabled={pagination.currentPage === totalPages || totalPages === 0}
            className="inline-flex items-center p-2 border border-gray-300 rounded-md bg-white text-gray-700 disabled:opacity-30 disabled:cursor-not-allowed hover:bg-[#222fb9]/5 hover:border-[#222fb9] transition-all duration-200"
            title="Last Page"
          >
            <ChevronsRight className="w-3 h-3" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default PaginationSection;