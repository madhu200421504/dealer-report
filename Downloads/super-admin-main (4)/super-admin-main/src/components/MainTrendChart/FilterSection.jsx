import React, { forwardRef, useState, useEffect, useRef } from "react";
import DealerFilter from "./DealerFilter";

const FilterSection = forwardRef(
  (
    {
      dealers,
      filteredDealers,
      selectedDealers,
      tempSelectedDealers,
      setTempSelectedDealers,
      dealerSearch,
      setDealerSearch,
      selectedDateFilter,
      setSelectedDateFilter,
      stats,
      fetchData,
      onApplyDealers,
      onUpdateTempSelection,
    },
    ref
  ) => {
    const [isSticky, setIsSticky] = useState(false);
    const stickyRef = useRef(null);
    const originalHeightRef = useRef(0);

    useEffect(() => {
      if (stickyRef.current) {
        originalHeightRef.current = stickyRef.current.offsetHeight;
      }
    }, []);

    useEffect(() => {
      const handleScroll = () => {
        setIsSticky(window.scrollY > 100);
      };

      window.addEventListener("scroll", handleScroll, { passive: true });

      return () => {
        window.removeEventListener("scroll", handleScroll);
      };
    }, []);

   const commonDropdownClass =
  "w-full sm:w-auto border border-gray-300 cursor-pointer rounded px-3 py-1 text-xs bg-white " +
  "appearance-none pr-4 h-8 flex items-center " +
  "outline-none focus:outline-none focus:ring-0 focus:border-gray-300";



    return (
      <>
        {isSticky && (
          <div
            style={{ height: `${originalHeightRef.current}px` }}
            className="bg-transparent"
          />
        )}

        <div
          ref={stickyRef}
          className={`bg-white border-b border-gray-200 transition-all duration-300 ${
            isSticky
              ? "fixed top-0 left-0 right-0 z-50 shadow-md"
              : "relative"
          }`}
        >
          <div className="max-w-full mx-auto px-3 py-1">
            <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between">

              {/* LEFT SIDE → NOW DATE FILTER */}
              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 sm:gap-4 w-full lg:w-auto">

                {/* DATE FILTER (moved here) */}
                <div className="flex flex-col sm:flex-row sm:items-center gap-2 w-full sm:w-auto">
                  <span className="text-xs font-medium text-gray-700 whitespace-nowrap block mb-1 sm:mb-0">
                    Showing results for:
                  </span>

<div className="relative w-32 sm:w-auto ">
  <select
    className={commonDropdownClass}
    value={selectedDateFilter}
    onChange={(e) => setSelectedDateFilter(e.target.value)}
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
    <option value="YTD">Year to Date</option>
  </select>

  <span className="absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none">
    <svg
      className="w-3 h-3 text-gray-600"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      viewBox="0 0 24 24"
    >
      <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
    </svg>
  </span>
</div>


                </div>

                {/* RIGHT SIDE → NOW DEALER FILTER */}
                <div className="flex flex-col sm:flex-row sm:items-center gap-2 w-full sm:w-auto">
                  <span className="text-xs font-medium text-gray-700 whitespace-nowrap block mb-1 sm:mb-0">
                    Dealer Filter
                  </span>

    <div className="relative w-full sm:w-auto">
  <DealerFilter
    filteredDealers={filteredDealers}
    selectedDealers={selectedDealers}
    tempSelectedDealers={tempSelectedDealers}
    setTempSelectedDealers={setTempSelectedDealers}
    dealerSearch={dealerSearch}
    setDealerSearch={setDealerSearch}
    onApplyDealers={onApplyDealers}
    onUpdateTempSelection={onUpdateTempSelection}
  />

  <span className="absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none">
    <svg
      className="w-3 h-3 text-gray-600"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      viewBox="0 0 24 24"
    >
      <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
    </svg>
  </span>
</div>


                </div>

              </div>

              {/* STATS */}
              <div className="flex flex-nowrap items-baseline gap-4 sm:gap-3 w-full lg:w-auto justify-center sm:justify-start whitespace-nowrap">
                <div className="flex items-baseline gap-1">
                  <div className="text-xs font-semibold text-gray-900 leading-none">
                    {stats?.distinctUsers || 0}
                  </div>
                  <div className="text-[10px] text-gray-600 uppercase font-medium leading-none">
                    Active Users
                  </div>
                </div>

                <div className="flex items-baseline gap-1">
                  <div className="text-xs font-semibold text-gray-900 leading-none">
                    {stats?.saLeads || 0}
                  </div>
                  <div className="text-[10px] text-gray-600 uppercase font-medium leading-none">
                    Leads
                  </div>
                </div>

                <div className="flex items-baseline gap-1">
                  <div className="text-xs font-semibold text-gray-900 leading-none">
                    {stats?.followups || 0}
                  </div>
                  <div className="text-[10px] text-gray-600 uppercase font-medium leading-none">
                    Follow-ups
                  </div>
                </div>

                <div className="flex items-baseline gap-1">
                  <div className="text-xs font-semibold text-gray-900 leading-none">
                    {stats?.utd || 0}
                  </div>
                  <div className="text-[10px] text-gray-600 uppercase font-medium leading-none">
                    UTDs
                  </div>
                </div>

                <div className="flex items-baseline gap-1">
                  <div className="text-xs font-semibold text-gray-900 leading-none">
                    {stats?.enquiryCalls || 0} / {stats?.coldCalls || 0}
                  </div>
                  <div className="text-[10px] text-gray-600 uppercase font-medium leading-none">
                    Enquiry / Cold Calls
                  </div>
                </div>
              </div>

              {/* Refresh Button */}
              <button
                className="bg-[#222fb9] text-white hover:bg-[#222fb9] cursor-pointer px-2 py-2 rounded text-xs transition-colors duration-200 flex items-center gap-1 whitespace-nowrap w-full sm:w-auto justify-center"
                onClick={fetchData}
              >
                <svg
                  className="w-3 h-3"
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
      </>
    );
  }
);

FilterSection.displayName = "FilterSection";

export default FilterSection;
