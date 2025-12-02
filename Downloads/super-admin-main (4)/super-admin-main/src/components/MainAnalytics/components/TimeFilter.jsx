// components/TimeFilter.js - With sticky behavior like FilterBar
import React, { useState, useEffect, useRef } from "react";
import { ChevronDown, Search, Filter, RefreshCw } from "lucide-react";

const TimeFilter = ({
  currentFilter,
  onFilterChange,
  currentDealerFilter,
  onDealerFilterChange,
  currentCategoryFilter,
  onCategoryFilterChange,
  dealers = [],
  categories = [],
  customStartDate,
  customEndDate,
  invalidDateRange,
  onCustomStartDateChange,
  onCustomEndDateChange,
  onValidateCustomDates,
  onApplyCustomDate,
  onResetCustomDate,
  onRefresh,
  refreshingSA,
}) => {
  const timeFilters = [
    { value: "DAY", label: "Today" },
    { value: "YESTERDAY", label: "Yesterday" },
    { value: "WEEK", label: "This Week" },
    { value: "LAST_WEEK", label: "Last Week" },
    { value: "MTD", label: "This Month" },
    { value: "LAST_MONTH", label: "Last Month" },
    { value: "QTD", label: "This Quarter" },
    { value: "LAST_QUARTER", label: "Last Quarter" },
    { value: "SIX_MONTH", label: "Last 6 Months" },
    { value: "YTD", label: "This Year" },
    { value: "LIFETIME", label: "Lifetime" },
    { value: "CUSTOM", label: "Custom Range" },
  ];

  const [searchTerm, setSearchTerm] = useState("");
  const [categorySearchTerm, setCategorySearchTerm] = useState("");
  const [filteredDealers, setFilteredDealers] = useState([]);
  const [filteredCategories, setFilteredCategories] = useState([]);
  const [isDealerDropdownOpen, setIsDealerDropdownOpen] = useState(false);
  const [isCategoryDropdownOpen, setIsCategoryDropdownOpen] = useState(false);
  const [isSticky, setIsSticky] = useState(false);
  const headerRef = useRef(null);

  // Get all dealer IDs
  const allDealerIds = dealers.map((dealer) => dealer.id);
  // Get all category subcategories
  const allCategorySubcategories = categories.map(
    (category) => category.subcategory
  );

  // Sticky header effect - similar to FilterBar
  useEffect(() => {
    const handleScroll = () => {
      const scrollTop =
        window.pageYOffset || document.documentElement.scrollTop;
      // Adjust threshold as needed
      setIsSticky(scrollTop > 100);
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Filter dealers based on search term
  useEffect(() => {
    if (searchTerm) {
      const filtered = dealers.filter(
        (dealer) =>
          dealer.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          dealer.location.toLowerCase().includes(searchTerm.toLowerCase())
      );
      setFilteredDealers(filtered);
    } else {
      setFilteredDealers(dealers);
    }
  }, [searchTerm, dealers]);

  // Filter categories based on search term
  useEffect(() => {
    if (categorySearchTerm) {
      const filtered = categories.filter((category) =>
        category.subcategory
          .toLowerCase()
          .includes(categorySearchTerm.toLowerCase())
      );
      setFilteredCategories(filtered);
    } else {
      setFilteredCategories(categories);
    }
  }, [categorySearchTerm, categories]);

  const handleDealerSelect = (dealerId) => {
    const currentFilters = Array.isArray(currentDealerFilter)
      ? currentDealerFilter
      : [];

    if (currentFilters.includes(dealerId)) {
      const newFilters = currentFilters.filter((id) => id !== dealerId);
      onDealerFilterChange(newFilters);
    } else {
      const newFilters = [...currentFilters, dealerId];
      onDealerFilterChange(newFilters);
    }
    setSearchTerm("");
  };

  const handleCategorySelect = (categorySubcategory) => {
    const currentFilters = Array.isArray(currentCategoryFilter)
      ? currentCategoryFilter
      : [];

    if (currentFilters.includes(categorySubcategory)) {
      const newFilters = currentFilters.filter(
        (item) => item !== categorySubcategory
      );
      onCategoryFilterChange(newFilters);
    } else {
      const newFilters = [...currentFilters, categorySubcategory];
      onCategoryFilterChange(newFilters);
    }
    setCategorySearchTerm("");
  };

  const handleSelectAllDealers = () => {
    const currentFilters = Array.isArray(currentDealerFilter)
      ? currentDealerFilter
      : [];
    if (currentFilters.length === allDealerIds.length) {
      onDealerFilterChange([]);
    } else {
      onDealerFilterChange(allDealerIds);
    }
  };

  const handleSelectAllCategories = () => {
    const currentFilters = Array.isArray(currentCategoryFilter)
      ? currentCategoryFilter
      : [];
    if (currentFilters.length === allCategorySubcategories.length) {
      onCategoryFilterChange([]);
    } else {
      onCategoryFilterChange(allCategorySubcategories);
    }
  };

  const handleClearDealerFilter = () => {
    onDealerFilterChange([]);
    setSearchTerm("");
    setIsDealerDropdownOpen(false);
  };

  const handleClearCategoryFilter = () => {
    onCategoryFilterChange([]);
    setCategorySearchTerm("");
    setIsCategoryDropdownOpen(false);
  };

  const getSelectedDealerName = () => {
    const currentFilters = Array.isArray(currentDealerFilter)
      ? currentDealerFilter
      : [];

    if (!currentFilters || currentFilters.length === 0) return "All Dealers";
    if (currentFilters.length === allDealerIds.length) return "All Dealers";
    if (currentFilters.length === 1) {
      const selectedDealer = dealers.find((d) => d.id === currentFilters[0]);
      return selectedDealer ? selectedDealer.name : "1 Dealer";
    }
    return `${currentFilters.length} Dealers`;
  };

  const getSelectedCategoryName = () => {
    const currentFilters = Array.isArray(currentCategoryFilter)
      ? currentCategoryFilter
      : [];

    if (!currentFilters || currentFilters.length === 0) return "All Categories";
    if (currentFilters.length === allCategorySubcategories.length)
      return "All Categories";
    if (currentFilters.length === 1) return "1 Category";
    return `${currentFilters.length} Categories`;
  };

  const isDealerSelected = (dealerId) => {
    const currentFilters = Array.isArray(currentDealerFilter)
      ? currentDealerFilter
      : [];
    if (currentFilters.length === 0) return true;
    return currentFilters.includes(dealerId);
  };

  const isCategorySelected = (categorySubcategory) => {
    const currentFilters = Array.isArray(currentCategoryFilter)
      ? currentCategoryFilter
      : [];
    if (currentFilters.length === 0) return true;
    return currentFilters.includes(categorySubcategory);
  };

  const isAllDealersSelected = () => {
    const currentFilters = Array.isArray(currentDealerFilter)
      ? currentDealerFilter
      : [];
    if (currentFilters.length === 0) return true;
    return currentFilters.length === allDealerIds.length;
  };

  const isAllCategoriesSelected = () => {
    const currentFilters = Array.isArray(currentCategoryFilter)
      ? currentCategoryFilter
      : [];
    if (currentFilters.length === 0) return true;
    return currentFilters.length === allCategorySubcategories.length;
  };

  // Fixed refresh handler - prevents default behavior
  const handleRefresh = (e) => {
    e.preventDefault(); // Prevent form submission or navigation
    e.stopPropagation(); // Stop event bubbling

    if (onRefresh) {
      onRefresh();
    }
  };

  const CustomDateFilter = () => (
    <div className="custom-date-filter flex flex-col sm:flex-row items-start sm:items-center gap-2 bg-gray-50 px-2 py-1 rounded border border-gray-200 text-xs">
      <div className="flex items-center gap-1">
        <input
          type="date"
          value={customStartDate}
          onChange={(e) => {
            onCustomStartDateChange(e.target.value);
            onValidateCustomDates();
          }}
          className="custom-date px-1 py-0.5 border border-gray-300 rounded w-24"
        />
        <span className="text-gray-400">-</span>
        <input
          type="date"
          value={customEndDate}
          onChange={(e) => {
            onCustomEndDateChange(e.target.value);
            onValidateCustomDates();
          }}
          className="custom-date px-1 py-0.5 border border-gray-300 rounded w-24"
        />
      </div>
      <div className="flex gap-1">
        <button
          onClick={onApplyCustomDate}
          disabled={invalidDateRange}
          className="apply-btn px-2 py-1 bg-[#222fb9] text-white rounded hover:bg-[#1b258f] disabled:bg-gray-400 disabled:cursor-not-allowed text-xs"
        >
          Apply
        </button>
        <button
          onClick={onResetCustomDate}
          className="reset-btn px-2 py-1 bg-gray-500 text-white rounded hover:bg-gray-600 text-xs"
        >
          Reset
        </button>
      </div>
    </div>
  );

  return (
    <div className="relative mx-2 sm:mx-4">
      <div className="border border-gray-100 rounded-lg m-1 bg-white mb-0">
        <div
          ref={headerRef}
          className={`filter-bar bg-white transition-all duration-300 rounded-lg ${
            isSticky ? "fixed top-0 left-0 right-0 z-30 shadow-md" : "relative"
          }`}
        >
          <div className="max-w-full mx-auto px-2 sm:px-4">
            <div className="px-2 sm:px-2 py-1">
              {/* Mobile: Stacked layout, Desktop: Single row */}
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 sm:gap-3">
                {/* Left Side - Filters */}
                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2 sm:gap-3 flex-1 w-full sm:w-auto">
                  {/* Time Filter with Label - Mobile: Full width, Desktop: Auto */}
                  <div className="flex items-center gap-2 w-full sm:w-auto">
                    <span className="text-gray-500 text-xs sm:text-sm whitespace-nowrap hidden sm:inline">
                      Showing:
                    </span>
                    <select
                      value={currentFilter}
                      onChange={(e) => onFilterChange(e.target.value)}
                      className="time-filter px-2 py-1 border border-gray-300 rounded bg-white hover:border-gray-400 focus:border-[#222fb9] focus:ring-1 focus:ring-[#222fb9] outline-none text-xs w-full sm:w-32"
                    >
                      {timeFilters.map((filter) => (
                        <option key={filter.value} value={filter.value}>
                          {filter.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Custom Date Range */}
                  {currentFilter === "CUSTOM" && (
                    <div className="w-full sm:w-auto">
                      <CustomDateFilter />
                    </div>
                  )}

                  {/* Dealer Selection - Mobile: Full width, Desktop: Auto */}
                  <div className="relative w-full sm:w-auto">
                    <button
                      type="button"
                      onClick={() =>
                        setIsDealerDropdownOpen(!isDealerDropdownOpen)
                      }
                      className="dealer-dropdown px-2 py-1 border border-gray-300 rounded bg-white hover:border-gray-400 focus:border-[#222fb9] focus:ring-1 focus:ring-[#222fb9] text-xs w-full sm:w-32 flex justify-between items-center"
                    >
                      <span className="truncate flex items-center gap-1">
                        <Filter className="w-3 h-3 text-gray-400" />
                        <span className="hidden sm:inline">
                          {getSelectedDealerName()}
                        </span>
                        <span className="sm:hidden">Dealers</span>
                      </span>
                      <ChevronDown
                        className={`w-3 h-3 text-gray-400 transition-transform ${
                          isDealerDropdownOpen ? "rotate-180" : ""
                        }`}
                      />
                    </button>

                    {isDealerDropdownOpen && (
                      <div className="dropdown-menu absolute top-full left-0 right-0 bg-white border border-gray-300 rounded shadow-lg z-50 mt-1 max-h-60 overflow-y-auto">
                        <div className="p-1 border-b border-gray-200">
                          <div className="relative">
                            <Search className="w-3 h-3 absolute left-2 top-1/2 transform -translate-y-1/2 text-gray-400" />
                            <input
                              type="text"
                              placeholder="Search dealers..."
                              value={searchTerm}
                              onChange={(e) => setSearchTerm(e.target.value)}
                              className="pl-6 pr-2 py-1 w-full border border-gray-300 rounded text-xs focus:border-[#222fb9] focus:ring-1 focus:ring-[#222fb9]"
                              autoFocus
                            />
                          </div>
                        </div>

                        <div
                          className="dropdown-item px-2 py-1 cursor-pointer flex items-center border-b border-gray-100 hover:bg-gray-50"
                          onClick={handleSelectAllDealers}
                        >
                          <div
                            className={`w-3 h-3 border border-gray-300 rounded flex items-center justify-center mr-2 ${
                              isAllDealersSelected()
                                ? "bg-[#222fb9] border-[#222fb9]"
                                : ""
                            }`}
                          >
                            {isAllDealersSelected() && (
                              <svg
                                className="w-2 h-2 text-white"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                              >
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth={3}
                                  d="M5 13l4 4L19 7"
                                />
                              </svg>
                            )}
                          </div>
                          <span className="text-xs font-medium">
                            All Dealers
                          </span>
                          <span className="text-xs text-gray-500 ml-1">
                            ({allDealerIds.length})
                          </span>
                        </div>

                        {!isAllDealersSelected() && (
                          <div className="px-2 py-1 border-b border-gray-200">
                            <button
                              onClick={handleClearDealerFilter}
                              className="w-full text-center text-red-600 text-xs cursor-pointer hover:text-red-800 transition-colors"
                            >
                              Clear (
                              {isAllDealersSelected()
                                ? allDealerIds.length
                                : currentDealerFilter.length}
                              )
                            </button>
                          </div>
                        )}

                        <div className="max-h-32 overflow-y-auto">
                          {filteredDealers.length > 0 ? (
                            filteredDealers.map((dealer) => (
                              <div
                                key={dealer.id}
                                className="dropdown-item px-2 py-1 cursor-pointer flex items-center border-b border-gray-100 last:border-b-0 hover:bg-gray-50"
                                onClick={() => handleDealerSelect(dealer.id)}
                              >
                                <div
                                  className={`w-3 h-3 border border-gray-300 rounded flex items-center justify-center mr-2 ${
                                    isDealerSelected(dealer.id)
                                      ? "bg-[#222fb9] border-[#222fb9]"
                                      : ""
                                  }`}
                                >
                                  {isDealerSelected(dealer.id) && (
                                    <svg
                                      className="w-2 h-2 text-white"
                                      fill="none"
                                      stroke="currentColor"
                                      viewBox="0 0 24 24"
                                    >
                                      <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth={3}
                                        d="M5 13l4 4L19 7"
                                      />
                                    </svg>
                                  )}
                                </div>
                                <span className="text-xs flex-1 cursor-pointer text-left">
                                  <div className="font-medium truncate">
                                    {dealer.name}
                                  </div>
                                  <div className="text-gray-500 truncate">
                                    {dealer.location}
                                  </div>
                                </span>
                              </div>
                            ))
                          ) : (
                            <div className="text-gray-500 text-center py-2 text-xs">
                              No dealers found
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Category Selection - Mobile: Full width, Desktop: Auto */}
                  <div className="relative w-full sm:w-auto">
                    <button
                      type="button"
                      onClick={() =>
                        setIsCategoryDropdownOpen(!isCategoryDropdownOpen)
                      }
                      className="category-dropdown px-2 py-1 border border-gray-300 rounded bg-white hover:border-gray-400 focus:border-[#222fb9] focus:ring-1 focus:ring-[#222fb9] text-xs w-full sm:w-32 flex justify-between items-center"
                    >
                      <span className="truncate flex items-center gap-1">
                        <Filter className="w-3 h-3 text-gray-400" />
                        <span className="hidden sm:inline">
                          {getSelectedCategoryName()}
                        </span>
                        <span className="sm:hidden">Categories</span>
                      </span>
                      <ChevronDown
                        className={`w-3 h-3 text-gray-400 transition-transform ${
                          isCategoryDropdownOpen ? "rotate-180" : ""
                        }`}
                      />
                    </button>

                    {isCategoryDropdownOpen && (
                      <div className="dropdown-menu absolute top-full left-0 right-0 bg-white border border-gray-300 rounded shadow-lg z-50 mt-1 max-h-60 overflow-y-auto">
                        <div className="p-1 border-b border-gray-200">
                          <div className="relative">
                            <Search className="w-3 h-3 absolute left-2 top-1/2 transform -translate-y-1/2 text-gray-400" />
                            <input
                              type="text"
                              placeholder="Search categories..."
                              value={categorySearchTerm}
                              onChange={(e) =>
                                setCategorySearchTerm(e.target.value)
                              }
                              className="pl-6 pr-2 py-1 w-full border border-gray-300 rounded text-xs focus:border-[#222fb9] focus:ring-1 focus:ring-[#222fb9]"
                              autoFocus
                            />
                          </div>
                        </div>

                        <div
                          className="dropdown-item px-2 py-1 cursor-pointer flex items-center border-b border-gray-100 hover:bg-gray-50"
                          onClick={handleSelectAllCategories}
                        >
                          <div
                            className={`w-3 h-3 border border-gray-300 rounded flex items-center justify-center mr-2 ${
                              isAllCategoriesSelected()
                                ? "bg-[#222fb9] border-[#222fb9]"
                                : ""
                            }`}
                          >
                            {isAllCategoriesSelected() && (
                              <svg
                                className="w-2 h-2 text-white"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                              >
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth={3}
                                  d="M5 13l4 4L19 7"
                                />
                              </svg>
                            )}
                          </div>
                          <span className="text-xs font-medium">
                            All Categories
                          </span>
                          <span className="text-xs text-gray-500 ml-1">
                            ({allCategorySubcategories.length})
                          </span>
                        </div>

                        {!isAllCategoriesSelected() && (
                          <div className="px-2 py-1 border-b border-gray-200">
                            <button
                              onClick={handleClearCategoryFilter}
                              className="w-full text-center text-red-600 text-xs cursor-pointer hover:text-red-800 transition-colors"
                            >
                              Clear (
                              {isAllCategoriesSelected()
                                ? allCategorySubcategories.length
                                : currentCategoryFilter.length}
                              )
                            </button>
                          </div>
                        )}

                        <div className="max-h-32 overflow-y-auto">
                          {filteredCategories.length > 0 ? (
                            filteredCategories.map((category) => (
                              <div
                                key={category.subcategory}
                                className="dropdown-item px-2 py-1 cursor-pointer flex items-center border-b border-gray-100 last:border-b-0 hover:bg-gray-50"
                                onClick={() =>
                                  handleCategorySelect(category.subcategory)
                                }
                              >
                                <div
                                  className={`w-3 h-3 border border-gray-300 rounded flex items-center justify-center mr-2 ${
                                    isCategorySelected(category.subcategory)
                                      ? "bg-[#222fb9] border-[#222fb9]"
                                      : ""
                                  }`}
                                >
                                  {isCategorySelected(category.subcategory) && (
                                    <svg
                                      className="w-2 h-2 text-white"
                                      fill="none"
                                      stroke="currentColor"
                                      viewBox="0 0 24 24"
                                    >
                                      <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth={3}
                                        d="M5 13l4 4L19 7"
                                      />
                                    </svg>
                                  )}
                                </div>
                                <span className="text-xs flex-1 cursor-pointer text-left">
                                  <div className="font-medium truncate">
                                    {category.subcategory}
                                  </div>
                                  <div className="text-gray-500">
                                    {category.count} cases
                                  </div>
                                </span>
                              </div>
                            ))
                          ) : (
                            <div className="text-gray-500 text-center py-2 text-xs">
                              No categories found
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Refresh Button - Mobile: Full width, Desktop: Auto */}
                <div className="flex-shrink-0 w-full sm:w-auto">
                  <button
                    type="button"
                    className="bg-[#222fb9] text-white hover:bg-[#1b258f] cursor-pointer px-3 py-1 rounded text-xs transition-colors duration-200 flex items-center gap-1 justify-center w-full sm:w-auto"
                    onClick={handleRefresh}
                    disabled={refreshingSA}
                  >
                    <RefreshCw
                      className={`w-3 h-3 ${
                        refreshingSA ? "animate-spin" : ""
                      }`}
                    />
                    <span>Refresh</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Click outside handlers */}
            {isDealerDropdownOpen && (
              <div
                className="fixed inset-0 z-40"
                onClick={() => setIsDealerDropdownOpen(false)}
              ></div>
            )}
            {isCategoryDropdownOpen && (
              <div
                className="fixed inset-0 z-40"
                onClick={() => setIsCategoryDropdownOpen(false)}
              ></div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default TimeFilter;
