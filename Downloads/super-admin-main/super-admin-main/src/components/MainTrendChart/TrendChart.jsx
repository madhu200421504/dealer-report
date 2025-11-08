import React, { useState, useEffect, useCallback } from 'react';
import FilterSection from './FilterSection';
import ChartsSection from './ChartsSection';
import PsWiseActivity from './PsWiseActivity';
import LoadingOverlay from './LoadingOverlay';
import { useApi } from './hooks/useApi';
import { useScroll } from './hooks/useScroll';

const TrendChart = () => {
  const [selectedDealers, setSelectedDealers] = useState([]);
  const [selectedDateFilter, setSelectedDateFilter] = useState('DAY');
  const [roleFilter, setRoleFilter] = useState('Both');
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  
  const { 
    isLoading, 
    apiData, 
    stats, 
    dealers, 
    filteredDealers, 
    dealerSearch,
    setDealerSearch,
    fetchData,
    psWiseCharts 
  } = useApi(selectedDateFilter, roleFilter, selectedDealers);

  const { isSticky, headerRef, shouldFillBars } = useScroll();

  useEffect(() => {
    console.log('🔍 CURRENT FILTER STATE:', {
      selectedDealers,
      selectedDealerCount: selectedDealers.length,
      apiData: {
        hasData: !!apiData,
        stats: apiData?.topCards,
        chartData: !!(apiData?.left && apiData?.right),
        psData: !!apiData?.psWiseActivity
      }
    });
  }, [selectedDealers, apiData]);

  // Enhanced fetchData function
  const handleFetchData = useCallback(async () => {
    console.log('🔄 Manual refresh triggered');
    await fetchData();
    setRefreshTrigger(prev => prev + 1);
  }, [fetchData]);

  // Initialize with all dealers selected when data is fetched
  useEffect(() => {
    if (dealers.length > 0 && selectedDealers.length === 0) {
      const allDealerIds = dealers.map(dealer => dealer.dealer_id);
      setSelectedDealers(allDealerIds);
      console.log('✅ Auto-selected all dealers:', allDealerIds.length);
    }
  }, [dealers]);

  // Handle dealer selection changes
  const handleDealerSelection = useCallback((dealerIds) => {
    console.log('🎯 Dealer selection changed:', dealerIds);
    setSelectedDealers(dealerIds);
    // Dealer change pe bhi refresh trigger update karo
    setRefreshTrigger(prev => prev + 1);
  }, []);

  // Date filter change
  const handleDateFilterChange = useCallback((filter) => {
    console.log('📅 Date filter changed:', filter);
    setSelectedDateFilter(filter);
    setRefreshTrigger(prev => prev + 1);
  }, []);

  // Debug: Log when apiData changes
  useEffect(() => {
    console.log('📦 API Data updated:', {
      hasData: !!apiData,
      stats: apiData?.topCards,
      chartData: !!apiData?.left && !!apiData?.right
    });
  }, [apiData]);

  return (
    <div className="min-h-screen bg-gray-50">
      <LoadingOverlay isLoading={isLoading} />
      
      {/* Header with box styling */}
      <FilterSection
        ref={headerRef}
        dealers={dealers}
        filteredDealers={filteredDealers}
        selectedDealers={selectedDealers}
        setSelectedDealers={handleDealerSelection}
        dealerSearch={dealerSearch}
        setDealerSearch={setDealerSearch}
        selectedDateFilter={selectedDateFilter}
        setSelectedDateFilter={handleDateFilterChange}
        stats={stats}
        fetchData={handleFetchData}
      />

      {/* Main content with conditional padding */}
      <div className={`max-w-full mx-auto transition-all duration-300 ${
        isSticky ? 'pt-32' : 'pt-0'
      }`}>
        <ChartsSection
          apiData={apiData}
          selectedDateFilter={selectedDateFilter}
          selectedDealers={selectedDealers}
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