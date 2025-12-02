// src/pages/Dashboard/MainAnalytics/MainAnalytics.js
import React, { useState, useMemo } from 'react';
import { useDashboardData } from './data/useDashboardData'; // Correct import path
import SummaryCards from './components/SummaryCards';
import TimeFilter from './components/TimeFilter';
import MultiDealerTrendChart from './charts/MultiDealerTrendChart';
import CasesByCategoryChart from './charts/CasesByCategoryChart';
import DealerPerformanceCards from './components/DealerPerformance';
import DealerMonthTable from './components/DealerMonthTable';

// Helper function moved to top level
const extractLocation = (dealerName) => {
  if (!dealerName || typeof dealerName !== 'string') return 'Unknown';
  const parts = dealerName.split(', ');
  return parts.length > 1 ? parts[1] : 'Unknown';
};

function MainAnalytics() {
  const [timeFilter, setTimeFilter] = useState('MTD');
  const [dealerFilter, setDealerFilter] = useState([]);
  const [categoryFilter, setCategoryFilter] = useState('All Categories');
  const [customStartDate, setCustomStartDate] = useState('');
  const [customEndDate, setCustomEndDate] = useState('');
  const [invalidDateRange, setInvalidDateRange] = useState(false);

  const { data, loading, error } = useDashboardData(
    timeFilter, 
    dealerFilter, 
    categoryFilter,
    customStartDate,
    customEndDate
  );

  // Create tableData structure from API data for the chart
  const tableData = useMemo(() => {
    if (!data || !data.subcategoryDetail) {
      return { months: [], dealers: [], monthTotals: {}, grandTotal: 0 };
    }

    const dealerWiseCounts = data.subcategoryDetail?.dealerWiseCounts || [];
    const periodWiseCounts = data.subcategoryDetail?.periodWiseCounts || [];
    
    // Get unique months/labels from period counts
    const months = [...new Set(periodWiseCounts.map(p => p.label))];
    
    // Get all unique dealer IDs from dealerWiseCounts
    const allDealerIds = [...new Set(dealerWiseCounts.map(d => d.dealer_id))];
    
    // Create dealer data with monthly counts
    const dealerData = allDealerIds.map(dealerId => {
      const dealerIssues = dealerWiseCounts.filter(d => d.dealer_id === dealerId);
      
      // Find dealer info with fallbacks
      let dealerName = 'Unknown Dealer';
      let dealerInfo = (data.activeDealersList || []).find(d => d.id === dealerId);
      
      if (dealerInfo && dealerInfo.name) {
        dealerName = dealerInfo.name;
      } else if (dealerIssues.length > 0 && dealerIssues[0].dealer_name) {
        dealerName = dealerIssues[0].dealer_name;
      }

      const monthlyData = {};
      
      // Initialize all months with 0
      months.forEach(month => {
        monthlyData[month] = 0;
      });
      
      // Fill actual data from dealerWiseCounts
      dealerIssues.forEach(issue => {
        const month = issue.label;
        monthlyData[month] = (monthlyData[month] || 0) + (issue.count || 0);
      });
      
      const total = dealerIssues.reduce((sum, issue) => sum + (issue.count || 0), 0);
      
      return {
        name: dealerName,
        id: dealerId,
        location: extractLocation(dealerName),
        total,
        ...monthlyData
      };
    });

    // Calculate totals for each month
    const monthTotals = {};
    months.forEach(month => {
      monthTotals[month] = dealerData.reduce((sum, dealer) => sum + (dealer[month] || 0), 0);
    });

    const grandTotal = dealerData.reduce((sum, dealer) => sum + dealer.total, 0);

    return {
      months,
      dealers: dealerData,
      monthTotals,
      grandTotal
    };
  }, [data]);

  // Create processedData (filtered dealers) for the chart
  const processedData = useMemo(() => {
    if (!tableData.dealers) return [];

    let filteredData = tableData.dealers;
    
    // Apply dealer filter
    if (dealerFilter.length > 0) {
      filteredData = filteredData.filter(dealer => 
        dealerFilter.includes(dealer.id)
      );
    }
    
    return filteredData;
  }, [tableData.dealers, dealerFilter]);

  // Handle dealer filter change
  const handleDealerFilterChange = (dealerIds) => {
    setDealerFilter(dealerIds);
  };

  // Handle category filter change
  const handleCategoryFilterChange = (category) => {
    setCategoryFilter(category);
  };

  // Handle custom date validation
  const handleValidateCustomDates = () => {
    if (customStartDate && customEndDate) {
      const start = new Date(customStartDate);
      const end = new Date(customEndDate);
      setInvalidDateRange(start > end);
    } else {
      setInvalidDateRange(false);
    }
  };

  // Handle refresh
  const handleRefresh = () => {
    window.location.reload();
  };

  if (loading) {
    return <LoadingState />;
  }

  if (error) {
    return <ErrorState error={error} />;
  }

  return (
    <div className="min-h-screen bg-gray-50 px-1">
      <div className="">
        {/* Time Filter with all filter options */}
        <div className="mb-2">
          <TimeFilter 
            currentFilter={timeFilter} 
            onFilterChange={setTimeFilter}
            currentDealerFilter={dealerFilter}
            onDealerFilterChange={handleDealerFilterChange}
            currentCategoryFilter={categoryFilter}
            onCategoryFilterChange={handleCategoryFilterChange}
            dealers={data?.activeDealersList || []}
            categories={data?.casesByCategory || []}
            customStartDate={customStartDate}
            customEndDate={customEndDate}
            invalidDateRange={invalidDateRange}
            onCustomStartDateChange={setCustomStartDate}
            onCustomEndDateChange={setCustomEndDate}
            onValidateCustomDates={handleValidateCustomDates}
            onRefresh={handleRefresh}
            refreshingSA={loading}
          />
        </div>
        
        {/* Summary Cards */}
        <div className="">
          <SummaryCards data={data} />
        </div>

        {/* Dealer Month Table and Cases by Category */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2 mb-2">
          <DealerMonthTable 
            data={data} 
            dealers={data?.activeDealersList || []}
            timeFilter={timeFilter}
            selectedDealers={dealerFilter}
            onDealerFilterChange={handleDealerFilterChange}
          />
          <CasesByCategoryChart 
            data={data} 
            categoryFilter={categoryFilter}
            onCategoryFilterChange={handleCategoryFilterChange}
          />
        </div>
        
        {/* Multi Dealer Trends Chart and Dealer Performance Table */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
          <MultiDealerTrendChart 
            tableData={tableData}
            processedData={processedData}
            timeFilter={timeFilter}
            selectedDealers={dealerFilter}
            dealers={data?.activeDealersList || []}
          />
          <DealerPerformanceCards data={data} />
        </div>
      </div>
    </div>
  );
}

// Loading and Error components
const LoadingState = () => (
  <div className="min-h-screen bg-gray-50 flex items-center justify-center">
    <div className="text-center">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
      <p className="mt-4 text-gray-600">Loading dashboard data...</p>
    </div>
  </div>
);

const ErrorState = ({ error }) => (
  <div className="min-h-screen bg-gray-50 flex items-center justify-center">
    <div className="text-center max-w-md mx-auto p-6">
      <div className="text-red-600 text-lg mb-4">Error Loading Data</div>
      <p className="text-gray-600 mb-4">{error}</p>
      <button 
        onClick={() => window.location.reload()}
        className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
      >
        Retry
      </button>
    </div>
  </div>
);

export default MainAnalytics;