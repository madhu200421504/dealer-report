import React, { useState, useEffect } from "react";

const DealerFilter = ({
  filteredDealers,
  selectedDealers, // Actual selected dealers (after apply)
  tempSelectedDealers, // Temporary selection in dropdown
  setTempSelectedDealers, // Update temporary selection
  dealerSearch,
  setDealerSearch,
  onApplyDealers, // Function to apply selection
  onUpdateTempSelection, // Function to sync temp selection when dropdown opens
}) => {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [localTempSelected, setLocalTempSelected] = useState([]);
  const [isInitialized, setIsInitialized] = useState(false);

  // ✅ FIXED: Initialize ONLY when dropdown opens and not already initialized
  useEffect(() => {
    if (dropdownOpen && !isInitialized) {
      console.log("📋 Initializing dropdown with selected dealers:", selectedDealers);
      if (onUpdateTempSelection) {
        onUpdateTempSelection();
      }
      
      // If we have selected dealers (from previous apply), use those
      // Otherwise, start with empty selection (NOT all selected)
      if (selectedDealers.length > 0) {
        setLocalTempSelected([...selectedDealers]);
      } else {
        setLocalTempSelected([]);
      }
      
      setIsInitialized(true);
    }
    
    // Reset initialized when dropdown closes
    if (!dropdownOpen) {
      setIsInitialized(false);
    }
  }, [dropdownOpen, isInitialized, selectedDealers, onUpdateTempSelection]);

  // ✅ FIXED: Sync parent's temp selection when local changes



  // ✅ FIXED: Handle external changes to tempSelectedDealers
useEffect(() => {
  if (dropdownOpen) {
    setLocalTempSelected(tempSelectedDealers);
  }
}, [tempSelectedDealers, dropdownOpen]);


  useEffect(() => {
    const handleClickOutside = (event) => {
      if (!event.target.closest(".dropdown-container")) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener("click", handleClickOutside);
    return () => document.removeEventListener("click", handleClickOutside);
  }, []);

  // Check if a dealer is selected
  const isDealerSelected = (dealer) => {
    return localTempSelected.includes(dealer.dealer_id);
  };

  // ✅ FIXED: Toggle individual dealer selection
  const toggleDealerSelection = (dealer) => {
    const dealerId = dealer.dealer_id;
    console.log("🔘 Toggling dealer:", dealerId, "currently selected:", isDealerSelected(dealer));
    
    setLocalTempSelected((prev) => {
      if (prev.includes(dealerId)) {
        // Remove dealer if already selected
        const newSelection = prev.filter((id) => id !== dealerId);
        console.log("➖ Removed dealer, new selection:", newSelection);
        return newSelection;
      } else {
        // Add dealer if not selected
        const newSelection = [...prev, dealerId];
        console.log("➕ Added dealer, new selection:", newSelection);
        return newSelection;
      }
    });
  };

  // Check if all filtered dealers are selected
  const areAllSelected = () => {
    if (filteredDealers.length === 0) return false;
    return filteredDealers.every(dealer => 
      localTempSelected.includes(dealer.dealer_id)
    );
  };

  // Check if some (but not all) filtered dealers are selected
  const areSomeSelected = () => {
    if (filteredDealers.length === 0) return false;
    const selectedCount = filteredDealers.filter(dealer => 
      localTempSelected.includes(dealer.dealer_id)
    ).length;
    return selectedCount > 0 && selectedCount < filteredDealers.length;
  };

  // ✅ FIXED: Toggle select all for filtered dealers
  const toggleSelectAll = () => {
    console.log("🔘 Toggle Select All - Currently all selected:", areAllSelected());
    
    if (areAllSelected()) {
      // If all are selected, deselect all filtered dealers
      const remainingSelected = localTempSelected.filter(id => 
        !filteredDealers.some(dealer => dealer.dealer_id === id)
      );
      console.log("🗑️ Deselecting all filtered dealers, remaining:", remainingSelected);
      setLocalTempSelected(remainingSelected);
    } else {
      // If not all are selected, select all filtered dealers
      const allFilteredDealerIds = filteredDealers.map((d) => d.dealer_id);
      const newSelection = [...new Set([...localTempSelected, ...allFilteredDealerIds])];
      console.log("✅ Selecting all filtered dealers, new selection:", newSelection);
      setLocalTempSelected(newSelection);
    }
  };

  // Clear all selection
  const clearSelection = () => {
    console.log("🗑️ Clearing all selection");
    setLocalTempSelected([]);
  };

  // Select all dealers (all dealers in current filtered view)
  const selectAllDealers = () => {
    const allDealerIds = filteredDealers.map((d) => d.dealer_id);
    console.log("✅ Selecting all dealers:", allDealerIds);
    setLocalTempSelected(allDealerIds);
  };

  // Handle apply button
  const handleApply = () => {
    console.log("🚀 Applying dealer selection:", localTempSelected);
    if (onApplyDealers) {
      onApplyDealers(localTempSelected);
    }
    setDropdownOpen(false);
  };

  // Handle cancel button
  const handleCancel = () => {
    console.log("❌ Canceling, reverting to:", selectedDealers);
    // Reset local temp selection to actual selected dealers
    setLocalTempSelected([...selectedDealers]);
    setDropdownOpen(false);
  };

  // Get button text
  const getButtonText = () => {
    if (selectedDealers.length > 0) {
      return `Dealers (${selectedDealers.length})`;
    }
    return "Select Dealers";
  };

  // Get selected count for current filtered view
  const getSelectedCount = () => {
    return filteredDealers.filter(dealer => 
      localTempSelected.includes(dealer.dealer_id)
    ).length;
  };

  return (
    <div className="relative dropdown-container w-full sm:w-auto">
      {/* Button */}
    <button
  className="w-full sm:w-auto border border-gray-300 rounded cursor-pointer px-3 py-1 text-xs bg-white 
             appearance-none pr-8 h-8 flex items-center focus:outline-none"
  onClick={() => setDropdownOpen(!dropdownOpen)}
  type="button"
>
  <span className="truncate">{getButtonText()}</span>
</button>


      {/* Dropdown */}
      {dropdownOpen && (
        <div className="absolute top-full left-0 mt-1 w-full sm:w-auto min-w-full sm:min-w-[240px] max-h-64 overflow-hidden bg-white border border-gray-200 rounded-md shadow-lg z-50">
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

  {/* LEFT SIDE: SELECT ALL */}
  <div
    className="flex items-center text-xs font-medium cursor-pointer select-none"
    onClick={(e) => {
      e.stopPropagation();
      toggleSelectAll();
    }}
  >
    <input
      type="checkbox"
      className="mr-1 rounded border-gray-300 text-[#222fb9] focus:ring-[#222fb9]"
      checked={areAllSelected()}
      ref={(input) => {
        if (input) input.indeterminate = areSomeSelected();
      }}
      onClick={(e) => e.stopPropagation()}
      readOnly
    />
    <span className="ml-1">
      {areAllSelected() ? "Deselect All" : "Select All"}
    </span>
  </div>

  {/* RIGHT SIDE */}
  <div className="flex gap-2 items-center">
    <span className="text-xs text-gray-600 font-medium">
      {getSelectedCount()}/{filteredDealers.length} selected
    </span>

    <button
      className="text-[10px] text-red-600 hover:text-red-800 cursor-pointer font-medium"
      onClick={(e) => {
        e.stopPropagation();
        clearSelection();
      }}
      type="button"
    >
      Clear
    </button>
  </div>
</div>


          {/* Dealers List */}
          <div className="max-h-36 overflow-y-auto">
            {filteredDealers.length > 0 ? (
              filteredDealers.map((dealer) => (
                <div
                  key={dealer.dealer_id}
                  className="flex items-center px-2 py-1 hover:bg-gray-50 border-b cursor-pointer border-gray-100 last:border-b-0"
                  onClick={() => toggleDealerSelection(dealer)}
                >
                  <input
                    type="checkbox"
                    className="mr-2 rounded border-gray-300 text-[#222fb9] cursor-pointer focus:ring-[#222fb9]"
                    checked={isDealerSelected(dealer)}
                    onChange={() => toggleDealerSelection(dealer)}
                    onClick={(e) => e.stopPropagation()}
                  />
                  <span className="text-xs flex-1 truncate font-medium">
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

          {/* Apply & Cancel Buttons */}
          <div className="flex justify-between p-1 border-t border-gray-200 bg-gray-50">
            <button
              className="px-3 py-1 text-xs bg-gray-200 cursor-pointer text-gray-700 rounded hover:bg-gray-300 transition-colors font-medium"
              onClick={handleCancel}
              type="button"
            >
              Cancel
            </button>
            <div className="flex gap-1 items-center">
              <span className="text-xs text-gray-600">
                {localTempSelected.length} selected
              </span>
              <button
                className="px-3 py-1 text-xs bg-[#222fb9] cursor-pointer text-white rounded  transition-colors font-medium"
                onClick={handleApply}
                type="button"
              >
                Apply
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DealerFilter;