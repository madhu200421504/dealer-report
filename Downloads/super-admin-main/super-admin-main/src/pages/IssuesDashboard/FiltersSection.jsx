// components/FiltersSection.js
import React, { useMemo } from 'react';
import { Search, RotateCcw, Download, Filter } from 'lucide-react';

const FiltersSection = ({
  filters,
  handleFilterChange,
  resetFilters,
  exportCSV,
  rawData,
  pagination,
  setPagination
}) => {
  // Memoized unique values for better performance
  const filterOptions = useMemo(() => ({
    categories: Array.from(new Set(rawData.map(item => item.category).filter(Boolean))).sort(),
    dealers: Array.from(new Set(rawData.map(item => item.dealer_name).filter(Boolean))).sort(),
    assignees: Array.from(new Set(rawData.map(item => item.assigned_to).filter(Boolean))).sort()
  }), [rawData]);

  const activeFiltersCount = useMemo(() => 
    Object.values(filters).filter(filter => filter !== '').length,
    [filters]
  );

  return (
    <div className="bg-white rounded-lg shadow-sm p-1 mx-2 mb-0">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-3 items-end">
        
        {/* Search */}
        <div className="relative group">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-3 h-3 text-[#222fb9] transition-colors" />
          <input
            type="text"
            placeholder="Search issues..."
            value={filters.q}
            onChange={(e) => handleFilterChange('q', e.target.value)}
            className="w-full pl-9 pr-3 py-2 rounded-lg bg-white text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#222fb9] focus:border-transparent transition-all duration-200 border border-gray-200 text-sm"
          />
        </div>

        {/* Category */}
        <div className="relative group">
          <select
            value={filters.category}
            onChange={(e) => handleFilterChange('category', e.target.value)}
            className="w-full px-3 py-2 rounded-lg bg-white text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#222fb9] focus:border-transparent transition-all duration-200 border border-gray-200 text-sm appearance-none cursor-pointer"
          >
            <option value="">All Categories</option>
            {filterOptions.categories.map((cat) => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
          <div className="absolute right-2 top-1/2 transform -translate-y-1/2 pointer-events-none">
            <div className="w-1.5 h-1.5 border-r-2 border-b-2 border-[#222fb9] transform rotate-45"></div>
          </div>
        </div>

        {/* Dealer */}
        <div className="relative group">
          <select
            value={filters.dealer}
            onChange={(e) => handleFilterChange('dealer', e.target.value)}
            className="w-full px-3 py-2 rounded-lg bg-white text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#222fb9] focus:border-transparent transition-all duration-200 border border-gray-200 text-sm appearance-none cursor-pointer"
          >
            <option value="">All Dealers</option>
            {filterOptions.dealers.map((dealer) => (
              <option key={dealer} value={dealer}>{dealer}</option>
            ))}
          </select>
          <div className="absolute right-2 top-1/2 transform -translate-y-1/2 pointer-events-none">
            <div className="w-1.5 h-1.5 border-r-2 border-b-2 border-[#222fb9] transform rotate-45"></div>
          </div>
        </div>

        {/* Status */}
        <div className="relative group">
          <select
            value={filters.status}
            onChange={(e) => handleFilterChange('status', e.target.value)}
            className="w-full px-3 py-2 rounded-lg bg-white text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#222fb9] focus:border-transparent transition-all duration-200 border border-gray-200 text-sm appearance-none cursor-pointer"
          >
            <option value="">All Status</option>
            <option value="open">Open</option>
            <option value="closed">Closed</option>
            <option value="in_progress">In Progress</option>
          </select>
          <div className="absolute right-2 top-1/2 transform -translate-y-1/2 pointer-events-none">
            <div className="w-1.5 h-1.5 border-r-2 border-b-2 border-[#222fb9] transform rotate-45"></div>
          </div>
        </div>

        {/* Priority */}
        <div className="relative group">
          <select
            value={filters.priority}
            onChange={(e) => handleFilterChange('priority', e.target.value)}
            className="w-full px-3 py-2 rounded-lg bg-white text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#222fb9] focus:border-transparent transition-all duration-200 border border-gray-200 text-sm appearance-none cursor-pointer"
          >
            <option value="">All Priorities</option>
            <option value="High">High</option>
            <option value="Medium">Medium</option>
            <option value="Low">Low</option>
          </select>
          <div className="absolute right-2 top-1/2 transform -translate-y-1/2 pointer-events-none">
            <div className="w-1.5 h-1.5 border-r-2 border-b-2 border-[#222fb9] transform rotate-45"></div>
          </div>
        </div>

        {/* Type */}
        <div className="relative group">
          <select
            value={filters.type}
            onChange={(e) => handleFilterChange('type', e.target.value)}
            className="w-full px-3 py-2 rounded-lg bg-white text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#222fb9] focus:border-transparent transition-all duration-200 border border-gray-200 text-sm appearance-none cursor-pointer"
          >
            <option value="">All Types</option>
            <option value="Bug">Bug</option>
            <option value="Clarification">Clarification</option>
            <option value="Feedback">Feedback</option>
            <option value="Enhancement">Enhancement</option>
          </select>
          <div className="absolute right-2 top-1/2 transform -translate-y-1/2 pointer-events-none">
            <div className="w-1.5 h-1.5 border-r-2 border-b-2 border-[#222fb9] transform rotate-45"></div>
          </div>
        </div>

        {/* Second Row */}
        
        {/* Assignee */}
        <div className="relative group">
          <select
            value={filters.assignee}
            onChange={(e) => handleFilterChange('assignee', e.target.value)}
            className="w-full px-3 py-2 rounded-lg bg-white text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#222fb9] focus:border-transparent transition-all duration-200 border border-gray-200 text-sm appearance-none cursor-pointer"
          >
            <option value="">All Assignees</option>
            {filterOptions.assignees.map((assignee) => (
              <option key={assignee} value={assignee}>{assignee}</option>
            ))}
          </select>
          <div className="absolute right-2 top-1/2 transform -translate-y-1/2 pointer-events-none">
            <div className="w-1.5 h-1.5 border-r-2 border-b-2 border-[#222fb9] transform rotate-45"></div>
          </div>
        </div>

        {/* Date From */}
        <div className="group">
          <label className="block text-xs font-medium text-gray-600 mb-1">From Date</label>
          <input
            type="date"
            value={filters.from}
            onChange={(e) => handleFilterChange('from', e.target.value)}
            className="w-full px-3 py-2 rounded-lg bg-white text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#222fb9] focus:border-transparent transition-all duration-200 border border-gray-200 text-sm"
          />
        </div>

        {/* Date To */}
        <div className="group">
          <label className="block text-xs font-medium text-gray-600 mb-1">To Date</label>
          <input
            type="date"
            value={filters.to}
            onChange={(e) => handleFilterChange('to', e.target.value)}
            className="w-full px-3 py-2 rounded-lg bg-white text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#222fb9] focus:border-transparent transition-all duration-200 border border-gray-200 text-sm"
          />
        </div>

        {/* Show per page */}
        <div>
          <div className="flex items-center gap-2 bg-white px-3 py-2 rounded-lg border border-gray-200 focus-within:ring-2 focus-within:ring-[#222fb9] focus-within:border-transparent transition-all duration-200">
            <label className="text-xs font-medium text-gray-700 whitespace-nowrap">
              Show:
            </label>
            <select
              value={pagination.pageSize}
              onChange={(e) =>
                setPagination((prev) => ({
                  ...prev,
                  pageSize: parseInt(e.target.value),
                  currentPage: 1,
                }))
              }
              className="px-2 py-1 border border-gray-200 rounded-md bg-white text-gray-800 focus:outline-none text-xs font-medium"
            >
              <option value="10">10</option>
              <option value="20">20</option>
              <option value="50">50</option>
              <option value="100">100</option>
              <option value="500">500</option>
            </select>
          </div>
        </div>

        {/* Reset Filters Button */}
        <div>
          <button
            onClick={resetFilters}
            className="w-full inline-flex items-center justify-center gap-1 px-3 py-2 rounded-lg bg-orange-50 text-orange-700 border border-orange-200 transition-all duration-200 font-medium text-sm hover:bg-orange-100 hover:border-orange-300 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:ring-opacity-50"
          >
            <RotateCcw className="w-3 h-3" />
            <span className="hidden sm:inline">Reset</span>
          </button>
        </div>

        {/* Export CSV Button */}
        <div>
          <button
            onClick={exportCSV}
            className="w-full inline-flex items-center justify-center gap-1 px-3 py-2 rounded-lg bg-green-50 text-green-700 border border-green-200 transition-all duration-200 font-medium text-sm hover:bg-green-100 hover:border-green-300 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-opacity-50"
          >
            <Download className="w-3 h-3" />
            <span className="hidden sm:inline">Export</span>
          </button>
        </div>
      </div>

      {/* Active Filters Indicator */}
      <div className="mt-3 pt-3 border-t border-gray-100">
        <div className="flex items-center gap-2 text-xs">
          <div className={`w-2 h-2 rounded-full ${activeFiltersCount > 0 ? 'bg-[#222fb9]' : 'bg-gray-300'}`}></div>
          <span className="text-gray-600">
            {activeFiltersCount > 0 
              ? `${activeFiltersCount} active filter${activeFiltersCount !== 1 ? 's' : ''}` 
              : 'No filters applied'
            }
          </span>
        </div>
      </div>
    </div>
  );
};

export default FiltersSection;