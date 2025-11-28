import React, { useState, useEffect } from "react";

const DealerFilter = ({
  filteredDealers,
  selectedDealers,
  setSelectedDealers,
  dealerSearch,
  setDealerSearch,
}) => {
  const [dropdownOpen, setDropdownOpen] = useState(false);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (!event.target.closest(".dropdown-container")) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener("click", handleClickOutside);
    return () => document.removeEventListener("click", handleClickOutside);
  }, []);

  const isDealerSelected = (dealer) =>
    selectedDealers.includes(dealer.dealer_id);

  const toggleDealerSelection = (dealer) => {
    const dealerId = dealer.dealer_id;
    setSelectedDealers((prev) =>
      prev.includes(dealerId)
        ? prev.filter((id) => id !== dealerId)
        : [...prev, dealerId]
    );
  };

  const areAllSelected = () =>
    filteredDealers.length > 0 && filteredDealers.every(isDealerSelected);

  const toggleSelectAll = (event) => {
    const isChecked = event.target.checked;
    setSelectedDealers(
      isChecked ? filteredDealers.map((d) => d.dealer_id) : []
    );
  };

  const clearSelection = () => setSelectedDealers([]);

  const getButtonText = () => {
    if (selectedDealers.length > 0)
      return `Dealers (${selectedDealers.length})`;
    if (dealerSearch.trim() !== "") return `Search: "${dealerSearch}"`;
    return "Select Dealers";
  };

  return (
    <div className="relative dropdown-container w-full sm:w-auto">
      {/* Button */}
      <button
        className="w-full sm:w-auto bg-white border border-gray-300 rounded px-3 py-1 text-xs text-left flex items-center justify-between hover:bg-gray-100 transition-colors"
        onClick={() => setDropdownOpen(!dropdownOpen)}
      >
        <span className="truncate font-medium">{getButtonText()}</span>
        <svg
          className="w-3 h-3 text-gray-500 flex-shrink-0 ml-1"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M19 9l-7 7-7-7"
          />
        </svg>
      </button>

      {/* Dropdown */}
      {dropdownOpen && (
        <div className="absolute top-full left-0 mt-1 w-full sm:w-auto min-w-full sm:min-w-[240px] max-h-52 overflow-hidden bg-white border border-gray-200 rounded-md shadow-lg z-50">
          {/* Search Input */}
          <div className="p-2 border-b border-gray-200">
            <input
              type="text"
              className="w-full px-2 py-1 border border-gray-300 rounded text-xs focus:outline-none focus:ring-1 focus:ring-[#222fb9] focus:border-[#222fb9]"
              placeholder="Search dealers..."
              value={dealerSearch}
              onChange={(e) => setDealerSearch(e.target.value)}
              onClick={(e) => e.stopPropagation()}
            />
          </div>

          {/* Select All & Clear */}
          <div className="flex justify-between items-center px-2 py-1 border-b border-gray-200 bg-gray-50">
            <label className="flex items-center text-xs cursor-pointer font-medium">
              <input
                type="checkbox"
                className="mr-1 rounded border-gray-300 text-[#222fb9] focus:ring-[#222fb9]"
                checked={areAllSelected()}
                onChange={toggleSelectAll}
              />
              Select All
            </label>
            <button
              className="text-[10px] text-red-600 hover:text-red-800 bg-transparent border-none cursor-pointer font-medium"
              onClick={clearSelection}
            >
              Clear
            </button>
          </div>

          {/* Dealers List */}
          <div className="max-h-32 overflow-y-auto">
            {filteredDealers.length > 0 ? (
              filteredDealers.map((dealer) => (
                <div
                  key={dealer.dealer_id}
                  className="flex items-center px-2 py-1 hover:bg-gray-50 cursor-pointer border-b border-gray-100 last:border-b-0"
                  onClick={(e) => e.stopPropagation()}
                >
                  <input
                    type="checkbox"
                    className="mr-2 rounded border-gray-300 text-[#222fb9] focus:ring-[#222fb9]"
                    checked={isDealerSelected(dealer)}
                    onChange={() => toggleDealerSelection(dealer)}
                  />
                  <span
                    className="text-xs flex-1 truncate font-medium"
                    onClick={() => toggleDealerSelection(dealer)}
                  >
                    {dealer.dealer_name}
                  </span>
                </div>
              ))
            ) : (
              <div className="px-2 py-3 text-xs text-gray-500 text-center font-medium">
                No dealers found
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default DealerFilter;
