import React, { useState, useEffect } from "react";

const FilterBar = ({
  selectedFilter,
  customStartDate,
  customEndDate,
  invalidDateRange,
  dealerSearch,
  selectedDealers,
  isSticky,
  headerRef,
  getFilterLabel,
  onFilterChange,
  onCustomStartDateChange,
  onCustomEndDateChange,
  onDealerSearchChange,
  onValidateCustomDates,
  onApplyCustomDate,
  onResetCustomDate,
  onRefresh,
  refreshingSA,
  dealers,
  filteredDealers,
  isDealerSelected,
  areAllSelected,
  onToggleDealerSelection,
  onToggleSelectAll,
  onClearSelection,
  userRole, // Add this prop: 'GM', 'CEO', or 'DEALER'
}) => {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [initialized, setInitialized] = useState(false);

  // Check if dealer dropdown should be visible (only for GM role)
  const showDealerDropdown = userRole === "GM";

  // Ensure initial selection state is properly set
  useEffect(() => {
    if (!initialized && dealers.length > 0 && selectedDealers.length === 0) {
      // If no dealers are selected but dealers are available, select all by default
      onToggleSelectAll();
      setInitialized(true);
    }
  }, [dealers, selectedDealers, initialized, onToggleSelectAll]);

  const toggleDropdown = () => {
    setDropdownOpen(!dropdownOpen);
  };

  const CustomDateFilter = () => (
    <div className="custom-date-filter flex flex-col sm:flex-row items-start sm:items-center gap-2 bg-gray-50 rounded-lg border border-gray-200 w-full sm:w-auto">
      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2 w-full sm:w-auto">
        <input
          type="date"
          value={customStartDate}
          onChange={(e) => {
            onCustomStartDateChange(e.target.value);
            onValidateCustomDates();
          }}
          className="custom-date px-2 py-1 border border-gray-300 rounded text-sm w-full sm:w-32"
        />
        <span className="text-gray-400 hidden sm:inline">-</span>
        <input
          type="date"
          value={customEndDate}
          onChange={(e) => {
            onCustomEndDateChange(e.target.value);
            onValidateCustomDates();
          }}
          className="custom-date px-2 py-1 border border-gray-300 rounded text-sm w-full sm:w-32"
        />
      </div>
      <div className="flex gap-1 w-full sm:w-auto justify-end sm:justify-start">
        <button
          onClick={onApplyCustomDate}
          disabled={invalidDateRange}
          className="apply-btn px-3 py-1.5 sm:px-2 sm:py-1 bg-[#222fb9] text-white rounded text-xs hover:bg-[#1b258f] disabled:bg-gray-400 disabled:cursor-not-allowed flex-1 sm:flex-none"
        >
          Apply
        </button>
        <button
          onClick={onResetCustomDate}
          className="reset-btn px-3 py-1.5 sm:px-2 sm:py-1 bg-gray-500 text-white rounded text-xs hover:bg-gray-600 flex-1 sm:flex-none"
        >
          Reset
        </button>
      </div>
    </div>
  );

  return (
    <div className="relative ">
      <div className="border border-gray-100 rounded-lg  bg-white mb-0">
        {" "}
        {/* Whole page border */}
        <div
          ref={headerRef}
          className={`filter-bar bg-white transition-all duration-300 rounded-lg ${
            isSticky ? "fixed top-0 left-0 right-0 z-30 shadow-md " : "relative"
          }`}
        >
          <div className="max-w-full mx-auto px-2 sm:px-4">
            <div className="px-2 sm:px-2 py-1">
              {/* Single Row Layout */}
              <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-3 lg:gap-4">
                {/* Left Side - All filters in one row */}
                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 flex-1 w-full lg:w-auto">
                  {/* Filter Message - Full width on mobile */}
                  {selectedFilter && (
                    <div className="filter-message text-sm text-gray-700 whitespace-nowrap flex-shrink-0 w-full sm:w-auto text-center sm:text-left bg-gray-50 px-2 py-1 rounded-lg border border-gray-200">
                      <span className="text-gray-500">
                        Showing results for:{" "}
                      </span>
                      {selectedFilter === "CUSTOM" && (
                        <span className="font-medium">
                          {customStartDate
                            ? new Date(customStartDate).toLocaleDateString()
                            : ""}{" "}
                          -{" "}
                          {customEndDate
                            ? new Date(customEndDate).toLocaleDateString()
                            : ""}
                        </span>
                      )}
                    </div>
                  )}
                  {/* Time Period Filter - Full width on mobile */}
                  <select
                    value={selectedFilter}
                    onChange={(e) => onFilterChange(e.target.value)}
                    className="time-filter w-full sm:w-auto px-3 py-0.5 border border-gray-300 rounded-lg bg-white hover:border-gray-400 focus:border-[#222fb9] focus:ring-1 focus:ring-[#222fb9] outline-none text-sm"
                    disabled={selectedFilter === "CUSTOM" && invalidDateRange}
                  >
                    <option value="DAY">Today</option>
                    <option value="YESTERDAY">Yesterday</option>
                    <option value="WEEK">This Week</option>
                    <option value="LAST_WEEK">Last Week</option>
                    <option value="MTD">This Month</option>
                    <option value="LAST_MONTH">Last Month</option>
                    <option value="QTD">This Quarter</option>
                    <option value="LAST_QUARTER">Last Quarter</option>
                    <option value="SIX_MONTH">Last 6 Months</option>
                    <option value="YTD">This Year</option>
                    <option value="LIFETIME">Lifetime</option>
                    <option value="CUSTOM">Custom Range</option>
                  </select>
                  {/* Custom Date Range */}
                  {selectedFilter === "CUSTOM" && <CustomDateFilter />}

                  {/* Dealer Selection - Only visible for GM role */}
                  {showDealerDropdown && (
                    <div
                      className={`dropdown relative w-full sm:w-auto flex-shrink-0 ${
                        dropdownOpen ? "show" : ""
                      }`}
                    >
                      <button
                        className="dealer-dropdown w-full px-3 py-0.5 border border-gray-300 rounded-lg bg-white hover:border-gray-400 focus:border-[#222fb9] focus:ring-1 focus:ring-[#222fb9] sm:min-w-[210px] flex justify-between items-center text-sm"
                        onClick={toggleDropdown}
                      >
                        <span className="truncate">
                          {selectedDealers.length > 0
                            ? `Dealers (${selectedDealers.length})`
                            : "All Dealers"}
                        </span>

                        {/* SVG Arrow with black color */}
                        <svg
                          className={`ml-2 w-3 h-3 transition-transform text-black ${
                            dropdownOpen ? "rotate-180" : ""
                          }`}
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                          xmlns="http://www.w3.org/2000/svg"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M19 9l-7 7-7-7"
                          />
                        </svg>
                      </button>

                      {dropdownOpen && (
                        <div className="dropdown-menu absolute top-full left-0 right-0 sm:left-auto bg-white border border-gray-300 rounded-lg shadow-lg z-50 mt-1 w-full sm:min-w-[250px] sm:max-w-[30vw]">
                          <div className="p-2 border-b border-gray-200">
                            <input
                              type="text"
                              className="w-full px-3 py-2 border border-gray-300 rounded text-sm focus:border-[#222fb9] focus:ring-1 focus:ring-[#222fb9]"
                              placeholder="Search dealers..."
                              value={dealerSearch}
                              onChange={(e) =>
                                onDealerSearchChange(e.target.value)
                              }
                              onClick={(e) => e.stopPropagation()}
                            />
                          </div>

                          <div className="flex justify-between items-center px-2 py-2 border-b border-gray-200">
                            <label className="flex items-center justify-between text-sm cursor-pointer w-full">
                              <div className="flex items-center">
                                <input
                                  type="checkbox"
                                  className="mr-2 w-4 h-4 text-[#222fb9] rounded focus:ring-[#222fb9]"
                                  checked={areAllSelected()}
                                  onChange={onToggleSelectAll}
                                  onClick={(e) => e.stopPropagation()}
                                />
                                Select All
                              </div>
                              {/* <svg
                                className="w-3 h-3 text-black"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                                xmlns="http://www.w3.org/2000/svg"
                              >
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth={2}
                                  d="M19 9l-7 7-7-7"
                                />
                              </svg> */}
                            </label>
                            <button
                              type="button"
                              className="text-red-600 text-sm cursor-pointer hover:text-red-800 transition-colors ml-4"
                              onClick={(e) => {
                                onClearSelection();
                                e.stopPropagation();
                              }}
                            >
                              Clear
                            </button>
                          </div>

                          <div className="max-h-40 overflow-y-auto">
                            {filteredDealers.length > 0 ? (
                              filteredDealers.map((dealer) => (
                                <div
                                  key={dealer.dealerId}
                                  className="dropdown-item px-3 py-2 cursor-pointer flex items-center border-b border-gray-100 last:border-b-0"
                                  onClick={(e) => e.stopPropagation()}
                                >
                                  <input
                                    type="checkbox"
                                    className="mr-3 w-4 h-4 text-[#222fb9] rounded focus:ring-[#222fb9]"
                                    checked={isDealerSelected(dealer)}
                                    onChange={() =>
                                      onToggleDealerSelection(dealer)
                                    }
                                  />
                                  <span
                                    className="text-sm flex-1 cursor-pointer"
                                    onClick={() =>
                                      onToggleDealerSelection(dealer)
                                    }
                                  >
                                    {dealer.dealerName}
                                  </span>
                                </div>
                              ))
                            ) : (
                              <div className="text-gray-500 text-center py-3 text-sm">
                                No dealers found
                              </div>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* Right Side - Refresh Button */}
                <div className="flex-shrink-0 self-end sm:self-auto">
                  <button
                    className="bg-[#222fb9] text-white hover:bg-gray-300 cursor-pointer px-4 py-1 sm:px-3 sm:py-1 rounded text-sm transition-colors duration-200 flex items-center gap-2 whitespace-nowrap"
                    onClick={onRefresh}
                    disabled={refreshingSA}
                  >
                    <svg
                      className="w-4 h-4"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                      />
                    </svg>
                    <span>Refresh</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Click outside handler for dropdown */}
            {dropdownOpen && (
              <div
                className="fixed inset-0 z-40"
                onClick={() => setDropdownOpen(false)}
              ></div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default FilterBar;
