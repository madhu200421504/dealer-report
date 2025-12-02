import React, { useState, useEffect } from "react";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const FilterBar = ({
  selectedFilter,
  customStartDate,
  customEndDate,
  dealerSearch,
  selectedDealers,
  tempSelectedDealers,
  isSticky,
  headerRef,
  getFilterLabel,
  onFilterChange,
  onCustomStartDateChange,
  onCustomEndDateChange,
  onDealerSearchChange,
  onApplyCustomDate,
  onResetCustomDate,
  onRefresh,
  refreshingSA,
  dealers,
  filteredDealers,
  isDealerTempSelected,
  areAllTempSelected,
  onToggleTempDealerSelection,
  onToggleTempSelectAll,
  onClearTempSelection,
  onApplyDealerSelection,
  onCancelDealerSelection,
  dropdownOpen,
  setDropdownOpen,
}) => {
  const [initialized, setInitialized] = useState(false);
  const [allDealersList, setAllDealersList] = useState([]); // ✅ NEW: Store all dealers

  // ✅ Load all dealers from localStorage on component mount
  useEffect(() => {
    const savedAllDealers = localStorage.getItem("allDealers");
    if (savedAllDealers) {
      setAllDealersList(JSON.parse(savedAllDealers));
      console.log("📋 Loaded all dealers from localStorage:", JSON.parse(savedAllDealers).length);
    }
  }, []);

  // ✅ FIXED: Always show ALL dealers from localStorage
  const dealersToShowInDropdown = dealerSearch.trim() 
    ? allDealersList.filter(dealer => 
        dealer.dealerName?.toLowerCase().includes(dealerSearch.toLowerCase())
      )
    : allDealersList;

  // Ensure initial dealer selection
  useEffect(() => {
    if (!initialized && dealers.length > 0 && tempSelectedDealers.length === 0) {
      onToggleTempSelectAll();
      setInitialized(true);
    }
  }, [dealers, initialized]);

  const toggleDropdown = () => setDropdownOpen(!dropdownOpen);

  // Custom Date Range filter UI
  const CustomDateFilter = () => {
    const isInvalidDateRange =
      customStartDate && customEndDate && customStartDate > customEndDate;

    const handleApply = () => {
      if (isInvalidDateRange) {
        toast.error("End date cannot be before start date", {
          position: "top-right",
          autoClose: 3000,
        });
        return;
      }
      onApplyCustomDate();
    };

    return (
      <div className="custom-date-filter flex flex-col sm:flex-row items-start sm:items-center gap-2 bg-gray-50 px-3 py-2 sm:py-1 rounded-lg border border-gray-200 w-full sm:w-auto">
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2 w-full sm:w-auto">
          <input
            type="date"
            value={customStartDate}
            onChange={(e) => onCustomStartDateChange(e.target.value)}
            className="custom-date px-2 py-1 border border-gray-300 rounded text-sm w-full sm:w-32"
          />
          <span className="text-gray-400 hidden sm:inline">-</span>
          <input
            type="date"
            value={customEndDate}
            onChange={(e) => onCustomEndDateChange(e.target.value)}
            className="custom-date px-2 py-1 border border-gray-300 rounded text-sm w-full sm:w-32"
          />
        </div>

        <div className="flex gap-1 w-full sm:w-auto justify-end sm:justify-start">
          <button
            onClick={handleApply}
            className="apply-btn px-3 py-1.5 sm:px-2 sm:py-1 bg-[#222fb9] text-white rounded text-xs hover:bg-[#1b258f] flex-1 sm:flex-none"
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
  };

  return (
    <div className="relative mx-2 sm:mx-4">
      {/* <ToastContainer /> */}
      <div className="border border-gray-100 rounded-lg m-1 bg-white mb-0">
        <div
          ref={headerRef}
          className={`filter-bar bg-white transition-all duration-300 rounded-lg ${
            isSticky ? "fixed top-0 left-0 right-0 z-30 shadow-md " : "relative"
          }`}
        >
          <div className="max-w-full mx-auto px-2 sm:px-4">
            <div className="px-2 sm:px-2 py-1">
              <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-3 lg:gap-4">
                {/* LEFT SIDE FILTERS */}
                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 flex-1 w-full lg:w-auto">
                  {/* Showing selected filter info */}
                  {selectedFilter && (
                    <div className="filter-message text-sm text-gray-700 whitespace-nowrap flex-shrink-0 w-full sm:w-auto text-center sm:text-left">
                      <span className="text-gray-500">
                        Showing results for:
                      </span>{" "}
                      {/* {selectedFilter === "CUSTOM" ? (
                        <span className="font-medium">
                          {customStartDate
                            ? new Date(customStartDate).toLocaleDateString()
                            : ""}{" "}
                          -{" "}
                          {customEndDate
                            ? new Date(customEndDate).toLocaleDateString()
                            : ""}
                        </span>
                      ) : (
                        <span className="font-medium">
                          {getFilterLabel(selectedFilter)} ({selectedDealers.length} dealers)
                        </span>
                      )} */}
                    </div>
                  )}

                  {selectedFilter === "CUSTOM" && <CustomDateFilter />}

                  {/* Time Filter */}
                  <select
                    value={selectedFilter}
                    onChange={(e) => onFilterChange(e.target.value)}
                    className="time-filter w-full sm:w-auto px-3 py-0.5 border border-gray-300 rounded-lg bg-white hover:border-gray-400 focus:border-[#222fb9] focus:ring-1 focus:ring-[#222fb9] cursor-pointer outline-none sm:min-w-[210px] text-sm"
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

                  {/* Dealer Dropdown */}
                  <div
                    className={`dropdown relative flex-shrink-0 w-full sm:w-auto ${
                      dropdownOpen ? "show" : ""
                    }`}
                  >
                    <button
                      className="dealer-dropdown w-full sm:w-auto px-3 py-0.5 border border-gray-300 rounded-lg bg-white hover:border-gray-400 focus:border-[#222fb9] focus:ring-1 focus:ring-[#222fb9] sm:min-w-[210px] flex justify-between items-center cursor-pointer text-sm"
                      onClick={toggleDropdown}
                    >
                      <span className="truncate">
                        {selectedDealers.length > 0
                          ? `Dealers (${selectedDealers.length})`
                          : "All Dealers"}
                      </span>
                      <i
                        className={`fas fa-chevron-down ml-1 text-[10px] transition-transform ${
                          dropdownOpen ? "rotate-180" : ""
                        }`}
                      ></i>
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
                          <label className="flex items-center justify-between text-sm or-pointercurs w-full">
                            <div className="flex items-center">
                              <input
                                type="checkbox"
                                className="mr-2 w-4 h-4 text-[#222fb9] rounded focus:ring-[#222fb9]"
                                checked={areAllTempSelected()}
                                onChange={onToggleTempSelectAll}
                                onClick={(e) => e.stopPropagation()}
                              />
                              Select All ({tempSelectedDealers.length})
                            </div>
                          </label>
                          <button
                            type="button"
                            className="text-red-600 text-sm cursor-pointer hover:text-red-800 transition-colors ml-4"
                            onClick={(e) => {
                              onClearTempSelection();
                              e.stopPropagation();
                            }}
                          >
                            Clear
                          </button>
                        </div>

                        <div className="max-h-40 overflow-y-auto">
                          {dealersToShowInDropdown.length > 0 ? (
                            dealersToShowInDropdown.map((dealer) => (
                              <div
                                key={dealer.dealerId}
                                className="dropdown-item px-3 py-2  flex items-center border-b border-gray-100 last:border-b-0"
                                onClick={(e) => e.stopPropagation()}
                              >
                                <input
                                  type="checkbox"
                                  className="mr-3 w-4 h-4 text-[#222fb9] cursor-pointer rounded focus:ring-[#222fb9]"
                                  checked={isDealerTempSelected(dealer)}
                                  onChange={() =>
                                    onToggleTempDealerSelection(dealer)
                                  }
                                />
                                <span
                                  className="text-sm flex-1 cursor-pointer"
                                  onClick={() =>
                                    onToggleTempDealerSelection(dealer)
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

                        {/* ✅ Apply and Cancel Buttons */}
                        <div className="flex justify-between p-3 border-t border-gray-200 bg-gray-50">
                          <button
                            onClick={onCancelDealerSelection}
                            className="px-4 py-2 text-sm text-gray-600 hover:text-gray-800 border border-gray-300 rounded hover:bg-gray-100 transition-colors"
                          >
                            Cancel
                          </button>
                          <button
                            onClick={onApplyDealerSelection}
                            className="px-4 py-2 text-sm bg-[#222fb9] text-white rounded hover:bg-[#1b258f] transition-colors"
                          >
                            Apply ({tempSelectedDealers.length})
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* RIGHT SIDE REFRESH */}
                <div className="flex-shrink-0 self-end sm:self-auto">
                  <button
                    className="bg-[#222fb9] text-white hover:bg-gray-300 cursor-pointer px-4 py-1 sm:px-3 sm:py-1 rounded text-sm transition-colors duration-200 flex items-center gap-2 whitespace-nowrap"
                    onClick={onRefresh}
                    disabled={refreshingSA}
                  >
                    Refresh
                  </button>
                </div>
              </div>
            </div>

            {/* Click outside handler */}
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