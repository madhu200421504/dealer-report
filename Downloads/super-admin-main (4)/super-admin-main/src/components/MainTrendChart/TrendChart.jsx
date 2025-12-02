import React, { useState, useEffect, useCallback } from "react";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import FilterSection from "./FilterSection";
import ChartsSection from "./ChartsSection";
import PsWiseActivity from "./PsWiseActivity";
import LoadingOverlay from "./LoadingOverlay";
import { useApi } from "./hooks/useApi";
import { useScroll } from "./hooks/useScroll";

const TrendChart = () => {
  // ✅ ADDED: Network status state
  const [isOnline, setIsOnline] = useState(navigator.onLine);

  const [selectedDateFilter, setSelectedDateFilter] = useState("DAY");
  const [roleFilter, setRoleFilter] = useState("Both");
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  // ✅ UPDATED: useApi hook without selectedDealers parameter
  const {
    isLoading,
    apiData,
    stats,
    dealers,
    filteredDealers,
    dealerSearch,
    setDealerSearch,
    selectedDealers, // ✅ Now coming from useApi hook
    tempSelectedDealers, // ✅ New: temporary selection
    setTempSelectedDealers, // ✅ New: update temporary selection
    handleApplyDealers, // ✅ New: apply dealer selection
    updateTempSelection, // ✅ New: sync temp selection
    fetchData,
    psWiseCharts,
  } = useApi(selectedDateFilter, roleFilter);

  const { isSticky, headerRef, shouldFillBars } = useScroll();

  // ✅ ADDED: Network detection effect
  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      toast.success("🌐 Internet connection restored!");
      console.log("🌐 Internet connection restored");
    };

    const handleOffline = () => {
      setIsOnline(false);
      toast.error("📡 Please check your internet connection!");
      console.log("❌ No internet connection");
    };

    // ✅ ADD THIS: Check initial network status when component loads
    if (!navigator.onLine) {
      handleOffline();
    }

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  useEffect(() => {
    console.log("🔍 CURRENT FILTER STATE:", {
      selectedDealers,
      selectedDealerCount: selectedDealers.length,
      apiData: {
        hasData: !!apiData,
        stats: apiData?.topCards,
        chartData: !!(apiData?.left && apiData?.right),
        psData: !!apiData?.psWiseActivity,
      },
    });
  }, [selectedDealers, apiData]);

  // Enhanced fetchData function
  const handleFetchData = useCallback(async () => {
    console.log("🔄 Manual refresh triggered");
    await fetchData();
    setRefreshTrigger((prev) => prev + 1);
  }, [fetchData]);

  // ✅ UPDATED: Handle dealer selection with apply button
  const handleApplyDealersWrapper = useCallback((dealerIds) => {
    console.log("🎯 Dealer selection applied:", dealerIds);
    handleApplyDealers(dealerIds);
    // Apply pe refresh trigger update karo
    setRefreshTrigger((prev) => prev + 1);
  }, [handleApplyDealers]);

  // ✅ UPDATED: Date filter change
  const handleDateFilterChange = useCallback((filter) => {
    console.log("📅 Date filter changed:", filter);
    setSelectedDateFilter(filter);
    setRefreshTrigger((prev) => prev + 1);
  }, []);

  // Debug: Log when apiData changes
  useEffect(() => {
    console.log("📦 API Data updated:", {
      hasData: !!apiData,
      stats: apiData?.topCards,
      chartData: !!apiData?.left && !!apiData?.right,
    });
  }, [apiData]);

  // ✅ REMOVED: Full-page offline UI - Now only shows toast notification

  return (
    <div className="min-h-screen bg-gray-50">
      {/* ✅ ADDED: ToastContainer for notifications */}
      {/* <ToastContainer
        position="top-right"
        autoClose={1000}
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
        theme="light"
      /> */}

      <LoadingOverlay isLoading={isLoading} />

      {/* Header with box styling */}
      <FilterSection
        ref={headerRef}
        dealers={dealers}
        filteredDealers={filteredDealers}
        selectedDealers={selectedDealers} // ✅ Actual selected dealers
        tempSelectedDealers={tempSelectedDealers} // ✅ Temporary selection
        setTempSelectedDealers={setTempSelectedDealers} // ✅ Update temp selection
        dealerSearch={dealerSearch}
        setDealerSearch={setDealerSearch}
        selectedDateFilter={selectedDateFilter}
        setSelectedDateFilter={handleDateFilterChange}
        stats={stats}
        fetchData={handleFetchData}
        onApplyDealers={handleApplyDealersWrapper} // ✅ Apply function
        onUpdateTempSelection={updateTempSelection} // ✅ Sync temp selection
      />

      {/* Main content with conditional padding */}
      <div
        className={`max-w-full mx-auto transition-all duration-300`}
      >
        <ChartsSection
          apiData={apiData}
          selectedDateFilter={selectedDateFilter}
          selectedDealers={selectedDealers} // ✅ Pass selected dealers
          refreshTrigger={refreshTrigger}
        />

        <PsWiseActivity
          psWiseCharts={psWiseCharts}
          roleFilter={roleFilter}
          setRoleFilter={setRoleFilter}
          shouldFillBars={shouldFillBars}
          refreshTrigger={refreshTrigger}
        />
      </div>
    </div>
  );
};

export default TrendChart;